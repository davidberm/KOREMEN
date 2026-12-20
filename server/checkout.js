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
                priceCents <= 0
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


        /* =========================================
   SISTEMA DE CUPONES KOREMEN
========================================= */

let discountCents = 0;

let couponApplied = false;

let couponMessage = "";

let appliedCouponCode = null;

const couponCode = String(body.coupon ?? "")
    .trim()
    .toUpperCase();


if (couponCode) {

    couponMessage =
        "Cupon invalido, vencido o no disponible.";

    if (/^[A-Z0-9_-]{3,48}$/.test(couponCode)) {

        const coupons = await database(

            env,

            "km_coupons?" +

            "select=code,discount_type,discount_value," +

            "minimum_purchase,starts_at,expires_at," +

            "max_uses,used_count,active" +

            "&code=eq." + encodeURIComponent(couponCode) +

            "&active=eq.true&limit=1"

        );

        const coupon = coupons[0];

        if (coupon) {

            const now = Date.now();

            const starts = coupon.starts_at

                ? new Date(coupon.starts_at).getTime()

                : -Infinity;

            const expires = coupon.expires_at

                ? new Date(coupon.expires_at).getTime()

                : Infinity;

            const validDate =

                now >= starts && now < expires;

            const availableUses =

                coupon.max_uses === null ||

                Number(coupon.used_count) <
                Number(coupon.max_uses);

            const minimumPurchaseCents = Math.round(

                Number(coupon.minimum_purchase) * 100

            );

            const value = Number(coupon.discount_value);

            if (validDate && availableUses) {

                if (subtotalCents < minimumPurchaseCents) {

                    couponMessage =

                        "Compra minima requerida: $" +

                        (minimumPurchaseCents / 100)
                            .toFixed(2);

                } else if (

                    coupon.discount_type === "percentage" &&

                    value > 0 && value <= 100

                ) {

                    discountCents = Math.round(

                        subtotalCents * value / 100

                    );

                    couponApplied = true;

                } else if (

                    coupon.discount_type === "fixed" &&

                    Number.isFinite(value) &&

                    value > 0

                ) {

                    discountCents = Math.round(

                        value * 100

                    );

                    couponApplied = true;

                }

            }

        }

    }

}


discountCents = Math.min(

    subtotalCents,

    Math.max(0, discountCents)

);


if (couponApplied) {

    appliedCouponCode = couponCode;

    couponMessage = "Cupon aplicado correctamente.";

}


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


        /* KOREMEN SHIPPING V7.7 */

        let shippingCents = shippingFree ? 0 : null;

        let shippingStatus = shippingFree
            ? "FREE"
            : "PENDING_QUOTE";

        let estimatedDays = null;

        if (body.destination != null) {

            const province = String(
                body.destination.province ?? ""
            ).trim();

            const city = String(
                body.destination.city ?? ""
            ).trim();

            const validLocation =
                /^[\p{L}\p{M}\d .'-]{2,100}$/u;

            if (
                !validLocation.test(province) ||
                !validLocation.test(city)
            ) {

                return reply({

                    success: false,

                    error: "Destino invalido"

                }, 400);

            }

            const params = new URLSearchParams({

                select:
                    "shipping_cost,estimated_days_min,estimated_days_max",

                country: "eq.EC",

                active: "eq.true",

                shipping_company: "eq.Servientrega",

                province: "ilike." + province,

                city: "ilike." + city,

                limit: "2"

            });

            const rates = await database(

                env,

                "km_shipping_rates?" + params.toString()

            );

            if (rates.length === 1) {

                const rate = rates[0];

                const amount = Math.round(
                    Number(rate.shipping_cost) * 100
                );

                if (
                    !Number.isSafeInteger(amount) ||
                    amount < 0
                ) {

                    throw Error("INVALID_SHIPPING_RATE");

                }

                if (!shippingFree) {

                    shippingCents = amount;

                    shippingStatus = "QUOTED";

                }

                estimatedDays = {

                    min: rate.estimated_days_min,

                    max: rate.estimated_days_max

                };

            } else if (!shippingFree) {

                shippingStatus = "PENDING_QUOTE";

            }

        }

        /* RESPUESTA FINAL */

        return reply({

            success: true,

            currency: "USD",

            country: "EC",

            items,

            subtotal: subtotalCents / 100,

            discount: discountCents / 100,
            coupon: {

    code: appliedCouponCode,

    applied: couponApplied,

    message: couponMessage

},

free_shipping_enabled:
    config.free_shipping_enabled === true,

            amount_before_shipping: netCents / 100,

            free_shipping: shippingFree,

            free_shipping_minimum: minimumCents / 100,

            free_shipping_remaining:
                shippingRemaining / 100,

            shipping_cost:
                shippingCents === null ? null : shippingCents / 100,

            shipping_status:
                shippingStatus,

            estimated_days: estimatedDays,

            total:
                shippingCents === null

                    ? null

                    : (netCents + shippingCents) / 100,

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
