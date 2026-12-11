export default {
    async fetch(request, env) {

        const url = new URL(request.url);

        if (url.pathname === "/api/health") {

            return Response.json({
                project: "KOREMEN",
                version: "7.0",
                backend: "online",
                supabase_configured: Boolean(
                    env.SUPABASE_URL &&
                    env.SUPABASE_PUBLISHABLE_KEY &&
                    env.SUPABASE_SECRET_KEY
                )
            }, {
                headers: {
                    "Cache-Control": "no-store"
                }
            });

        }

        if (url.pathname.startsWith("/api/")) {
            return Response.json({
                error: "Endpoint no encontrado"
            }, { status: 404 });
        }

        return env.ASSETS.fetch(request);
    }
};