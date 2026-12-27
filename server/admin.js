/* ==========================================
   KOREMEN V7.9
   PRIVATE ADMINISTRATION API
========================================== */

class AdminError extends Error {
    constructor(message, status = 400) {
        super(message);
        this.status = status;
    }
}

function json(data, status = 200) {
    return Response.json(data, {
        status,
        headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
        }
    });
}

function base(env) {
    return env.SUPABASE_URL.replace(/\/$/, "");
}

async function database(env, table, params = {}, method = "GET", body) {

    const query = new URLSearchParams(params);

    const response = await fetch(
        `${base(env)}/rest/v1/${table}?${query}`,
        {
            method,
            headers: {
                "apikey": env.SUPABASE_SECRET_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Prefer": "return=representation"
            },
            ...(body === undefined ? {} : {
                body: JSON.stringify(body)
            })
        }
    );

    if (!response.ok) {
        console.error("ADMIN DATABASE:", table, response.status);
        throw new AdminError("Error de base de datos.", 502);
    }

    return response.json();
}

async function readBody(request) {

    if (!request.headers.get("Content-Type")
        ?.startsWith("application/json")) {
        throw new AdminError("Formato invalido.", 415);
    }

    const reader = request.body?.getReader();

    if (!reader) {
        throw new AdminError("Solicitud vacia.");
    }

    const decoder = new TextDecoder();

    let result = "";
    let size = 0;

    while (true) {

        const { done, value } = await reader.read();

        if (done) break;

        size += value.byteLength;

        if (size > 16384) {
            await reader.cancel();
            throw new AdminError("Solicitud demasiado grande.", 413);
        }

        result += decoder.decode(value, { stream: true });

    }

    try {
        const body = JSON.parse(result + decoder.decode());

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new Error();
        }

        return body;

    } catch {
        throw new AdminError("JSON invalido.");
    }
}

/* ==========================================
   VERIFICACION DE ADMINISTRADORES
========================================== */

async function requireAdmin(env, token) {

    if (typeof token !== "string" || !token || token.length > 8192) {
        throw new AdminError("Inicia sesion primero.", 401);
    }

    const auth = await fetch(
        `${base(env)}/auth/v1/user`,
        {
            headers: {
                "apikey": env.SUPABASE_PUBLISHABLE_KEY,
                "Authorization": `Bearer ${token}`
            }
        }
    );

    if (!auth.ok) {
        throw new AdminError("Sesion invalida o vencida.", 401);
    }

    const user = await auth.json();

    if (!user.id || user.is_anonymous === true) {
        throw new AdminError("Acceso restringido.", 403);
    }

    const admins = await database(env, "km_admins", {
        select: "user_id,display_name,active",
        user_id: `eq.${user.id}`,
        active: "eq.true",
        limit: "1"
    });

    if (!admins.length) {
        throw new AdminError("Usuario no autorizado.", 403);
    }

    return admins[0];
}

/* ==========================================
   VALIDACIONES
========================================== */

function number(value, min = 0, max = 1000000, integer = false) {

    if (typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < min ||
        value > max ||
        (integer && !Number.isInteger(value))) {
        throw new AdminError("Valor numerico invalido.");
    }

    return value;
}

function money(value, min = 0, max = 100000) {
    const n = number(value, min, max);

    if (Math.abs(n * 100 - Math.round(n * 100)) > 0.000001) {
        throw new AdminError("Usa maximo dos decimales.");
    }

    return n;
}

function bool(value) {

    if (typeof value !== "boolean") {
        throw new AdminError("Interruptor invalido.");
    }

    return value;
}

function str(value, max = 150, allowEmpty = false) {

    if (typeof value !== "string") {
        throw new AdminError("Texto invalido.");
    }

    value = value.trim();

    if ((!allowEmpty && !value) || value.length > max) {
        throw new AdminError("Longitud de texto invalida.");
    }

    return value;
}

function couponCode(value) {

    const code = str(value, 48).toUpperCase();

    if (!/^[A-Z0-9_-]{3,48}$/.test(code)) {
        throw new AdminError("Codigo de cupon invalido.");
    }

    return code;
}

function date(value) {

    if (typeof value !== "string" ||
        !Number.isFinite(Date.parse(value))) {
        throw new AdminError("Fecha invalida.");
    }

    return new Date(value).toISOString();
}

function productId(value) {

    const id = String(value);

    if (!/^\d{1,8}$/.test(id)) {
        throw new AdminError("ID de producto invalido.");
    }

    return id;
}

/* ==========================================
   CONTROLADOR PRINCIPAL
========================================== */

export async function handleAdmin(request, env) {

    const url = new URL(request.url);

    try {

        if (request.method !== "GET" &&
            request.method !== "POST") {

            throw new AdminError("Metodo no permitido.", 405);
        }

        if (request.method === "POST" &&
            request.headers.get("Origin") !== url.origin) {

            throw new AdminError("Origen no permitido.", 403);
        }

        /* INICIAR SESION */

        if (url.pathname === "/api/admin/login" &&
            request.method === "POST") {

            const body = await readBody(request);

            const email = str(body.email, 254);
            const password = body.password;

            if (typeof password !== "string" ||
                !password ||
                password.length > 1024) {

                throw new AdminError("Credenciales invalidas.");
            }

            const auth = await fetch(
                `${base(env)}/auth/v1/token?grant_type=password`,
                {
                    method: "POST",
                    headers: {
                        "apikey": env.SUPABASE_PUBLISHABLE_KEY,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            if (!auth.ok) {

                if (auth.status === 429) {
                    throw new AdminError(
                        "Demasiados intentos. Espera un momento.",
                        429
                    );
                }

                throw new AdminError("No se pudo iniciar sesion.", 401);
            }

            const session = await auth.json();

            const admin = await requireAdmin(
                env,
                session.access_token
            );

            return json({
                success: true,
                access_token: session.access_token,
                display_name: admin.display_name
            });
        }

        /* TODAS LAS DEMAS RUTAS SON PRIVADAS */

        const token = request.headers
            .get("Authorization")
            ?.match(/^Bearer (.+)$/i)?.[1];

        const admin = await requireAdmin(env, token);

        /* CARGAR PANEL */

        if (url.pathname === "/api/admin/data" &&
            request.method === "GET") {

            const [
                products,
                marketing,
                coupons,
                settings,
                orders
            ] = await Promise.all([

                database(env, "products", {
                    select: "id,name,name_es,price,stock,active",
                    order: "sort_order.asc"
                }),

                database(env, "km_marketing", {
                    select: "*",
                    id: "eq.1"
                }),

                database(env, "km_coupons", {
                    select: "code,description,discount_type,discount_value,minimum_purchase,starts_at,expires_at,max_uses,used_count,active,public_visible",
                    order: "code.asc"
                }),

                database(env, "km_store_settings", {
                    select: "id,free_shipping_enabled,free_shipping_minimum,dispatch_city,orders_enabled,reservation_minutes",
                    id: "eq.1"
                }),

                database(env, "km_orders", {
                    select: "id,order_code,customer_name,customer_document,customer_email,customer_phone,country,origin_city,province,city,address,address_reference,shipping_company,tracking_number,currency,subtotal,discount,coupon_code,free_shipping,shipping_cost,total,status,stock_reserved,coupon_reserved,reservation_expires_at,created_at,updated_at,paid_at,shipped_at,delivered_at,cancelled_at,customer_sector",
                    order: "created_at.desc",
                    limit: "100"
                })

            ]);

            const orderItems = orders.length
                ? await database(env, "km_order_items", {
                    select: "order_id,product_id,product_name,product_content,unit_price,quantity,total,created_at",
                    order: "created_at.asc",
                    order_id: `in.(${orders.map(order => order.id).join(",")})`,
                    limit: "1000"
                })
                : [];

            return json({
                success: true,
                admin: admin.display_name,
                products,
                marketing: marketing[0] || {},
                coupons,
                settings: settings[0] || {},
                orders,
                order_items: orderItems,
                shipping_rates: await database(env, "km_shipping_rates", {
                    select: "country,province,city,shipping_company,shipping_cost,estimated_days_min,estimated_days_max,active",
                    country: "eq.EC",
                    shipping_company: "eq.Servientrega",
                    order: "province.asc,city.asc",
                    limit: "1000"
                })
            });
        }

        /* GUARDAR CONFIGURACIONES */

        if (url.pathname === "/api/admin/change" &&
            request.method === "POST") {

            const body = await readBody(request);

            let rows;

            /* ACTUALIZAR PRODUCTO */

            if (body.action === "product") {

                rows = await database(env, "products", {
                    id: `eq.${productId(body.id)}`,
                    stock: `eq.${number(body.old_stock, 0, 1000000, true)}`,
                    price: `eq.${money(body.old_price)}`,
                    active: `eq.${bool(body.old_active)}`
                }, "PATCH", {
                    stock: number(body.stock, 0, 1000000, true),
                    price: money(body.price),
                    active: bool(body.active)
                });

            }

            /* MAS VENDIDOS */

            else if (body.action === "bestsellers") {

                if (!Array.isArray(body.ids) ||
                    body.ids.length !== 4) {

                    throw new AdminError("Selecciona cuatro productos.");
                }

                const ids = body.ids.map(productId);

                if (new Set(ids).size !== 4) {

                    throw new AdminError("No repitas productos.");
                }

                const products = await database(env, "products", {
                    select: "id",
                    id: `in.(${ids.join(",")})`,
                    active: "eq.true"
                });

                if (products.length !== 4) {

                    throw new AdminError(
                        "Los cuatro productos deben estar activos."
                    );
                }

                rows = await database(env, "km_marketing", {
                    id: "eq.1"
                }, "PATCH", {
                    bestsellers_enabled: bool(body.enabled),
                    bestseller_ids: ids.map(Number)
                });

            }

            /* PROXIMO DROP */

            else if (body.action === "drop") {

                const code = couponCode(body.code);

                const coupon = await database(env, "km_coupons", {
                    select: "code",
                    code: `eq.${code}`
                });

                if (!coupon.length) {

                    throw new AdminError(
                        "Crea primero el cupon asociado al Drop."
                    );
                }

                rows = await database(env, "km_marketing", {
                    id: "eq.1"
                }, "PATCH", {
                    drop_enabled: bool(body.enabled),
                    drop_title: str(body.title, 120),
                    drop_at: date(body.at),
                    drop_coupon_code: code,
                    show_floating_drop: bool(body.floating)
                });

            }

            /* CREAR O EDITAR CUPON */

            else if (body.action === "coupon") {

                const code = couponCode(body.code);

                const type = body.type;

                if (!["percentage", "fixed"].includes(type)) {

                    throw new AdminError("Tipo de descuento invalido.");
                }

                const starts = date(body.starts);
                const expires = date(body.expires);

                if (Date.parse(expires) <= Date.parse(starts)) {

                    throw new AdminError(
                        "La fecha final debe ser posterior al inicio."
                    );
                }

                const values = {
                    description: str(body.description, 250),
                    discount_type: type,
                    discount_value: money(
                        body.value,
                        0.01,
                        type === "percentage" ? 100 : 100000
                    ),
                    minimum_purchase: money(body.minimum),
                    starts_at: starts,
                    expires_at: expires,
                    max_uses: body.max_uses === null
                        ? null
                        : number(body.max_uses, 1, 1000000, true),
                    active: bool(body.active),
                    public_visible: bool(body.visible)
                };

                const existing = await database(env, "km_coupons", {
                    select: "code",
                    code: `eq.${code}`
                });

                if (existing.length) {

                    rows = await database(env, "km_coupons", {
                        code: `eq.${code}`
                    }, "PATCH", values);

                } else {

                    rows = await database(
                        env, "km_coupons", {}, "POST",
                        {
                            code,
                            ...values
                        }
                    );

                }

            }

            /* DESACTIVAR TODOS LOS CUPONES */

            else if (body.action === "disable_coupons") {

                rows = await database(env, "km_coupons", {
                    active: "eq.true"
                }, "PATCH", {
                    active: false
                });

                return json({
                    success: true,
                    message: "Cupones desactivados."
                });

            }


            /* KOREMEN V7.9.1 SHIPPING */

            else if (body.action === "shipping_rate") {

                const province = str(body.province, 100);
                const city = str(body.city, 100);

                const locationPattern =
                    /^[\p{L}\p{M}\d .'-]{2,100}$/u;

                if (!locationPattern.test(province) ||
                    !locationPattern.test(city)) {

                    throw new AdminError("Destino invalido.");

                }

                const minimum = number(
                    body.days_min, 1, 90, true
                );

                const maximum = number(
                    body.days_max, minimum, 90, true
                );

                const values = {

                    shipping_cost: money(body.cost),

                    estimated_days_min: minimum,

                    estimated_days_max: maximum,

                    active: bool(body.active)

                };

                const filters = {

                    country: "eq.EC",

                    shipping_company: "eq.Servientrega",

                    province: `ilike.${province}`,

                    city: `ilike.${city}`

                };

                const existing = await database(
                    env,
                    "km_shipping_rates",
                    {
                        ...filters,
                        select: "province,city",
                        limit: "2"
                    }
                );

                if (existing.length > 1) {

                    throw new AdminError(
                        "Hay tarifas duplicadas. Revisa la configuracion.",
                        409
                    );

                }

                if (body.edit === true) {

                    if (existing.length !== 1) {

                        throw new AdminError(
                            "La tarifa ya no existe.",
                            409
                        );

                    }

                    rows = await database(
                        env,
                        "km_shipping_rates",
                        {
                            country: "eq.EC",
                            shipping_company: "eq.Servientrega",
                            province: `eq.${existing[0].province}`,
                            city: `eq.${existing[0].city}`,
                            shipping_cost: `eq.${money(body.old_cost)}`,
                            estimated_days_min: `eq.${number(body.old_min, 1, 90, true)}`,
                            estimated_days_max: `eq.${number(body.old_max, 1, 90, true)}`,
                            active: `eq.${bool(body.old_active)}`
                        },
                        "PATCH",
                        values
                    );

                } else {

                    if (existing.length) {

                        throw new AdminError(
                            "La tarifa ya existe. Editala desde el listado.",
                            409
                        );

                    }

                    rows = await database(
                        env,
                        "km_shipping_rates",
                        {},
                        "POST",
                        {
                            country: "EC",
                            province,
                            city,
                            shipping_company: "Servientrega",
                            ...values
                        }
                    );

                }

            }

            /* GESTION DE DESPACHO */

            else if (body.action === "fulfillment") {

                const code = str(body.code, 35).toUpperCase();

                if (!/^KM-[A-F0-9]{32}$/.test(code)) {

                    throw new AdminError("Pedido invalido.");

                }

                const allowed = {

                    paid: "preparing",

                    preparing: "shipped",

                    shipped: "delivered"

                };

                const previous = body.previous;
                const next = body.next;

                if (!Object.hasOwn(allowed, previous) ||
                    allowed[previous] !== next) {

                    throw new AdminError(
                        "Cambio de estado no permitido."
                    );

                }

                const values = {

                    status: next,

                    updated_at: new Date().toISOString()

                };

                if (next === "shipped") {

                    const tracking = str(body.tracking, 80);

                    if (!/^[A-Za-z0-9-]{3,80}$/.test(tracking)) {

                        throw new AdminError(
                            "Ingresa un numero de guia valido."
                        );

                    }

                    values.tracking_number = tracking;

                }

                rows = await database(
                    env,
                    "km_orders",
                    {
                        order_code: `eq.${code}`,
                        status: `eq.${previous}`,
                        select: "order_code,status,tracking_number"
                    },
                    "PATCH",
                    values
                );

            }

            /* CONFIGURACION DE ENVIOS */

            else if (body.action === "shipping") {

                rows = await database(env, "km_store_settings", {
                    id: "eq.1"
                }, "PATCH", {
                    free_shipping_enabled: bool(body.enabled),
                    free_shipping_minimum: money(body.minimum),
                    dispatch_city: str(body.city, 120)
                });

            }

            else {

                throw new AdminError("Operacion desconocida.");

            }

            if (!Array.isArray(rows) || !rows.length) {

                throw new AdminError(
                    "No se guardo. Los datos pudieron cambiar. Recarga el panel.",
                    409
                );
            }

            return json({
                success: true,
                message: "Cambios guardados correctamente."
            });

        }

        throw new AdminError("Ruta no encontrada.", 404);

    } catch (error) {

        if (error instanceof AdminError) {

            return json({
                success: false,
                error: error.message
            }, error.status);

        }

        console.error("KOREMEN ADMIN:", error.name);

        return json({
            success: false,
            error: "Error interno del administrador."
        }, 500);

    }
}