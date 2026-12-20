
"use strict";

const $ = id => document.getElementById(id);


const states = [

    ["pending_payment", "Pendiente de pago"],

    ["payment_review", "Pago en revision"],

    ["paid", "Pago confirmado"],

    ["preparing", "Preparando productos"],

    ["shipped", "Enviado por Servientrega"],

    ["delivered", "Entregado"]

];


function renderOrder(order) {

    const current = states.findIndex(

        item => item[0] === order.status

    );


    $("resultCode").textContent = order.code;


    $("resultStatus").textContent =

        order.status === "cancelled"

            ? "Cancelado"

            : order.status === "expired"

                ? "Reserva vencida"

                : states[current]?.[1] || "Estado pendiente";


    const timeline = $("trackingTimeline");

    timeline.replaceChildren();


    states.forEach((item, index) => {

        const row = document.createElement("div");

        row.className = "track-step";


        if (current >= 0 && index <= current) {

            row.classList.add("done");

        }


        if (index === current) {

            row.classList.add("current");

        }


        const dot = document.createElement("span");

        dot.className = "track-dot";

        dot.textContent =

            index < current || order.status === "delivered"

                ? "\u2713"

                : String(index + 1);


        const text = document.createElement("span");

        text.textContent = item[1];


        row.append(dot, text);

        timeline.append(row);

    });


    $("resultCarrier").textContent =

        order.carrier || "Servientrega";


    $("resultGuide").textContent =

        order.tracking_number || "Por asignar";


    $("resultTotal").textContent =

        new Intl.NumberFormat("en-US", {

            style: "currency",

            currency: "USD"

        }).format(Number(order.total));


    $("resultUpdated").textContent =

        new Date(order.updated_at).toLocaleString(

            "es-EC",

            {

                timeZone: "America/Guayaquil"

            }

        );


    $("trackingResult").hidden = false;

}


$("trackingForm").addEventListener(

    "submit",

    async event => {

        event.preventDefault();

        const button = $("trackButton");

        button.disabled = true;

        button.textContent = "Consultando...";

        $("trackingResult").hidden = true;

        $("trackMessage").textContent = "";


        try {

            const response = await fetch(

                "/api/orders/track",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        order_code:
                            $("orderCode").value.trim(),

                        access_token:
                            $("accessToken").value.trim()

                    })

                }

            );


            const result = await response.json();


            if (!response.ok || !result.success) {

                throw Error(

                    result.error ||

                    "No se pudo consultar el pedido."

                );

            }


            renderOrder(result.order);


        } catch (error) {

            $("trackMessage").textContent =

                error.message ||

                "Servicio temporalmente no disponible.";


        } finally {

            button.disabled = false;

            button.textContent = "Consultar pedido";

        }

    }

);
