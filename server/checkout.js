/* =========================================
   KOREMEN V7
   SISTEMA DE COTIZACION DEL CARRITO
========================================= */

function reply(data, status = 200) {

    return Response.json(data, {

        status,

        headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
        }

    });

}


/* CONEXION PRIVADA CON SUPABASE */

async function database(env, path) {

    const response = await fetch(

        `${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${path}`,

        {

            headers: {

                "apikey": env.SUPABASE_SECRET_KEY,

                "Accept": "application/json"

            }

        }

    );

    if (!response.ok) {

        throw new Error(
            `Supabase HTTP ${response.status}`
        );

    }

    return response.json();

}


/* LEER SOLICITUD CON LIMITE DE TAMANO */

async function readBody(request) {

    const reader = request.body?.getReader();

    if (!reader) throw new Error("Solicitud vacia");

    const decoder = new TextDecoder();

    let body = "";
    let size = 0;

    while (true) {

        const { done, value } = await reader.read();

        if (done) break;

        size += value.byteLength;

        if (size > 16384) {

            await reader.cancel();

            throw new Error("Solicitud demasiado grande");

        }

        body += decoder.decode(value, { stream: true });

    }

    body += decoder.decode();

    return JSON.parse(body);

}


/* CONTROLADOR PRINCIPAL */

export async function handleCheckout(request, env) {

    const url = new URL(request.url);

    const origin = request.headers.get("Origin");

    if (origin && origin !== url.origin) {

        return reply({
            success: false,
            error: "Origen no permitido"
        }, 403);

    }

    if (url.pathname !== "/api/checkout/quote") {

        return reply({
            success: false,
            error: "Endpoint no encontrado"
        }, 404);

    }

    if (request.method !== "POST") {

        return reply({
            success: false,
            error: "Metodo no permitido"
        }, 405);

    }

    if (!request.headers.get("Content-Type")
        ?.startsWith("application/json")) {

        return reply({
            success: false,
            error: "Formato no permitido"
        }, 415);

    }

    let body;

    try {

        body = await readBody(request);

    } catch {

        return reply({
            success: false,
            error: "Solicitud invalida"
        }, 400);

    }

    if (
        !Array.isArray(body?.cart) ||
        body.cart.length === 0 ||
        body.cart.length > 100
    ) {

        return reply({
            success: false,
            error: "Carrito invalido"
        }, 400);

    }

    const quantities = new Map();

    for (const item of body.cart) {

        const id = String(item?.product_id ?? "");

        const quantity = Number(item?.quantity);

        if (
            !/^\d{1,6}$/.test(id) ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99 ||
            quantities.has(id)
        ) {

            return reply({
                success: false,
                error: "Producto o cantidad invalida"
            }, 400);

        }

        quantities.set(id, quantity);

    }

    try {

        /* CONSULTAR PRODUCTOS Y CONFIGURACION */

        const [products, settings] = await Promise.all([

            database(
                env,
                "products?select=id,name,price,stock&active=eq.true"
            ),

            database(
                env,
                "km_store_settings?select=free_shipping_enabled,free_shipping_minimum&limit=1"
            )

        ]);

        if (!settings.length) {

            return reply({
                success: false,
                error: "Configuracion no disponible"
            }, 503);

        }

        const config = settings[0];

        const catalog = new Map(

            products.map(product => [

                String(product.id),

                product

            ])

        );

        const items = [];

        let subtotalCents = 0;

        let stockAvailable = true;


        /* CALCULAR PRECIOS REALES */

        for (const [id, quantity] of quantities) {

            const product = catalog.get(id);

            if (!product) {

                return reply({
                    success: false,
                    error: "Producto no disponible",
                    product_id: id
                }, 400);

            }

            const priceCents = Math.round(
                Number(product.price) * 100
            );

            if (
                !Number.isSafeInteger(priceCents) ||
                priceCents < 0
            ) {

                throw new Error("Precio invalido");

            }

            const lineTotal = priceCents * quantity;

            subtotalCents += lineTotal;

            const available =
                Number(product.stock) >= quantity;

            if (!available) {

                stockAvailable = false;

            }

            items.push({

                product_id: id,

                name: product.name,

                quantity,

                unit_price: priceCents / 100,

                total: lineTotal / 100,

                stock_available: available

            });

        }


        /* DESCUENTOS */

        const discountCents = 0;

        const netCents = subtotalCents - discountCents;


        /* ENVIO GRATUITO */

        const minimumCents = Math.round(

            Number(config.free_shipping_minimum) * 100

        );

        const shippingFree =

            config.free_shipping_enabled === true &&

            netCents >= minimumCents;

        const shippingRemaining = Math.max(

            0,

            minimumCents - netCents

        );


        /* RESPUESTA FINAL */

        return reply({

            success: true,

            currency: "USD",

            country: "EC",

            items,

            subtotal: subtotalCents / 100,

            discount: discountCents / 100,

            amount_before_shipping: netCents / 100,

            free_shipping: shippingFree,

            free_shipping_minimum: minimumCents / 100,

            free_shipping_remaining:
                shippingRemaining / 100,

            shipping_cost:
                shippingFree ? 0 : null,

            shipping_status:
                shippingFree ? "FREE" : "PENDING_QUOTE",

            total:
                shippingFree ? netCents / 100 : null,

            stock_available: stockAvailable,

            ready_for_payment: false

        });

    } catch (error) {

        console.error(
            "KOREMEN CHECKOUT:",
            error.message
        );

        return reply({

            success: false,

            error: "No se pudo calcular la compra"

        }, 500);

    }

}