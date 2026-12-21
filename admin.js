"use strict";

/* ==========================================
   KOREMEN V7.9 ADMINISTRATION
========================================== */

const $ = id => document.getElementById(id);

let token = "";
let data = null;
let page = "overview";
let busy = false;

const login = $("loginScreen");
const dashboard = $("dashboard");
const content = $("content");

const currency = n => `$${Number(n || 0).toFixed(2)}`;

function element(tag, text, className) {

    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    if (className) {
        node.className = className;
    }

    return node;
}

function message(text, error = false) {

    $("message").textContent = text;

    $("message").className = error
        ? "error"
        : "success";

}

function logout() {

    token = "";
    data = null;
    page = "overview";

    content.replaceChildren();

    $("password").value = "";
    $("loginStatus").textContent = "";

    dashboard.hidden = true;
    login.hidden = false;

}

async function api(path, body) {

    const response = await fetch(`/api/admin/${path}`, {
        method: body === undefined ? "GET" : "POST",

        headers: {
            "Content-Type": "application/json",
            ...(token ? {
                "Authorization": `Bearer ${token}`
            } : {})
        },

        cache: "no-store",

        ...(body === undefined ? {} : {
            body: JSON.stringify(body)
        })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {

        if (token && [401, 403].includes(response.status)) {

            logout();

            $("loginStatus").textContent =
                "Tu sesión terminó o el acceso fue revocado.";

        }

        throw new Error(result.error || "No se pudo completar la operación.");

    }

    return result;
}

/* ==========================================
   LOGIN
========================================== */

$("loginForm").addEventListener("submit", async event => {

    event.preventDefault();

    const button = event.currentTarget.querySelector("button");

    button.disabled = true;

    $("loginStatus").textContent = "Verificando acceso...";

    try {

        const result = await api("login", {
            email: $("email").value,
            password: $("password").value
        });

        token = result.access_token;

        $("password").value = "";

        await load();

        login.hidden = true;
        dashboard.hidden = false;

    } catch (error) {

        token = "";

        $("loginStatus").textContent = error.message;
        $("loginStatus").className = "error";

    } finally {

        $("password").value = "";
        button.disabled = false;

    }

});

$("logout").addEventListener("click", logout);

$("reload").addEventListener("click", async () => {

    if (busy) return;

    try {
        await load();
        message("Información actualizada.");
    } catch (error) {
        message(error.message, true);
    }

});

document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", () => {

        if (busy) return;

        page = button.dataset.page;

        message("");

        render();

    });

});

async function load() {

    data = await api("data");

    $("welcome").textContent = `Hola, ${data.admin}.`;

    render();

}

/* ==========================================
   COMPONENTES
========================================== */

function title(text, description) {

    content.append(
        element("h2", text),
        element("p", description)
    );

}

function panel(parent, heading, description) {

    const section = element("section", undefined, "panel");

    if (heading) {
        section.append(element("h3", heading));
    }

    if (description) {
        section.append(element("p", description));
    }

    parent.append(section);

    return section;

}

function grid(parent) {

    const node = element("div", undefined, "grid");

    parent.append(node);

    return node;

}

function input(parent, name, value, type = "text", options = {}) {

    const label = element("label", name);

    const field = element("input");

    field.type = type;

    field.value = value ?? "";

    Object.assign(field, options);

    label.append(field);

    parent.append(label);

    return field;

}

function toggle(parent, name, checked) {

    const label = element("label", undefined, "toggle");

    const field = element("input");

    field.type = "checkbox";

    field.checked = checked === true;

    label.append(field, document.createTextNode(name));

    parent.append(label);

    return field;

}

function select(parent, labelText, options, selected) {

    const label = element("label", labelText);

    const field = element("select");

    options.forEach(([value, name]) => {

        const option = element("option", name);

        option.value = value;

        field.append(option);

    });

    field.value = String(selected ?? "");

    label.append(field);

    parent.append(label);

    return field;

}

function form(parent) {

    const node = element("form");

    parent.append(node);

    return node;

}

function save(parent, callback, label = "Guardar cambios") {

    const button = element("button", label, "primary");

    button.type = "submit";

    parent.append(button);

    parent.addEventListener("submit", async event => {

        event.preventDefault();

        if (busy) return;

        busy = true;
        button.disabled = true;

        try {

            const payload = callback();

            await api("change", payload);

            message("Cambios guardados correctamente.");

            await load();

        } catch (error) {

            message(error.message, true);

        } finally {

            busy = false;
            button.disabled = false;

        }

    });

}

function ecLocal(value) {

    const time = Date.parse(value);

    if (!value || !Number.isFinite(time)) return "";

    return new Date(time - 5 * 3600000)
        .toISOString()
        .slice(0, 16);

}

function localDate(field) {

    if (!field.value) {
        throw new Error("Selecciona una fecha y hora.");
    }

    return new Date(`${field.value}:00-05:00`).toISOString();

}

/* ==========================================
   INICIO
========================================== */

function overview() {

    title(
        "Tu tienda.",
        "Control general del catálogo y los últimos pedidos."
    );

    const cards = grid(content);

    const active = data.products.filter(p => p.active);

    const soldOut = active.filter(p => Number(p.stock) === 0);

    const paid = data.orders.filter(o =>
        ["paid", "preparing", "shipped", "delivered"]
            .includes(o.status)
    );

    const revenue = paid.reduce(
        (total, order) => total + Number(order.total),
        0
    );

    [
        ["Productos activos", active.length],
        ["Productos agotados", soldOut.length],
        ["Pedidos recientes", data.orders.length],
        ["Total pagado de pedidos recientes", currency(revenue)]
    ].forEach(([name, value]) => {

        const card = panel(cards, name);

        card.append(element("strong", value, "metric"));

    });

    const status = panel(content, "Estado de la tienda");

    status.append(
        element("p", data.settings.orders_enabled
            ? "Registro de pedidos habilitado."
            : "Compras reales deshabilitadas durante las pruebas."),

        element("p", data.settings.free_shipping_enabled
            ? `Envío gratuito desde ${currency(data.settings.free_shipping_minimum)}.`
            : "Envío gratuito desactivado.")
    );

}

/* ==========================================
   PRODUCTOS E INVENTARIO
========================================== */

function products() {

    title(
        "Productos e inventario.",
        "Administra las unidades disponibles y los precios."
    );

    const search = input(content, "Buscar producto", "", "search");

    const list = grid(content);

    function draw() {

        list.replaceChildren();

        const term = search.value.toLowerCase();

        data.products.filter(product =>
            `${product.name} ${product.name_es} ${product.id}`
                .toLowerCase()
                .includes(term)
        ).forEach(product => {

            const card = panel(
                list,
                product.name,
                `ID: ${product.id} · ${product.name_es || ""}`
            );

            card.append(element(
                "p",
                Number(product.stock) > 0
                    ? `${product.stock} disponibles`
                    : "SIN STOCK",
                Number(product.stock) > 0
                    ? "stock-ok"
                    : "stock-out"
            ));

            const fields = form(card);

            const price = input(
                fields, "Precio USD", product.price, "number",
                { min: 0, max: 100000, step: ".01", required: true }
            );

            const stock = input(
                fields, "Stock disponible", product.stock, "number",
                { min: 0, max: 1000000, step: 1, required: true }
            );

            const active = toggle(
                fields,
                "Producto visible",
                product.active
            );

            save(fields, () => ({
                action: "product",
                id: product.id,

                old_stock: Number(product.stock),
                old_price: Number(product.price),
                old_active: product.active === true,

                stock: Number(stock.value),
                price: Number(price.value),
                active: active.checked
            }));

        });

    }

    search.addEventListener("input", draw);

    draw();

}

/* ==========================================
   MAS VENDIDOS
========================================== */

function bestsellers() {

    title(
        "Más vendidos.",
        "Elige exactamente cuatro productos activos en el orden de selección."
    );

    const ids = (data.marketing.bestseller_ids || [])
        .map(String);

    const selected = new Set(ids);

    const card = panel(content);

    const fields = form(card);

    const enabled = toggle(
        fields,
        "Mostrar más vendidos",
        data.marketing.bestsellers_enabled === true
    );

    const count = element("p");

    fields.append(count);

    function updateCount() {

        count.textContent = `${selected.size} de 4 seleccionados`;

    }

    const items = grid(fields);

    data.products.filter(product => product.active)
        .forEach(product => {

            const item = panel(items, product.name);

            const checkbox = toggle(
                item,
                `ID ${product.id}`,
                selected.has(String(product.id))
            );

            checkbox.addEventListener("change", () => {

                const id = String(product.id);

                if (checkbox.checked && selected.size >= 4) {

                    checkbox.checked = false;

                    message("Desmarca primero otro producto.", true);

                    return;

                }

                if (checkbox.checked) {

                    selected.add(id);

                } else {

                    selected.delete(id);

                }

                updateCount();

            });

        });

    updateCount();

    save(fields, () => ({
        action: "bestsellers",
        enabled: enabled.checked,
        ids: Array.from(selected)
    }));

}

/* ==========================================
   CUPONES
========================================== */

function coupons() {

    title(
        "Cupones.",
        "Crea descuentos por porcentaje o por cantidad fija."
    );

    const create = panel(content, "Crear nuevo cupón");

    couponForm(create, {});

    const disable = element(
        "button",
        "Desactivar todos los cupones",
        "danger"
    );

    content.append(disable);

    disable.addEventListener("click", async () => {

        if (busy) return;

        if (!confirm("¿Desactivar todos los cupones activos?")) {
            return;
        }

        busy = true;
        disable.disabled = true;

        try {

            await api("change", {
                action: "disable_coupons"
            });

            await load();

            message("Cupones desactivados.");

        } catch (error) {

            message(error.message, true);

        } finally {

            busy = false;
            disable.disabled = false;

        }

    });

    const list = grid(content);

    data.coupons.forEach(coupon => {

        const card = panel(
            list,
            coupon.code,
            `${coupon.used_count || 0} usos registrados`
        );

        couponForm(card, coupon);

    });

}

function couponForm(parent, coupon) {

    const fields = form(parent);

    const code = input(
        fields, "Código", coupon.code, "text",
        { required: true, maxLength: 48, readOnly: !!coupon.code }
    );

    const description = input(
        fields, "Descripción", coupon.description, "text",
        { required: true, maxLength: 250 }
    );

    const type = select(fields, "Tipo de descuento", [
        ["percentage", "Porcentaje (%)"],
        ["fixed", "Monto fijo (USD)"]
    ], coupon.discount_type || "percentage");

    const value = input(
        fields, "Descuento", coupon.discount_value ?? 10,
        "number",
        { required: true, min: .01, step: ".01" }
    );

    const minimum = input(
        fields, "Compra mínima USD", coupon.minimum_purchase ?? 0,
        "number",
        { required: true, min: 0, step: ".01" }
    );

    const starts = input(
        fields,
        "Inicio — hora Ecuador continental",
        ecLocal(coupon.starts_at || new Date().toISOString()),
        "datetime-local",
        { required: true }
    );

    const expires = input(
        fields,
        "Vencimiento — hora Ecuador continental",
        ecLocal(coupon.expires_at ||
            new Date(Date.now() + 86400000 * 7).toISOString()),
        "datetime-local",
        { required: true }
    );

    const max = input(
        fields, "Máximo de usos (vacío = ilimitado)",
        coupon.max_uses ?? "", "number",
        { min: 1, step: 1 }
    );

    const active = toggle(fields, "Cupón activo", coupon.active);

    const visible = toggle(
        fields, "Mostrar públicamente", coupon.public_visible
    );

    save(fields, () => ({
        action: "coupon",

        code: code.value.trim().toUpperCase(),

        description: description.value,
        type: type.value,
        value: Number(value.value),
        minimum: Number(minimum.value),

        starts: localDate(starts),
        expires: localDate(expires),

        max_uses: max.value === "" ? null : Number(max.value),

        active: active.checked,
        visible: visible.checked

    }), coupon.code ? "Guardar cupón" : "Crear cupón");

}

/* ==========================================
   PROXIMO DROP
========================================== */

function drop() {

    title(
        "Próximo Drop.",
        "Programa la cuenta regresiva y controla su visualización."
    );

    const cfg = data.marketing;

    const card = panel(content, "Configuración del lanzamiento");

    card.classList.add("form-panel");

    const fields = form(card);

    const enabled = toggle(
        fields, "Mostrar Drop", cfg.drop_enabled
    );

    const floating = toggle(
        fields, "Mostrar burbuja flotante",
        cfg.show_floating_drop
    );

    const name = input(
        fields, "Título", cfg.drop_title || "THE NEXT DROP",
        "text", { required: true }
    );

    const at = input(
        fields, "Fecha del Drop — hora Ecuador continental",
        ecLocal(cfg.drop_at),
        "datetime-local",
        { required: true }
    );

    const code = input(
        fields, "Cupón asociado", cfg.drop_coupon_code || "",
        "text", { required: true }
    );

    const quick = grid(fields);

    [
        ["20 minutos", 20 * 60000],
        ["1 hora", 3600000],
        ["1 día", 86400000],
        ["7 días", 7 * 86400000]
    ].forEach(([label, duration]) => {

        const button = element("button", label);

        button.type = "button";

        quick.append(button);

        button.addEventListener("click", () => {

            at.value = ecLocal(
                new Date(Date.now() + duration).toISOString()
            );

        });

    });

    fields.append(element(
        "p",
        "El contador no activa automáticamente el cupón. Debes activarlo en la sección Cupones."
    ));

    save(fields, () => ({
        action: "drop",
        enabled: enabled.checked,
        floating: floating.checked,
        title: name.value,
        at: localDate(at),
        code: code.value
    }));

}

/* ==========================================
   ENVIOS
========================================== */

function shippingSettings() {

    title(
        "Envíos.",
        "Configura el beneficio de envío gratuito y la ciudad de despacho."
    );

    const cfg = data.settings;

    const card = panel(content, "Envíos nacionales");

    card.classList.add("form-panel");

    const fields = form(card);

    const enabled = toggle(
        fields,
        "Activar envío gratuito",
        cfg.free_shipping_enabled
    );

    const minimum = input(
        fields,
        "Compra mínima USD",
        cfg.free_shipping_minimum ?? 50,
        "number",
        { min: 0, step: ".01", required: true }
    );

    const city = input(
        fields,
        "Ciudad real de despacho",
        cfg.dispatch_city || "",
        "text",
        { required: true }
    );

    save(fields, () => ({
        action: "shipping",
        enabled: enabled.checked,
        minimum: Number(minimum.value),
        city: city.value
    }));

}

/* ==========================================
   PEDIDOS
========================================== */

function ordersOverview() {

    title(
        "Pedidos.",
        "Consulta hasta los 100 pedidos más recientes."
    );

    const card = panel(content);

    if (!data.orders.length) {

        card.append(element(
            "p",
            "Todavía no hay pedidos registrados."
        ));

        return;

    }

    const wrapper = element("div", undefined, "order-table");

    const table = element("table");

    const head = element("thead");

    const header = element("tr");

    [
        "Pedido",
        "Estado",
        "Total",
        "Destino",
        "Fecha",
        "Guía"
    ].forEach(name => {

        header.append(element("th", name));

    });

    head.append(header);

    table.append(head);

    const body = element("tbody");

    const statuses = {
        pending_payment: "Pendiente de pago",
        payment_review: "Verificando pago",
        paid: "Pagado",
        preparing: "Preparando",
        shipped: "Enviado",
        delivered: "Entregado",
        cancelled: "Cancelado",
        expired: "Vencido"
    };

    data.orders.forEach(order => {

        const row = element("tr");

        [
            order.order_code,
            statuses[order.status] || order.status,
            currency(order.total),
            `${order.city || ""}, ${order.province || ""}`,
            new Date(order.created_at).toLocaleString("es-EC", {
                timeZone: "America/Guayaquil"
            }),
            order.tracking_number || "Pendiente"
        ].forEach(value => {

            row.append(element("td", value));

        });

        body.append(row);

    });

    table.append(body);

    wrapper.append(table);

    card.append(wrapper);

}

/* ==========================================
   NAVEGACION
========================================== */

function render() {

    if (!data) return;

    content.replaceChildren();

    document.querySelectorAll("[data-page]").forEach(button => {

        button.classList.toggle(
            "selected",
            button.dataset.page === page
        );

    });

    const pages = {
        overview,
        products,
        bestsellers,
        coupons,
        drop,
        shipping,
        orders
    };

    (pages[page] || overview)();

}

/* ==========================================
   KOREMEN V7.9.1
   ADMINISTRACION DE ENVIOS
========================================== */

function shipping() {

    shippingSettings();

    content.append(element(
        "h2",
        "Tarifas nacionales."
    ));

    content.append(element(
        "p",
        "Configura exclusivamente tarifas reales de Servientrega."
    ));

    const create = panel(
        content,
        "Nueva tarifa",
        "La tarifa nueva queda desactivada por defecto."
    );

    create.classList.add("form-panel");

    shippingRateForm(create, null);

    const rates = grid(content);

    (data.shipping_rates || []).forEach(rate => {

        const card = panel(
            rates,
            `${rate.city}, ${rate.province}`
        );

        card.append(element(
            "p",
            rate.active ? "TARIFA ACTIVA" : "TARIFA DESACTIVADA",
            rate.active ? "stock-ok" : "stock-out"
        ));

        shippingRateForm(card, rate);

    });

    if (!(data.shipping_rates || []).length) {

        content.append(element(
            "p",
            "Todavia no hay tarifas registradas."
        ));

    }

}

function shippingRateForm(parent, rate) {

    const fields = form(parent);

    const province = input(
        fields,
        "Provincia",
        rate?.province || "",
        "text",
        {
            required: true,
            maxLength: 100,
            readOnly: !!rate
        }
    );

    const city = input(
        fields,
        "Ciudad",
        rate?.city || "",
        "text",
        {
            required: true,
            maxLength: 100,
            readOnly: !!rate
        }
    );

    const cost = input(
        fields,
        "Costo real de envio USD",
        rate?.shipping_cost ?? "",
        "number",
        {
            min: 0,
            step: ".01",
            required: true
        }
    );

    const minimum = input(
        fields,
        "Dias minimos de entrega",
        rate?.estimated_days_min ?? "",
        "number",
        {
            min: 1,
            max: 90,
            required: true
        }
    );

    const maximum = input(
        fields,
        "Dias maximos de entrega",
        rate?.estimated_days_max ?? "",
        "number",
        {
            min: 1,
            max: 90,
            required: true
        }
    );

    const active = toggle(
        fields,
        "Activar tarifa",
        rate?.active === true
    );

    save(fields, () => ({

        action: "shipping_rate",

        edit: !!rate,

        province: province.value.trim(),

        city: city.value.trim(),

        cost: Number(cost.value),

        days_min: Number(minimum.value),

        days_max: Number(maximum.value),

        active: active.checked,

        ...(rate ? {

            old_cost: Number(rate.shipping_cost),

            old_min: Number(rate.estimated_days_min),

            old_max: Number(rate.estimated_days_max),

            old_active: rate.active === true

        } : {})

    }), rate ? "Guardar tarifa" : "Crear tarifa");

}

/* ==========================================
   GESTION DE PEDIDOS
========================================== */

function orders() {

    ordersOverview();

    content.append(element(
        "h2",
        "Gestion de despachos."
    ));

    content.append(element(
        "p",
        "Solo puedes preparar pedidos cuyo pago ya ha sido confirmado."
    ));

    const eligible = data.orders.filter(order =>
        ["paid", "preparing", "shipped"].includes(order.status)
    );

    if (!eligible.length) {

        panel(
            content,
            "No hay despachos pendientes",
            "Los pedidos pagados apareceran aqui."
        );

        return;

    }

    const transitions = {

        paid: {

            next: "preparing",

            label: "Comenzar preparacion"

        },

        preparing: {

            next: "shipped",

            label: "Confirmar despacho"

        },

        shipped: {

            next: "delivered",

            label: "Confirmar entrega"

        }

    };

    const list = grid(content);

    eligible.forEach(order => {

        const transition = transitions[order.status];

        const card = panel(
            list,
            order.order_code,
            `${order.city || ""}, ${order.province || ""}`
        );

        card.append(element(
            "p",
            currency(order.total),
            "metric"
        ));

        const fields = form(card);

        let tracking = null;

        if (transition.next === "shipped") {

            tracking = input(
                fields,
                "Numero de guia Servientrega",
                order.tracking_number || "",
                "text",
                {
                    required: true,
                    maxLength: 80
                }
            );

        }

        if (order.tracking_number) {

            fields.append(element(
                "p",
                `Guia registrada: ${order.tracking_number}`
            ));

        }

        save(fields, () => ({

            action: "fulfillment",

            code: order.order_code,

            previous: order.status,

            next: transition.next,

            tracking: tracking?.value || ""

        }), transition.label);

    });

}
