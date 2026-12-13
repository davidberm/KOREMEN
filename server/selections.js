function reply(data, status = 200) {

    return Response.json(data, {
        status,
        headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
        }
    });

}


// GENERAR CODIGO ALEATORIO

function generateCode() {

    const bytes = crypto.getRandomValues(
        new Uint8Array(16)
    );

    const hex = Array.from(bytes)
        .map(b => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();

    return "KM-" + hex.match(/.{1,8}/g).join("-");

}


// NORMALIZAR CODIGO

function normalizeCode(value) {

    const code = String(value || "")
        .trim()
        .toUpperCase()
        .replace(/[\s-]/g, "")
        .replace(/^KM/, "");

    if (!/^[A-F0-9]{32}$/.test(code)) {
        throw new Error("Codigo invalido");
    }

    return code;

}


// PROTEGER CODIGO CON SHA-256

async function hashCode(code) {

    const bytes = new TextEncoder().encode(
        normalizeCode(code)
    );

    const hash = await crypto.subtle.digest(
        "SHA-256",
        bytes
    );

    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");

}


// CONEXION PRIVADA SUPABASE

async function rpc(env, name, body) {

    const base = env.SUPABASE_URL.replace(/\/$/, "");

    const response = await fetch(
        `${base}/rest/v1/rpc/${name}`,
        {
            method: "POST",

            headers: {
                "apikey": env.SUPABASE_SECRET_KEY,
                "Content-Type": "application/json"
            },

            body: JSON.stringify(body)
        }
    );

    if (!response.ok) {
        throw new Error("Error de base de datos");
    }

    return await response.json();

}


// LIMITAR TAMANO DE SOLICITUD

async function readBody(request) {

    const reader = request.body?.getReader();

    if (!reader) {
        throw new Error("Solicitud vacia");
    }

    const decoder = new TextDecoder();

    let text = "";
    let size = 0;

    while (true) {

        const { done, value } = await reader.read();

        if (done) break;

        size += value.byteLength;

        if (size > 16384) {
            await reader.cancel();
            throw new Error("Solicitud demasiado grande");
        }

        text += decoder.decode(value, { stream: true });

    }

    text += decoder.decode();

    return JSON.parse(text);

}


// VALIDAR PRODUCTOS

function validateSelection(body) {

    if (
        !Array.isArray(body.cart) ||
        !Array.isArray(body.favorites) ||
        body.cart.length > 100 ||
        body.favorites.length > 100
    ) {
        throw new Error("Seleccion invalida");
    }

    const cart = body.cart.map(item => {

        const id = String(item.product_id);
        const quantity = Number(item.quantity);

        if (
            !/^\d{1,6}$/.test(id) ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99
        ) {
            throw new Error("Producto invalido");
        }

        return {
            product_id: id,
            quantity
        };

    });

    const favorites = [...new Set(
        body.favorites.map(String)
    )];

    if (
        favorites.some(
            id => !/^\d{1,6}$/.test(id)
        )
    ) {
        throw new Error("Favorito invalido");
    }

    return { cart, favorites };

}


// CONTROLADOR DE SELECCIONES

export async function handleSelections(request, env) {

    const url = new URL(request.url);

    const origin = request.headers.get("Origin");

    if (origin && origin !== url.origin) {
        return reply({ error: "Origen no permitido" }, 403);
    }

    if (request.method !== "POST") {
        return reply({ error: "Metodo no permitido" }, 405);
    }

    if (
        !request.headers.get("Content-Type")
            ?.startsWith("application/json")
    ) {
        return reply({ error: "Formato no permitido" }, 415);
    }

    try {

        const body = await readBody(request);

        if (!body || typeof body !== "object") {
            return reply({ error: "Solicitud invalida" }, 400);
        }

        // GUARDAR

        if (url.pathname === "/api/selections/save") {

            const selection = validateSelection(body);

            const create = !body.code;

            const code = create
                ? generateCode()
                : String(body.code);

            const hash = await hashCode(code);

            const result = await rpc(
                env,
                "km_save_selection",
                {
                    p_hash: hash,
                    p_create: create,
                    p_cart: selection.cart,
                    p_favorites: selection.favorites
                }
            );

            if (!result.success) {
                return reply(result, 404);
            }

            return reply({
                ...result,
                code
            });

        }

        // RECUPERAR

        if (url.pathname === "/api/selections/load") {

            const hash = await hashCode(body.code);

            const result = await rpc(
                env,
                "km_load_selection",
                {
                    p_hash: hash
                }
            );

            return reply(
                result,
                result.success ? 200 : 404
            );

        }

        return reply({
            error: "Endpoint no encontrado"
        }, 404);

        } catch (error) {

        console.error(
            "KOREMEN ERROR:",
            error?.stack || error?.message || String(error)
        );

        if (error.message === "Error de base de datos") {
            return reply({
                error: "No se pudo completar la operacion"
            }, 502);
        }

        return reply({
            error: "Codigo o seleccion invalida"
        }, 400);

    } 
    } 