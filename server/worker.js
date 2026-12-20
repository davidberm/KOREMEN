import { handleAdmin } from "./admin.js";
import { handleSelections } from "./selections.js";
import { handleCheckout } from "./checkout.js";
import { handleOrders } from "./orders.js";

async function supabaseRequest(env, path, privileged = false) {

    const key = privileged
        ? env.SUPABASE_SECRET_KEY
        : env.SUPABASE_PUBLISHABLE_KEY;

    const response = await fetch(
        `${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${path}`,
        {
            headers: {
                "apikey": key,
                "Accept": "application/json"
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Supabase HTTP ${response.status}`);
    }

    return await response.json();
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

export default {

    async fetch(request, env) {

        const url = new URL(request.url);

        if (url.pathname.startsWith("/api/admin/")) { return handleAdmin(request, env); }
        if (url.pathname.startsWith("/api/orders/")) {

    return handleOrders(request, env);

}
        if (url.pathname.startsWith("/api/checkout/")) {

    return handleCheckout(request, env);

}
        if (url.pathname.startsWith("/api/selections/")) {
    return handleSelections(request, env);
}

        try {

            // ESTADO DEL BACKEND

            if (url.pathname === "/api/health") {

                return json({
                    project: "KOREMEN",
                    version: "7.0",
                    backend: "online",
                    supabase_configured: Boolean(
                        env.SUPABASE_URL &&
                        env.SUPABASE_PUBLISHABLE_KEY &&
                        env.SUPABASE_SECRET_KEY
                    )
                });
            }

            // SOLO CONSULTAS GET POR AHORA

            if (
                url.pathname.startsWith("/api/") &&
                request.method !== "GET"
            ) {
                return json({
                    error: "Metodo no permitido"
                }, 405);
            }

            // COMPROBAR CONEXION REAL

            if (url.pathname === "/api/connection") {

                const categories = await supabaseRequest(
                    env,
                    "categories?select=id,name&active=eq.true"
                );

                await supabaseRequest(
                    env,
                    "saved_selections?select=id&limit=1",
                    true
                );

                return json({
                    project: "KOREMEN",
                    supabase: "connected",
                    database: "online",
                    public_api: true,
                    private_api: true,
                    categories: categories.length
                });
            }

            // CONFIGURACION DE PROMOCIONES Y ENVIOS

if (url.pathname === "/api/store-settings") {

    const settings = await supabaseRequest(
        env,
        "km_store_settings?select=free_shipping_enabled,free_shipping_minimum&limit=1",
        true
    );

    if (!settings.length) {

        return json({
            success: false,
            error: "Configuracion no disponible"
        }, 503);

    }

    return json({

        success: true,

        free_shipping_enabled:
            settings[0].free_shipping_enabled,

        free_shipping_minimum:
            Number(settings[0].free_shipping_minimum),

        currency: "USD",

        country: "EC"

    });

}
            if (url.pathname === "/api/marketing") {

    const [settings,coupons] = await Promise.all([

        supabaseRequest(

            env,

            "km_marketing?select=*&id=eq.1",

            true

        ),

        supabaseRequest(

            env,

            "km_coupons?select=code,description,discount_type,discount_value,minimum_purchase,starts_at,expires_at,max_uses,used_count,public_visible&active=eq.true",

            true

        )

    ]);


    const cfg = settings[0] || {};

    const now = Date.now();


    const active = coupons.filter(c =>

        now >= (

            c.starts_at
                ? Date.parse(c.starts_at)
                : -Infinity

        ) &&

        now < (

            c.expires_at
                ? Date.parse(c.expires_at)
                : Infinity

        ) &&

        (
            c.max_uses === null ||

            c.used_count < c.max_uses
        )

    );


    const drop =

        cfg.drop_enabled === true &&

        !!cfg.drop_at &&

        Number.isFinite(Date.parse(cfg.drop_at));


    return json({

        success:true,

        bestsellers_enabled:
            cfg.bestsellers_enabled !== false,

        bestseller_ids:
            cfg.bestseller_ids || [0,1,2,3],

        server_time:now,

        can_redeem: active.length > 0,
        coupons:active.filter(c => c.public_visible === true).map(c=>({

            code:c.code,

            description:c.description,

            discount_type:c.discount_type,

            discount_value:c.discount_value,

            minimum_purchase:c.minimum_purchase,

            expires_at:c.expires_at

        })),

        drop:drop ? {

            title:cfg.drop_title,

            at:cfg.drop_at,

            floating:
                cfg.show_floating_drop === true,

            released:

                now >= Date.parse(cfg.drop_at) &&

                active.some(
                    c=>c.public_visible === true && c.code===cfg.drop_coupon_code
                )

        } : null

    });

}


// CATEGORIAS PUBLICAS

            if (url.pathname === "/api/categories") {

                const categories = await supabaseRequest(
                    env,
                    "categories?select=id,name&active=eq.true"
                );

                return json(categories);
            }

            // CATALOGO PUBLICO

            if (url.pathname === "/api/products") {

                const products = await supabaseRequest(
                    env,
                    "products?select=id,category_id,name,name_es,description,price,stock,content,model_type,label,color,sort_order,image_url,model_url&active=eq.true&order=sort_order.asc"
                );

                return json(products);
            }

            // ENDPOINT INEXISTENTE

            if (url.pathname.startsWith("/api/")) {

                return json({
                    error: "Endpoint no encontrado"
                }, 404);
            }

            // CONSERVAR PAGINA WEB ORIGINAL

            return env.ASSETS.fetch(request);

        } catch (error) {

            console.error("KOREMEN:", error.message);

            return json({
                error: "Error de conexion con el servidor"
            }, 500);
        }
    }
};
