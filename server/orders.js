/* =========================================
   KOREMEN V7.6
   ORDER MANAGEMENT API
========================================= */

function response(data, status = 200) {

    return Response.json(data, {

        status,

        headers: {

            "Cache-Control": "no-store",

            "X-Content-Type-Options": "nosniff"

        }

    });

}


async function readBody(request) {

    const reader = request.body?.getReader();

    if (!reader) throw Error("INVALID_REQUEST");

    const decoder = new TextDecoder();

    let result = "";

    let size = 0;

    while (true) {

        const { done, value } = await reader.read();

        if (done) break;

        size += value.byteLength;

        if (size > 16384) {

            await reader.cancel();

            throw Error("INVALID_REQUEST");

        }

        result += decoder.decode(
            value,
            { stream: true }
        );

    }

    result += decoder.decode();

    return JSON.parse(result);

}


/* CONEXION PRIVADA CON SUPABASE */

async function database(env, path, body) {

    return fetch(

        `${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${path}`,

        {

            method: body ? "POST" : "GET",

            headers: {

                "apikey": env.SUPABASE_SECRET_KEY,

                "Content-Type": "application/json",

                "Accept": "application/json"

            },

            ...(body ? {

                body: JSON.stringify(body)

            } : {})

        }

    );

}


/* PROTEGER EL CODIGO PRIVADO DEL PEDIDO */

async function hashToken(token) {

    const bytes = new TextEncoder().encode(token);

    const hash = await crypto.subtle.digest(

        "SHA-256",

        bytes

    );

    return Array.from(new Uint8Array(hash))

        .map(byte => byte.toString(16).padStart(2, "0"))

        .join("");

}


/* CONTROLADOR DE PEDIDOS */

export async function handleOrders(request, env) {

    const url = new URL(request.url);

    const origin = request.headers.get("Origin");

    if (origin && origin !== url.origin) {

        return response({

            success: false,

            error: "Origen no permitido"

        }, 403);

    }


    try {

        /* CONFIGURACION PUBLICA DE COMPRAS */

        if (

            url.pathname === "/api/orders/config"

            && request.method === "GET"

        ) {

            const db = await database(

                env,

                "km_store_settings?" +

                "select=orders_enabled,dispatch_city," +

                "reservation_minutes&id=eq.1"

            );

            if (!db.ok) throw Error("DATABASE_ERROR");

            const rows = await db.json();

            const config = rows[0];

            if (!config) throw Error("MISSING_CONFIG");


            return response({

                success: true,

                orders_enabled:
                    config.orders_enabled === true,

                dispatch_city:
                    config.dispatch_city,

                reservation_minutes:
                    config.reservation_minutes

            });

        }


        /* KOREMEN TRACKING V7.8 */

        if (url.pathname === "/api/orders/track") {

            if (request.method !== "POST") {

                return response({

                    success: false,

                    error: "Metodo no permitido"

                }, 405);

            }


            if (!request.headers.get("Content-Type")

                ?.startsWith("application/json")) {

                return response({

                    success: false,

                    error: "Formato invalido"

                }, 415);

            }


            let body;

            try {

                body = await readBody(request);

            } catch {

                return response({

                    success: false,

                    error: "Solicitud invalida"

                }, 400);

            }


            const code = String(

                body?.order_code || ""

            ).trim().toUpperCase();


            const token = String(

                body?.access_token || ""

            ).trim();


            if (

                !/^KM-[A-F0-9]{32}$/.test(code)

                ||

                !/^[a-f0-9]{64}$/i.test(token)

            ) {

                return response({

                    success: false,

                    error: "Revisa tu codigo y clave de seguimiento."

                }, 400);

            }


            const tokenHash = await hashToken(token);


            const params = new URLSearchParams({

                select:

                    "order_code,status,total,created_at," +

                    "updated_at,reservation_expires_at," +

                    "shipping_company,tracking_number",

                order_code: "eq." + code,

                access_token_hash: "eq." + tokenHash,

                limit: "1"

            });


            const db = await database(

                env,

                "km_orders?" + params.toString()

            );


            if (!db.ok) {

                throw Error("TRACKING_DATABASE_ERROR");

            }


            const rows = await db.json();

            const order = rows[0];


            if (!order) {

                return response({

                    success: false,

                    error: "Pedido no encontrado o credenciales incorrectas."

                }, 404);

            }


            return response({

                success: true,

                order: {

                    code: order.order_code,

                    status: order.status,

                    total: order.total,

                    created_at: order.created_at,

                    updated_at: order.updated_at,

                    expires_at: order.reservation_expires_at,

                    carrier: order.shipping_company,

                    tracking_number:
                        order.tracking_number

                }

            });

        }


        /* CREAR PEDIDO */

        if (url.pathname === "/api/orders/create") {

            if (request.method !== "POST") {

                return response({

                    success: false,

                    error: "Metodo no permitido"

                }, 405);

            }


            if (!request.headers.get("Content-Type")

                ?.startsWith("application/json")) {

                return response({

                    success: false,

                    error: "Formato invalido"

                }, 415);

            }


            let body;

            try {

                body = await readBody(request);

            } catch {

                return response({

                    success: false,

                    error: "Solicitud invalida"

                }, 400);

            }


            if (

                !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i

                    .test(body?.idempotency_key || "")

                ||

                !/^[a-f0-9]{64}$/i

                    .test(body?.access_token || "")

                ||

                !Array.isArray(body?.cart)

                ||

                !body?.customer

                ||

                typeof body.expected_total !== "number"

                ||

                !Number.isFinite(body.expected_total)

                ||

                body.expected_total < 0

            ) {

                return response({

                    success: false,

                    error: "Datos de pedido invalidos"

                }, 400);

            }


            const tokenHash = await hashToken(

                body.access_token

            );


            const db = await database(

                env,

                "rpc/km_create_order",

                {

                    p_idempotency_key:
                        body.idempotency_key,

                    p_access_token_hash:
                        tokenHash,

                    p_cart:
                        body.cart,

                    p_customer:
                        body.customer,

                    p_coupon:
                        body.coupon || null,

                    p_expected_total:
                        body.expected_total

                }

            );


            const result = await db.json();


            if (!db.ok) {

                const messages = {

                    ORDERS_DISABLED:
                        "Las compras aun no estan habilitadas.",

                    INSUFFICIENT_STOCK:
                        "No tenemos stock suficiente.",

                    PRODUCT_UNAVAILABLE:
                        "Un producto ya no esta disponible.",

                    INVALID_COUPON:
                        "El cupon ya no se encuentra disponible.",

                    SHIPPING_NOT_CONFIGURED:
                        "No hay una tarifa configurada para este destino.",

                    TOTAL_CHANGED:
                        "El total ha cambiado. Actualiza tu bolsa.",

                    INVALID_CART:
                        "Revisa los productos de tu bolsa.",

                    INVALID_CUSTOMER:
                        "Revisa tus datos de envio.",

                    INVALID_REQUEST:
                        "Solicitud de pedido invalida."

                };

                return response({

                    success: false,

                    error: messages[result.message] ||

                        "No se pudo registrar el pedido."

                }, messages[result.message] ? 409 : 503);

            }


            return response(result, 200);

        }


        return response({

            success: false,

            error: "Endpoint no encontrado"

        }, 404);


    } catch (error) {

        console.error(

            "KOREMEN ORDERS:",

            error.message

        );


        return response({

            success: false,

            error: "Servicio temporalmente no disponible"

        }, 503);

    }

}