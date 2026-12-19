import { handleSelections } from "./selections.js";
import { handleCheckout } from "./checkout.js";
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