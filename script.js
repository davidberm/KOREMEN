
/* =========================================
   KOREMEN V6.3
   IMMERSIVE COMMERCE ENGINE
========================================= */

'use strict';

/* =========================================
   KOREMEN STOCK WARNING V7.4.1
========================================= */

function kmStockRibbon(product) {

    if (
        !product ||
        product.stock !== 0
    ) return '';

    return `
        <span class="km-stock-layer">
            <span class="km-stock-ribbon">
                SIN STOCK
            </span>
        </span>
    `;

}

function kmStockRibbonIn(element, product) {

    if (!element) return;

    element.querySelector(
        ':scope > .km-stock-layer'
    )?.remove();

    if (product && product.stock === 0) {

        element.insertAdjacentHTML(
            'beforeend',
            kmStockRibbon(product)
        );

    }

}



/* FUNCIONES GENERALES */

const $ = id => document.getElementById(id);

const money = n => new Intl.NumberFormat(
    'en-US',
    {
        style: 'currency',
        currency: 'USD'
    }
).format(n);

const reduced = matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

/* =========================================
   MOVIMIENTO AUTOMÁTICO PERMANENTE
========================================= */

const heroMotion = true;

document.documentElement.classList.add(
    'km-motion'
);

document.documentElement.classList.remove(
    'km-paused'
);

$('home').classList.add(
    'motion-on'
);

/* =========================================
   CATEGORÍAS
========================================= */

const categories = [

    'Hair Styling',

    'Hair Care',

    'Skin Care',

    'Body Care'

];


/* =========================================
   BASE DE PRODUCTOS
========================================= */

const products = [

    [
        'Texture Powder',
        'Polvo texturizante',
        0,
        20,
        '20 G',
        'powder',
        'TEXTURE',
        '#59457b',
        'Textura y volumen instantáneos.'
    ],

    [
        'Sea Salt Spray',
        'Spray de sal marina',
        0,
        20,
        '150 ML',
        'spray',
        'WAVES',
        '#45356a',
        'Estilo de ondas con textura.'
    ],

    [
        'Hair Clay',
        'Cera mate',
        0,
        27,
        '80 G',
        'jar',
        'CONTROL',
        '#393047',
        'Acabado mate y fijación.'
    ],

    [
        'Pomade',
        'Pomada',
        0,
        27,
        '80 G',
        'jar',
        'SHINE',
        '#4c3559',
        'Estilo definido con acabado brillante.'
    ],

    [
        'Curl Mousse',
        'Espuma para rizos',
        0,
        20,
        '150 ML',
        'pump',
        'VOLUME',
        '#62417e',
        'Volumen y definición de rizos.'
    ],

    [
        'Curl Refresh Spray',
        'Spray revitalizante',
        0,
        20,
        '150 ML',
        'spray',
        'REFRESH',
        '#4c4674',
        'Renueva la apariencia de tus rizos.'
    ],

    [
        'Curl Gel',
        'Gel para rizos',
        0,
        20,
        '150 ML',
        'tube',
        'DEFINE',
        '#3a285c',
        'Definición y fijación.'
    ],

    [
        'Curl Cream',
        'Crema para rizos',
        0,
        20,
        '150 ML',
        'tube',
        'CURL',
        '#6b4879',
        'Definición de rizos.'
    ],

    [
        'Daily Shampoo',
        'Shampoo diario',
        1,
        16.9,
        '250 ML',
        'bottle',
        'CLEAN',
        '#443166',
        'Limpieza para la rutina capilar.'
    ],

    [
        'Hydrating Shampoo',
        'Shampoo hidratante',
        1,
        18.9,
        '250 ML',
        'bottle',
        'HYDRATE',
        '#5d4389',
        'Cuidado capilar de uso cotidiano.'
    ],

    [
        'Conditioner',
        'Acondicionador',
        1,
        17.9,
        '250 ML',
        'bottle',
        'SOFT',
        '#54466b',
        'Suavidad y facilidad de peinado.'
    ],

    [
        'Leave-In Conditioner',
        'Acondicionador sin enjuague',
        1,
        20,
        '150 ML',
        'spray',
        'CARE',
        '#68517c',
        'Hidratación y control del frizz.'
    ],

    [
        'Hair Elixir',
        'Elixir capilar',
        1,
        19.9,
        '50 ML',
        'dropper',
        'ELIXIR',
        '#433052',
        'Un toque final para tu cabello.'
    ],

    [
        'Face Cleanser',
        'Limpiador facial',
        2,
        15.9,
        '100 ML',
        'tube',
        'PURE',
        '#423c58',
        'Limpieza facial cotidiana.'
    ],

    [
        'Face Moisturizer',
        'Hidratante facial',
        2,
        21.9,
        '50 G',
        'jar',
        'BALANCE',
        '#6b568b',
        'Hidratación para el rostro.'
    ],

    [
        'Face Scrub',
        'Exfoliante facial',
        2,
        18.9,
        '100 ML',
        'tube',
        'RESET',
        '#514061',
        'Complemento para tu rutina facial.'
    ],

    [
        'Body Lotion',
        'Loción corporal',
        3,
        18.9,
        '200 ML',
        'pump',
        'BODY',
        '#70568c',
        'Cuidado e hidratación corporal.'
    ],

    [
        'Body Wash',
        'Gel de ducha',
        3,
        14.9,
        '250 ML',
        'bottle',
        'FRESH',
        '#3d365b',
        'Limpieza corporal diaria.'
    ],

    [
        'Body Scrub',
        'Exfoliante corporal',
        3,
        19.9,
        '200 G',
        'jar',
        'RENEW',
        '#634b76',
        'Complemento de cuidado corporal.'
    ],

    [
        'Deodorant',
        'Desodorante',
        3,
        11.9,
        '75 ML',
        'powder',
        'DAILY',
        '#483d58',
        'Esencial de higiene cotidiana.'
    ],

    [
        'Purifying Shampoo',
        'Shampoo purificante',
        1,
        19.9,
        '250 ML',
        'bottle',
        'RESET',
        '#47316e',
        'Propuesta de limpieza capilar.'
    ],

    [
        'Daily Body Wash',
        'Gel corporal diario',
        3,
        17.9,
        '250 ML',
        'bottle',
        'DAILY',
        '#453069',
        'Limpieza corporal.'
    ],

    [
        'Body Cream',
        'Crema corporal',
        3,
        22,
        '200 G',
        'jar',
        'COMFORT',
        '#62438b',
        'Cuidado corporal diario.'
    ],

    [
        'Hand Cream',
        'Crema de manos',
        3,
        12,
        '75 ML',
        'tube',
        'SOFT',
        '#503368',
        'Cuidado de manos.'
    ]

].map(([
    name,
    es,
    cat,
    price,
    size,
    shape,
    word,
    theme,
    desc
], id) => ({

    id,
    name,
    es,
    cat,
    price,
    size,
    shape,
    word,
    theme,
    desc

}));


/* =========================================
   ESTADOS GENERALES
========================================= */

for (const id of [9,15,20,23]) {

    delete products[id];

}

products[24] = {

    id:24,

    name:'Toothpaste',

    es:'Pasta dental',

    cat:3,

    price:12.90,

    size:'100 G',

    shape:'tube',

    word:'DENTAL',

    theme:'#7553a4',

    desc:'Cuidado e higiene bucal.'

};

products[25] = {

    id:25,

    name:'Under Eyes Elixir',

    es:'Elixir para el contorno de ojos',

    cat:2,

    price:24.90,

    size:'30 ML',

    shape:'dropper',

    word:'UNDER EYES',

    theme:'#59417a',

    desc:'Un complemento para el cuidado del contorno de ojos.'

};


const selections = [

    [0,1,2,3],

    [0,1,2,3],

    [0,1,2,3]

];

let featured = selections[0];

let active = 0;

let selected = 0;

let quantity = 1;

let filter = -1;

let favOnly = false;

let transitioning = false;

let toastTimer;

let proofURL;

let order = null;

let proofFile = null;


/* ALMACENAMIENTO LOCAL */

function read(key, fallback) {

    try {

        return JSON.parse(
            localStorage.getItem(key)
        ) ?? fallback;

    } catch {

        return fallback;

    }

}

function save(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

    } catch {}

}

let bag = {};

const stored = read('km-bag', {});

products.forEach(p => {

    if (

        Number.isInteger(stored?.[p.id]) &&

        stored[p.id] > 0

    ) {

        bag[p.id] = Math.min(
            99,
            stored[p.id]
        );

    }

});

const saved = read('km-favs', []);

let favs = new Set(

    Array.isArray(saved)

        ? saved.filter(id =>

            Number.isInteger(id) &&
            products[id]

        )

        : []

);

/* =========================================
   GUARDAR Y RECUPERAR SELECCIONES KOREMEN
========================================= */

const storedRecoveryCode = read('km-recovery-code', '');
let recoveryCode = typeof storedRecoveryCode === 'string'
    ? storedRecoveryCode.trim().toUpperCase()
    : '';
let selectionSyncTimer = null;
let selectionSaveInProgress = false;
let selectionSaveQueued = false;

// Preparar carrito y favoritos
function selectionPayload() {
    return {
        cart: Object.entries(bag).map(([product_id, quantity]) => ({
            product_id: String(product_id),
            quantity: Number(quantity)
        })),
        favorites: [...favs].map(String)
    };
}

// Actualizar interfaz
function updateSelectionUI() {
    const box = $('selectionCodeBox');

    box.hidden = !recoveryCode;

    if (recoveryCode) {
        $('selectionCodeValue').textContent = recoveryCode;
        $('loadSelectionCode').value = recoveryCode;
    }

    $('saveSelection').textContent = recoveryCode
        ? 'Guardar cambios'
        : 'Guardar carrito y favoritos';
}

// Guardar en Supabase
async function saveSelectionToCloud(showToast = true) {

    clearTimeout(selectionSyncTimer);

    if (selectionSaveInProgress) {
        selectionSaveQueued = true;
        return;
    }

    selectionSaveInProgress = true;

    const button = $('saveSelection');
    button.disabled = true;

    try {

        do {
            selectionSaveQueued = false;

            const payload = selectionPayload();

            if (recoveryCode) {
                payload.code = recoveryCode;
            }

            const response = await fetch('/api/selections/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error || 'No se pudo guardar la selección.'
                );
            }

            if (data.code) {
                recoveryCode = data.code;
                save('km-recovery-code', recoveryCode);
            }

            updateSelectionUI();

            $('selectionStatus').textContent =
                'Selección guardada correctamente.';

            if (showToast) {
                notify('Carrito y favoritos guardados.');
            }

        } while (selectionSaveQueued);

    } catch (error) {

        $('selectionStatus').textContent = error.message;

        if (showToast) {
            notify('No se pudo guardar la selección.');
        }

    } finally {

        selectionSaveInProgress = false;
        button.disabled = false;

        updateSelectionUI();

        if (selectionSaveQueued) {
            selectionSaveQueued = false;
            saveSelectionToCloud(false);
        }
    }
}

// Sincronización automática
function queueSelectionSync() {

    if (!recoveryCode) return;

    clearTimeout(selectionSyncTimer);

    selectionSyncTimer = setTimeout(() => {
        saveSelectionToCloud(false);
    }, 850);
}

// Recuperar selección
async function restoreSelectionFromCode() {

    const code = $('loadSelectionCode').value.trim().toUpperCase();

    if (!code) {
        notify('Escribe tu código de recuperación.');
        return;
    }

    const button = $('loadSelection');
    button.disabled = true;
    clearTimeout(selectionSyncTimer);

    try {

        const response = await fetch('/api/selections/load', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || 'Código no válido o vencido.'
            );
        }

        const nextBag = {};

        (data.cart || []).forEach(item => {

            const id = Number(item.product_id);
            const quantity = Number(item.quantity);

            if (
                Number.isInteger(id) &&
                products[id] &&
                Number.isInteger(quantity) &&
                quantity > 0
            ) {
                nextBag[id] = Math.min(99, quantity);
            }

        });

        const nextFavs = new Set(
            (data.favorites || [])
                .map(Number)
                .filter(id =>
                    Number.isInteger(id) && products[id]
                )
        );

        bag = nextBag;
        favs = nextFavs;
        recoveryCode = code.toUpperCase();

        save('km-bag', bag);
        save('km-favs', [...favs]);
        save('km-recovery-code', recoveryCode);

        renderCart();
        renderCatalog();
        updateDetailFav();
        updateSelectionUI();

        $('selectionStatus').textContent =
            'Carrito y favoritos recuperados correctamente.';

        notify('Tu selección ha sido recuperada.');

    } catch (error) {

        $('selectionStatus').textContent = error.message;

        notify('No se pudo recuperar la selección.');

    } finally {

        button.disabled = false;

    }
}

// Botón guardar
$('saveSelection').addEventListener('click', () => {
    saveSelectionToCloud(true);
});

// Botón recuperar
$('loadSelection').addEventListener('click', restoreSelectionFromCode);

// Copiar código
$('copySelectionCode').addEventListener('click', async () => {

    if (!recoveryCode) return;

    try {
        await navigator.clipboard.writeText(recoveryCode);
        notify('Código copiado.');
    } catch {
        $('selectionStatus').textContent =
            'Selecciona el código y cópialo manualmente.';
    }

});

// Recuperar pulsando Enter
$('loadSelectionCode').addEventListener('keydown', event => {

    if (event.key === 'Enter') {
        event.preventDefault();
        restoreSelectionFromCode();
    }

});

updateSelectionUI();



/* NOTIFICACIONES */

function notify(text) {

    $('toast').classList.remove('km-stock-warning');

    $('toast').textContent = text;

    $('toast').classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        $('toast').classList.remove('show');

    }, 2400);

}


/* INTRODUCCIÓN */

$('skip').onclick = () => {

    $('intro').classList.add('done');

};


/* =========================================
   GENERADOR DE MINIATURAS
========================================= */

function image(p) {

    const jar = p.shape === 'jar';

    const tube = p.shape === 'tube';

    const short =

        p.shape === 'powder' ||

        p.shape === 'dropper';

    const y = jar ? 150 : short ? 96 : 64;

    const h = jar ? 102 : short ? 160 : 194;

    const w = jar ? 148 : tube ? 94 : 82;

    const x = 150 - w / 2;

    const cap = jar ? w : 45;


    const top = tube

        ? `

            <rect
                x="128"
                y="${y + h - 2}"
                width="44"
                height="26"
                rx="4"
                fill="url(#cap)"
            />

        `

        : `

            <rect
                x="${150 - cap / 2}"
                y="${y - 26}"
                width="${cap}"
                height="29"
                rx="5"
                fill="url(#cap)"
            />

        `;


    let extra = '';

    if (

        p.shape === 'pump' ||

        p.shape === 'spray'

    ) {

        extra = `

            <path
                d="M139 ${y - 26}v-15h43v12h-28v3z"
                fill="#18131f"
            />

        `;

    } else if (p.shape === 'dropper') {

        extra = `

            <rect
                x="137"
                y="${y - 52}"
                width="26"
                height="30"
                rx="13"
                fill="#211829"
            />

        `;

    }


    const svg = `

        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 300 330">

            <defs>

                <linearGradient id="body">

                    <stop stop-color="#09070d"/>

                    <stop
                        offset=".26"
                        stop-color="#56505e"
                    />

                    <stop
                        offset=".47"
                        stop-color="#26222d"
                    />

                    <stop
                        offset=".85"
                        stop-color="#15121c"
                    />

                    <stop
                        offset="1"
                        stop-color="#08070a"
                    />

                </linearGradient>

                <linearGradient id="cap">

                    <stop stop-color="#110e16"/>

                    <stop
                        offset=".5"
                        stop-color="#504958"
                    />

                    <stop
                        offset="1"
                        stop-color="#110e16"
                    />

                </linearGradient>

            </defs>

            <ellipse
                cx="154"
                cy="284"
                rx="${w * .6}"
                ry="10"
                fill="#09070b"
                opacity=".32"
            />

            <g transform="rotate(-9 150 165)">

                ${extra}

                ${top}

                <rect
                    x="${x}"
                    y="${y}"
                    width="${w}"
                    height="${h}"
                    rx="${jar ? 13 : 15}"
                    fill="url(#body)"
                />

                <rect
                    x="${x + 5}"
                    y="${y + h * .32}"
                    width="${w - 10}"
                    height="${h * .48}"
                    rx="2"
                    fill="${p.theme}"
                />

                <text
                    x="150"
                    y="${y + h * .49}"
                    text-anchor="middle"
                    fill="white"
                    font-family="Arial"
                    font-size="${jar ? 20 : 12}"
                    font-weight="bold">

                    KOREMEN

                </text>

                <text
                    x="150"
                    y="${y + h * .63}"
                    text-anchor="middle"
                    fill="#e0caff"
                    font-family="Arial"
                    font-size="${jar ? 9 : 7}">

                    ${p.word}

                </text>

                <text
                    x="150"
                    y="${y + h * .74}"
                    text-anchor="middle"
                    fill="white"
                    font-family="Arial"
                    font-size="7">

                    ${p.size}

                </text>

            </g>

        </svg>

    `;


    return 'data:image/svg+xml,' +

        encodeURIComponent(svg);

}

function fallback(id, p) {

    $(id).innerHTML = `

        <img
            src="${image(p)}"
            alt="Envase conceptual ${p.name}"
        >

    `;

}


let hero3D = null;

let detail3D = null;


/* =========================================
   PORTADA DINÁMICA
========================================= */

function updateHero() {

    const p = products[featured[active]];

    document.documentElement.style.setProperty(

        '--theme',

        p.theme

    );

    $('heroWord').textContent = p.word;

    $('heroName').textContent = p.name + '.';

    $('heroDesc').textContent = p.desc;

    $('heroPrice').textContent = money(p.price);

    kmStockRibbonIn($('heroArt'), p);

    $('heroSize').textContent = p.size;

    $('heroCat').textContent = categories[p.cat];

    $('slide').textContent =

        String(active + 1).padStart(2, '0') +

        ' / ' +

        String(featured.length).padStart(2, '0');


    $('dots').innerHTML = featured.map(

        (id, i) => `

            <button
                class="${i === active ? 'active' : ''}"
                style="--dot:${products[id].theme}"
                data-slide="${i}"
                aria-label="${products[id].name}"
                aria-pressed="${i === active}">

            </button>

        `

    ).join('');


    fallback('heroFallback', p);

    hero3D?.set(p);

}


/* TRANSICIONES ENTRE PRODUCTOS */

async function go(index, direction = 1) {

    if (transitioning) return;

    const n = (

        index + featured.length

    ) % featured.length;

    if (n === active) return;

    transitioning = true;

    const layers = [

        document.querySelector('.hero-copy'),

        $('heroArt'),

        $('heroWord'),

        document.querySelector('.hero-side')

    ];

    try {

        if (

            heroMotion &&

            typeof layers[0].animate === 'function'

        ) {

            await Promise.all(

                layers.map(el => el.animate(

                    [

                        {
                            opacity: 1,
                            translate: '0px'
                        },

                        {
                            opacity: 0,
                            translate: `${-direction * 70}px`
                        }

                    ],

                    {

                        duration: 180,

                        fill: 'none'

                    }

                ).finished)

            );

        }


        active = n;

        updateHero();


        if (

            heroMotion &&

            typeof layers[0].animate === 'function'

        ) {

            await Promise.all(

                layers.map(el => el.animate(

                    [

                        {
                            opacity: 0,
                            translate: `${direction * 70}px`
                        },

                        {
                            opacity: 1,
                            translate: '0px'
                        }

                    ],

                    {

                        duration: 500,

                        easing: 'cubic-bezier(.2,.8,.2,1)'

                    }

                ).finished)

            );

        }

    } finally {

        transitioning = false;

    }

}


/* DESTACADOS, MÁS VENDIDOS Y PROMOCIONES */

$('featureTabs').addEventListener('click', e => {

    const b = e.target.closest('[data-feature]');

    if (!b || transitioning) return;

    featured = selections[+b.dataset.feature];

    active = 0;

    document.querySelectorAll('[data-feature]')

        .forEach(x => {

            x.classList.toggle('active', x === b);

        });

    updateHero();

});

$('prev').onclick = () => go(active - 1, -1);

$('next').onclick = () => go(active + 1);


/* NAVEGACIÓN POR ARRASTRE */

let start = null;

$('home').addEventListener('pointerdown', e => {

    if (e.target.closest('button,a')) return;

    start = {

        x: e.clientX,

        y: e.clientY,

        id: e.pointerId

    };

    $('home').setPointerCapture(e.pointerId);

});


$('home').addEventListener('pointerup', e => {

    if (!start) return;

    const dx = e.clientX - start.x;

    const dy = e.clientY - start.y;

    start = null;

    if (

        Math.abs(dx) > 45 &&

        Math.abs(dx) > Math.abs(dy) * 1.2

    ) {

        const direction = dx < 0 ? 1 : -1;

        go(active + direction, direction);

    }

});

$('home').addEventListener('pointercancel', () => {

    start = null;

});


/* =========================================
   PARTÍCULAS ANIMADAS
========================================= */

function createParticles() {

    const container = $('particles');

    container.innerHTML = '';

    const amount = innerWidth < 650 ? 35 : 56;

    for (let i = 0; i < amount; i++) {

        const particle = document.createElement('i');

        const angle = i * 2.399963;

        const distance = 95 + (i % 7) * 25;

        const dx = Math.cos(angle) * distance;

        const dy = Math.sin(angle) * distance;

        const size = 2 + (i % 5) * .85;

        const duration = 3.8 + (i % 7) * .55;

        const delay = -(i % 13) * .43;

        particle.style.left =

            `${(i * 29 + 7) % 100}%`;

        particle.style.top =

            `${(i * 19 + 11) % 100}%`;

        particle.style.setProperty(
            '--s',
            `${size}px`
        );

        particle.style.setProperty(
            '--t',
            `${duration}s`
        );

        particle.style.setProperty(
            '--d',
            `${delay}s`
        );

        particle.style.setProperty(
            '--dx',
            `${dx}px`
        );

        particle.style.setProperty(
            '--dy',
            `${dy}px`
        );

        particle.style.setProperty(
            '--dx2',
            `${dx * .25}px`
        );

        particle.style.setProperty(
            '--dy2',
            `${dy * -1}px`
        );

        particle.style.setProperty(
            '--dx3',
            `${dx * -1}px`
        );

        particle.style.setProperty(
            '--dy3',
            `${dy * .4}px`
        );

        container.appendChild(particle);

    }

}

createParticles();


/* =========================================
   CATEGORÍAS DINÁMICAS
========================================= */


/* =========================================
   KOREMEN CATEGORY STOCK V7.4.3
========================================= */

function kmRefreshCategoryStock() {

    document.querySelectorAll(
        '#categoryGrid .category-card'
    ).forEach(card => {

        const categoryId = Number(
            card.dataset.category
        );

        const categoryProducts = products.filter(
            p => p && p.cat === categoryId
        );

        const soldOut =

            categoryProducts.length > 0 &&

            categoryProducts.every(
                p => p.stock === 0
            );

        const existing = card.querySelector(
            ':scope > .km-stock-layer'
        );

        if (soldOut && !existing) {

            kmStockRibbonIn(
                card,
                { stock: 0 }
            );

        } else if (!soldOut && existing) {

            existing.remove();

        }

        card.classList.toggle(
            'km-category-sold-out',
            soldOut
        );

    });

}

function renderCategories() {

    $('categoryGrid').innerHTML = categories.map(

        (c, i) => {

            const p = products.find(

                p => p?.cat === i

            );

            return `

                <button
                    class="category-card"
                    style="--card:${p.theme}"
                    data-category="${i}">

                    <small>

                        0${i + 1} / COLLECTION

                    </small>

                    <img
                        src="${image(p)}"
                        alt=""
                    >

                    <strong>

                        ${c} ↗

                    </strong>

                </button>

            `;

        }

    ).join('');

}


/* =========================================
   CATÁLOGO
========================================= */

const norm = s => s

    .toLowerCase()

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '');


function renderCatalog() {

    $('filters').innerHTML = [

        'Todos',

        ...categories

    ].map((c, i) => `

        <button
            class="${i - 1 === filter ? 'active' : ''}"
            data-filter="${i - 1}"
            aria-pressed="${i - 1 === filter}">

            ${c}

        </button>

    `).join('');


    let list = products.filter(p =>

        (filter === -1 || p.cat === filter)

        &&

        (!favOnly || favs.has(p.id))

        &&

        norm(

            p.name + ' ' +

            p.es + ' ' +

            categories[p.cat]

        ).includes(

            norm($('search').value.trim())

        )

    );


    const sort = $('sort').value;

    if (sort === 'low') {

        list.sort((a, b) => a.price - b.price);

    }

    if (sort === 'high') {

        list.sort((a, b) => b.price - a.price);

    }

    if (sort === 'name') {

        list.sort((a, b) =>

            a.name.localeCompare(b.name)

        );

    }


    $('results').textContent =

        `${list.length} productos` +

        `${favOnly ? ' · Mis favoritos' : ''}`;


    $('catalog').innerHTML = list.map(p => `

        <article
            class="card"
            style="--card:${p.theme}">

            <div
                class="card-art"
                data-explore="${p.id}"
                role="button"
                tabindex="0"
                aria-label="Explorar ${p.name}">

                ${kmStockRibbon(p)}
<span class="word">

                    ${p.word}

                </span>

                <span class="index">

                    ${String(p.id + 1).padStart(2, '0')}
                    / KM

                </span>

                <img
                    loading="lazy"
                    src="${image(p)}"
                    alt="${p.name}"
                >

            </div>

            <button
                class="heart ${favs.has(p.id) ? 'active' : ''}"
                data-fav="${p.id}"
                aria-label="Favorito ${p.name}"
                aria-pressed="${favs.has(p.id)}">

                ${favs.has(p.id) ? '♥' : '♡'}

            </button>

            <div class="card-copy">

                <small>

                    ${categories[p.cat]} / ${p.size}

                </small>

                <h3>${p.name}</h3>

                <p>${p.desc}</p>

                <div class="card-bottom">

                    <strong>

                        ${money(p.price)}

                    </strong>

                    <button data-explore="${p.id}">

                        Explorar ↗

                    </button>

                    <button
                        class="add"
                        data-add="${p.id}"
                        aria-label="Añadir ${p.name}">

                        +

                    </button>

                </div>

            </div>

        </article>

    `).join('') ||

    '<p>No hay productos con esos filtros.</p>';


    $('favCount').textContent = favs.size;

    $('favOpen').setAttribute(

        'aria-pressed',

        favOnly

    );

}


/* =========================================
   FAVORITOS
========================================= */

function toggleFav(id) {

    if (favs.has(id)) {

        favs.delete(id);

    } else {

        favs.add(id);

    }

    save('km-favs', [...favs]);
    queueSelectionSync();

    renderCatalog();

    updateDetailFav();

    notify(

        favs.has(id)

            ? 'Guardado en favoritos'

            : 'Eliminado de favoritos'

    );

}

function updateDetailFav() {

    $('detailFav').textContent =

        favs.has(selected) ? '♥' : '♡';

    $('detailFav').classList.toggle(

        'active',

        favs.has(selected)

    );

    $('detailFav').setAttribute(

        'aria-pressed',

        favs.has(selected)

    );

}

$('search').oninput = renderCatalog;

$('sort').onchange = renderCatalog;

$('favOpen').onclick = () => {

    favOnly = !favOnly;

    filter = -1;

    $('search').value = '';

    renderCatalog();

    $('shop').scrollIntoView();

};


/* =========================================
   DETALLES DEL PRODUCTO
========================================= */

function openProduct(id) {

    if (!products[id]) return;

    selected = id;

    quantity = 1;

    const p = products[id];

    $('detailArt').style.setProperty(

        '--detail',

        p.theme

    );

    $('detailWord').textContent = p.word;

    kmStockRibbonIn($('detailArt'), p);

    $('detailCategory').textContent =

        categories[p.cat].toUpperCase();

    $('detailName').textContent = p.name + '.';

    $('detailDesc').textContent = p.desc;

    $('detailSize').textContent =

        p.es + ' / ' + p.size;

    $('detailPrice').textContent =

        money(p.price);

    $('detailUsage').textContent =

        p.desc +

        ' Presentación de referencia, pendiente de ficha comercial.';

    $('quantity').textContent = quantity;

    fallback('detailFallback', p);

    updateDetailFav();


    $('detailGallery').innerHTML = products

        .filter(x =>

            x.cat === p.cat &&

            x.id !== p.id

        )

        .slice(0, 4)

        .map(x => `

            <button
                data-explore="${x.id}"
                title="${x.name}">

                <img
                    src="${image(x)}"
                    alt="${x.name}"
                >

            </button>

        `).join('');


    if (!$('productModal').open) {

        $('productModal').showModal();

    }

    detail3D?.set(p);

    detail3D?.resize();

}

$('heroExplore').onclick = () => {

    openProduct(featured[active]);

};

$('closeProduct').onclick = () => {

    $('productModal').close();

};

$('minus').onclick = () => {

    quantity = Math.max(1, quantity - 1);

    $('quantity').textContent = quantity;

};

$('plus').onclick = () => {

    if (!kmCanAdd(selected, quantity + 1)) return;

    quantity = Math.min(99, quantity + 1);

    $('quantity').textContent = quantity;

};

$('detailFav').onclick = () => {

    toggleFav(selected);

};


/* =========================================
   CARRITO DE COMPRAS
========================================= */

function subtotal() {

    return products.reduce(

        (sum, p) => sum +

        Math.round(p.price * 100) *

        (bag[p.id] || 0),

        0

    ) / 100;

}

/* =========================================
   KOREMEN V7.1
   COTIZACIONES Y CUPONES
========================================= */

let kmQuote = null;

let kmCheckoutQuote = null;

let kmCouponCode = "";

let kmQuoteVersion = 0;


async function refreshCartQuote() {

    const version = ++kmQuoteVersion;

    kmQuote = null;

    $('checkout').disabled = true;

    $('kmFinalTotal').textContent = "—";

    $('kmDiscount').textContent = "—";

    $('kmShippingCost').textContent = "Por calcular";

    $('kmShippingProgress').value = 0;

    $('kmShippingMessage').textContent =

        "Calculando envío...";

    $('kmShippingMessage')
        .closest('.km-shipping')
        .classList.remove('is-free');

    $('kmStockStatus').textContent = "";


    const items = Object.entries(bag)

        .filter(([id, quantity]) => quantity > 0)

        .map(([id, quantity]) => ({

            product_id: String(id),

            quantity: Number(quantity)

        }));


    if (!items.length) {

        kmCouponCode = "";

        $('kmCouponInput').value = "";

        $('kmCouponStatus').textContent = "";

        $('kmCouponRemove').hidden = true;

        $('kmCouponApply').disabled = true;

        $('kmDiscount').textContent = money(0);

        $('kmFinalTotal').textContent = money(0);

        $('kmShippingMessage').textContent =

            "Añade productos a tu bolsa.";

        return;

    }


    if ($('cart').hidden) {

        return;

    }


    $('kmCouponApply').disabled = true;

    $('kmCouponStatus').textContent = "";

    $('kmCouponRemove').hidden = !kmCouponCode;


    try {

        const response = await fetch(

            '/api/checkout/quote',

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    cart: items,

                    coupon: kmCouponCode

                })

            }

        );


        const result = await response.json();


        if (version !== kmQuoteVersion) {

            return;

        }


        if (!response.ok || !result.success) {

            throw new Error(

                result.error ||

                "No se pudo calcular el carrito"

            );

        }


        kmQuote = result;


        /* SUBTOTAL REAL */

        $('total').textContent =

            money(result.subtotal);


        /* DESCUENTO */

        $('kmDiscount').textContent =

            result.discount > 0

                ? "-" + money(result.discount)

                : money(0);


        /* CUPON */

        $('kmCouponStatus').textContent =

            result.coupon?.message || "";


        if (result.coupon?.applied) {

            kmCouponCode = result.coupon.code;

            $('kmCouponInput').value = kmCouponCode;

            $('kmCouponStatus').style.color = "#55dda0";

            $('kmCouponRemove').hidden = false;

        } else {

            kmCouponCode = "";

            $('kmCouponStatus').style.color = "#f18b8b";

            $('kmCouponRemove').hidden = true;

        }


        /* ENVIO */

        const minimum = Number(

            result.free_shipping_minimum

        );

        $('kmShippingHint').textContent =

            "Envío gratuito desde " + money(minimum);

        $('kmShippingProgress').value =

            minimum > 0

                ? Math.min(

                    1,

                    result.amount_before_shipping / minimum

                )

                : 0;


        const shippingBox =

            $('kmShippingMessage').closest('.km-shipping');


        shippingBox.hidden =

            result.free_shipping_enabled === false;


        if (result.free_shipping) {

            shippingBox.classList.add('is-free');

            $('kmShippingMessage').textContent =

                "¡Conseguiste envío gratis!";

            $('kmShippingCost').textContent = "GRATIS";

            $('kmFinalLabel').textContent = "Total";

            $('kmFinalTotal').textContent =

                money(result.total);

        } else {

            shippingBox.classList.remove('is-free');

            $('kmShippingMessage').textContent =

                "Te faltan " +

                money(result.free_shipping_remaining) +

                " para obtener envío gratis.";

            $('kmShippingCost').textContent =

                "Por cotizar";

            $('kmFinalLabel').textContent =

                "Total sin envío";

            $('kmFinalTotal').textContent =

                money(result.amount_before_shipping);

        }


        /* INVENTARIO Y DEMOSTRACION */

        $('kmStockStatus').textContent =

            result.stock_available

                ? "Compra de demostración. Pago no habilitado."

                : "Algunos productos ya no tienen stock suficiente. Actualiza tu bolsa.";


        $('checkout').disabled = !result.stock_available;


    } catch (error) {

        if (version !== kmQuoteVersion) return;

        kmQuote = null;

        $('kmFinalTotal').textContent = "—";

        $('kmShippingMessage').textContent =

            "No se pudo calcular el envío.";

        $('kmCouponStatus').textContent =

            "Error de conexión. Intenta nuevamente.";

        $('checkout').disabled = true;

        console.error("KOREMEN QUOTE:", error);


    } finally {

        if (version === kmQuoteVersion) {

            $('kmCouponApply').disabled = false;

        }

    }

}


/* APLICAR CUPON */

$('kmCouponApply').onclick = () => {

    kmCouponCode = $('kmCouponInput')

        .value

        .trim()

        .toUpperCase();


    refreshCartQuote();

};


/* APLICAR MEDIANTE ENTER */

$('kmCouponInput').addEventListener(

    'keydown',

    event => {

        if (event.key === 'Enter') {

            event.preventDefault();

            $('kmCouponApply').click();

        }

    }

);


/* ELIMINAR CUPON */

$('kmCouponRemove').onclick = () => {

    kmCouponCode = "";

    $('kmCouponInput').value = "";

    refreshCartQuote();

};


/* TEXTO DEL TOTAL */

function kmOrderTotal(quote) {

    if (quote.free_shipping) {

        return money(quote.total) + " · Envío gratis";

    }

    return money(quote.amount_before_shipping) +

        " + envío por confirmar";

}

function renderCart() {

    save('km-bag', bag);

    $('count').textContent = Object.values(bag)

        .reduce((a, b) => a + b, 0);

    $('total').textContent = money(subtotal());

    refreshCartQuote();

    $('cartItems').innerHTML = products

        .filter(p => bag[p.id])

        .map(p => `

            <div class="cart-line">

                <img
                    src="${image(p)}"
                    style="--card:${p.theme}"
                    alt="${p.name}"
                >

                <div>

                    <strong>${p.name}</strong>

                    <p>

                        ${p.size} ·

                        ${money(p.price * bag[p.id])}

                    </p>

                    <div class="qty">

                        <button
                            data-change="${p.id}"
                            data-delta="-1"
                            aria-label="Restar">

                            −

                        </button>

                        ${bag[p.id]}

                        <button
                            data-change="${p.id}"
                            data-delta="1"
                            aria-label="Sumar">

                            +

                        </button>

                        <button data-remove="${p.id}">

                            Eliminar

                        </button>

                    </div>

                </div>

            </div>

        `).join('') ||

        '<p>Tu bolsa está vacía.</p>';

}



/* =========================================
   KOREMEN STOCK PROTECTION V7.4.2
========================================= */

function kmStockWarning(message) {

    const modal = $('productModal');

    if (modal?.open) {

        modal.querySelector(
            '.km-stock-alert'
        )?.remove();

        const alert = document.createElement('p');

        alert.className = 'km-stock-alert';

        alert.setAttribute('role', 'alert');

        alert.textContent = message;

        $('detailAdd').insertAdjacentElement(
            'afterend',
            alert
        );

        setTimeout(() => {
            alert.remove();
        }, 3500);

    } else {

        notify(message);

        $('toast').classList.add(
            'km-stock-warning'
        );

    }

}


function kmCanAdd(id, amount = 1) {

    const p = products[id];

    if (!p) return false;

    if (
        !Number.isInteger(p.stock) ||
        p.stock < 0
    ) {

        kmStockWarning(
            'Verificando disponibilidad. Intenta nuevamente.'
        );

        return false;

    }

    if (p.stock === 0) {

        kmStockWarning(
            'Sin stock por el momento. Proximamente disponible.'
        );

        return false;

    }

    const requested =
        Number(bag[id] || 0) + Number(amount);

    if (requested > p.stock) {

        kmStockWarning(
            'Stock limitado. Solo quedan ' +
            p.stock +
            ' unidades disponibles.'
        );

        return false;

    }

    if (requested > 99) {

        kmStockWarning(
            'Cantidad maxima permitida: 99 unidades.'
        );

        return false;

    }

    return true;

}

function add(id, n = 1) {

    if (!kmCanAdd(id, n)) return false;

    if (!products[id]) return;

    bag[id] = Math.min(

        99,

        (bag[id] || 0) + n

    );

    renderCart();
    queueSelectionSync();

    notify('Añadido a tu bolsa');

    return true;

}


function cart(open) {

    $('cart').hidden = !open;

    $('overlay').hidden = !open;

    document.body.style.overflow =

        open ? 'hidden' : '';

    if (open) {

    $('cartClose').focus();

    refreshCartQuote();

}

}

$('cartOpen').onclick = () => cart(true);

$('cartClose').onclick = () => cart(false);

$('overlay').onclick = () => cart(false);

$('heroAdd').onclick = () => {

    add(featured[active]);

};

$('detailAdd').onclick = () => {

    if (!add(selected, quantity)) return;

    $('productModal').close();

    cart(true);

};

/* =========================================
   CHECKOUT
========================================= */

function step(n) {

    [

        'shippingForm',

        'bankForm',

        'proofForm',

        'confirmation'

    ].forEach((id, i) => {

        $(id).hidden = i !== n - 1;

    });


    $('stepbar').innerHTML = [

        'Envío',

        'Banco',

        'Comprobante',

        'Resumen'

    ].map((s, i) => `

        <span class="${i < n ? 'active' : ''}">

            ${i + 1}. ${s}

        </span>

    `).join('');

}


function clearProof() {

    if (proofURL) {

        URL.revokeObjectURL(proofURL);

    }

    proofURL = null;

    proofFile = null;

    $('proofPreview').hidden = true;

    $('proofPreview').removeAttribute('src');

    $('proof').value = '';

}


$('checkout').onclick = () => {

    if (!kmQuote || !subtotal()) return;

    if (kmQuote.stock_available !== true) {

        kmStockWarning(
            'No hay stock suficiente para continuar.'
        );

        return;

    }

    const unavailable = Object.keys(bag).some(id => {

        const p = products[id];

        return (
            !p ||
            !Number.isInteger(p.stock) ||
            Number(bag[id]) > p.stock
        );

    });

    if (unavailable) {

        kmStockWarning(
            'Algunos productos de tu bolsa ya no estan disponibles.'
        );

        refreshCartQuote();

        return;

    }

    kmCheckoutQuote = kmQuote;

    cart(false);

    order = null;

    clearProof();

    $('shippingForm').reset();

    $('bankForm').reset();

    $('bankInfo').textContent =

        'Cuenta beneficiaria: pendiente de configurar.';

    $('payTotal').textContent =

    'Total de referencia: ' +

    kmOrderTotal(kmCheckoutQuote);

    step(1);

    $('checkoutModal').showModal();

};


$('checkoutClose').onclick = () => {

    $('checkoutModal').close();

};


$('checkoutModal').addEventListener('close', () => {

    clearProof();

    order = null;

    $('shippingForm').reset();

    $('bankForm').reset();

    $('orderSummary').textContent = '';

});


/* DATOS DE ENVÍO */

/* KOREMEN SHIPPING EXPERIENCE V7.7 */

let kmDeliveryVersion = 0;


function kmResetDelivery() {

    kmDeliveryVersion++;

    $('kmDeliveryQuote').hidden = true;

    $('kmDeliveryStatus').textContent = "";

    $('kmDeliveryCalculate').disabled = false;

    $('kmDeliveryCalculate').textContent =
        "Calcular envio y total";

    $('stepbar').innerHTML =

        '<span class="active">1. Datos</span>' +

        '<span>2. Cotizacion</span>' +

        '<span>3. Pago</span>';

}


async function kmCalculateDelivery() {

    if (!kmCheckoutQuote) return;

    const form = $('shippingForm');

    const province = form.elements.province.value.trim();

    const city = form.elements.city.value.trim();


    if (!province || !city) {

        $('kmDeliveryQuote').hidden = false;

        $('kmDeliveryStatus').textContent =

            "Selecciona la provincia y ciudad de destino.";

        return;

    }


    kmResetDelivery();

    const version = kmDeliveryVersion;

    const button = $('kmDeliveryCalculate');

    button.disabled = true;

    button.textContent = "Calculando...";


    try {

        const response = await fetch(

            "/api/checkout/quote",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    cart: kmCheckoutQuote.items.map(

                        item => ({

                            product_id:
                                String(item.product_id),

                            quantity:
                                Number(item.quantity)

                        })

                    ),

                    coupon:
                        kmCheckoutQuote.coupon?.code || null,

                    destination: {

                        province,

                        city

                    }

                })

            }

        );


        const quote = await response.json();


        if (version !== kmDeliveryVersion) return;


        if (!response.ok || !quote.success) {

            throw Error(

                quote.error ||

                "No se pudo calcular el envio."

            );

        }


        $('kmDeliverySubtotal').textContent =
            money(quote.subtotal);

        $('kmDeliveryDiscount').textContent =
            money(quote.discount);

        $('kmDeliveryCost').textContent =

            quote.free_shipping

                ? "GRATIS"

                : quote.shipping_cost === null

                    ? "Por cotizar"

                    : money(quote.shipping_cost);


        $('kmDeliveryTotal').textContent =

            quote.total === null

                ? "Por confirmar"

                : money(quote.total);


        $('kmDeliveryQuote').hidden = false;


        if (!quote.stock_available) {

            $('kmDeliveryStatus').textContent =

                "No hay stock suficiente para continuar.";

        } else if (quote.total === null) {

            $('kmDeliveryStatus').textContent =

                "Todavia no hay una tarifa configurada para este destino.";

        } else {

            let message =

                "Cotizacion disponible. Los pagos se habilitaran proximamente.";

            if (quote.estimated_days) {

                message +=

                    " Entrega estimada: " +

                    quote.estimated_days.min +

                    " a " +

                    quote.estimated_days.max +

                    " dias.";

            }

            if (quote.coupon?.message) {

                message += " " + quote.coupon.message;

            }

            $('kmDeliveryStatus').textContent = message;

        }


        $('stepbar').innerHTML =

            '<span class="active">1. Datos</span>' +

            '<span class="active">2. Cotizacion</span>' +

            '<span>3. Pago</span>';


    } catch (error) {

        if (version !== kmDeliveryVersion) return;

        $('kmDeliveryQuote').hidden = false;

        $('kmDeliveryStatus').textContent =

            error.message ||

            "No se pudo obtener la cotizacion.";

    } finally {

        if (version === kmDeliveryVersion) {

            button.disabled = false;

            button.textContent =
                "Volver a calcular";

        }

    }

}


$('shippingForm').onsubmit = event => {

    event.preventDefault();

    kmCalculateDelivery();

};


$('kmDeliveryCalculate').onclick =
    kmCalculateDelivery;


$('shippingForm').addEventListener(

    "input",

    event => {

        if (

            event.target.name === "province" ||

            event.target.name === "city"

        ) {

            kmResetDelivery();

        }

    }

);


$('checkout').addEventListener(

    "click",

    async () => {

        if (!$('checkoutModal').open) return;

        kmResetDelivery();

        try {

            const response = await fetch(

                "/api/orders/config",

                { cache: "no-store" }

            );

            const config = await response.json();

            if (

                response.ok &&

                config.success &&

                $('checkoutModal').open

            ) {

                $('shippingForm').elements.origin.value =

                    config.dispatch_city ||

                    "Por confirmar";

            }

        } catch {

            $('shippingForm').elements.origin.value =

                "Por confirmar";

        }

    }

);


$('checkoutModal').addEventListener(

    "close",

    kmResetDelivery

);

/* BANCO */

$('bankForm').onsubmit = e => {

    e.preventDefault();

    if (!order) return;

    order.bank = new FormData(e.target)

        .get('bank');

    step(3);

};


/* COMPROBANTE */

$('proof').onchange = () => {

    const file = $('proof').files[0];

    if (proofURL) {

        URL.revokeObjectURL(proofURL);

    }

    proofURL = null;

    proofFile = null;

    $('proofPreview').hidden = true;

    if (!file) return;


    const validTypes = [

        'image/jpeg',

        'image/png',

        'image/webp'

    ];

    if (

        !validTypes.includes(file.type) ||

        file.size > 5 * 1024 * 1024

    ) {

        $('proof').value = '';

        notify('Usa JPG, PNG o WebP de hasta 5 MB');

        return;

    }

    proofFile = file;

    proofURL = URL.createObjectURL(file);

    $('proofPreview').src = proofURL;

    $('proofPreview').hidden = false;

};


$('proofForm').onsubmit = e => {

    e.preventDefault();

    if (!order || !proofFile) return;

    order.code =

        'KM-DEMO-' +

        Date.now().toString(36).toUpperCase();

    $('orderSummary').textContent =

        order.code + ' · ' +

        kmOrderTotal(order.quote) + ' · ' +

        order.shipping.city + ' · ' +

        order.bank + ' · Pago no verificado.';

    step(4);

};


/* =========================================
   RESUMEN DEL PEDIDO
========================================= */

function summaryFile() {

    const s = order.shipping;

    const text = [

        'KOREMEN — PEDIDO DE PRUEBA',

        order.code,

        'NO PAGADO / SIN VERIFICAR',

        ...order.items.map(i =>

            `${i.qty} × ${i.name} — ${money(i.qty * i.price)}`

        ),

        'Subtotal: ' + money(order.subtotal),

'Descuento: ' + money(order.discount),

'Cupón: ' + (order.coupon || 'Ninguno'),

'Envío: ' + (

    order.shippingCost === 0

        ? 'GRATIS'

        : 'Por cotizar'

),

'Total: ' + kmOrderTotal(order.quote),

        'Banco de origen: ' + order.bank,

        'Nombre: ' + s.name,

        'Identificación: ' + s.id,

        'Teléfono: ' + s.phone,

        'Correo: ' + s.email,

        'Origen: ' + s.origin,

        'Destino: ' +

            s.province + ', ' +

            s.city + ', ' +

            s.sector,

        'Domicilio: ' + s.address,

        'Referencia: ' + s.reference

    ].join('\n');


    return new File(

        [text],

        order.code + '.txt',

        {

            type: 'text/plain'

        }

    );

}


/* DESCARGAR RESUMEN */

$('downloadOrder').onclick = () => {

    if (!order) return;

    const url = URL.createObjectURL(

        summaryFile()

    );

    const a = document.createElement('a');

    a.href = url;

    a.download = order.code + '.txt';

    a.click();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

};


/* COMPARTIR COMPROBANTE */

$('shareOrder').onclick = async () => {

    if (!order || !proofFile) return;

    const files = [

        summaryFile(),

        proofFile

    ];

    if (navigator.canShare?.({ files })) {

        try {

            await navigator.share({

                files,

                title: 'KOREMEN — Pedido demo'

            });

        } catch (e) {

            if (e.name !== 'AbortError') {

                notify(

                    'No se pudo compartir. Descarga el resumen.'

                );

            }

        }

    } else {

        notify(

            'Tu navegador no comparte archivos: descarga el resumen y adjunta la imagen manualmente'

        );

    }

};


/* DESCARGAR CAPTURA */

$('downloadProof').onclick = () => {

    if (!proofFile) return;

    const a = document.createElement('a');

    a.href = URL.createObjectURL(proofFile);

    a.download = proofFile.name;

    a.click();

    setTimeout(() => {

        URL.revokeObjectURL(a.href);

    }, 1000);

};


/* CANALES COMERCIALES */

document.querySelectorAll('[data-channel]')

    .forEach(b => {

        b.onclick = () => {

            notify(

                b.dataset.channel +

                ': cuenta comercial pendiente. Usa Compartir comprobante o descarga los archivos.'

            );

        };

    });


$('finish').onclick = () => {

    $('checkoutModal').close();

    bag = {};

    renderCart();

    queueSelectionSync();

};


/* =========================================
   EVENTOS DINÁMICOS
========================================= */

document.addEventListener('click', e => {

    const b = e.target.closest(

        '[data-slide],' +

        '[data-category],' +

        '[data-filter],' +

        '[data-explore],' +

        '[data-fav],' +

        '[data-add],' +

        '[data-change],' +

        '[data-remove],' +

        '[data-step]'

    );

    if (!b) return;

    const d = b.dataset;


    if ('slide' in d) {

        go(

            +d.slide,

            +d.slide >= active ? 1 : -1

        );

    } else if ('category' in d) {

        filter = +d.category;

        favOnly = false;

        $('search').value = '';

        renderCatalog();

        $('shop').scrollIntoView();

    } else if ('filter' in d) {

        filter = +d.filter;

        renderCatalog();

    } else if ('explore' in d) {

        openProduct(+d.explore);

    } else if ('fav' in d) {

        toggleFav(+d.fav);

    } else if ('add' in d) {

        add(+d.add);

    } else if ('change' in d) {

        const id = +d.change;

        if (
            Number(d.delta) > 0 &&
            !kmCanAdd(id, Number(d.delta))
        ) return;

        bag[id] = Math.min(

            99,

            (bag[id] || 0) + +d.delta

        );

        if (bag[id] <= 0) {

            delete bag[id];

        }

        renderCart();
        queueSelectionSync();

    } else if ('remove' in d) {

        delete bag[+d.remove];

        renderCart();
        queueSelectionSync();

    } else if ('step' in d) {

        step(+d.step);

    }

});


/* CONTROLES DE TECLADO */

document.addEventListener('keydown', e => {

    if (

        e.key === 'Escape' &&

        !$('cart').hidden

    ) {

        cart(false);

    }

    if (

        ['Enter', ' '].includes(e.key) &&

        e.target.matches('[role="button"][data-explore]')

    ) {

        e.preventDefault();

        openProduct(+e.target.dataset.explore);

    }

    if (

        e.target.closest('input,select,textarea,button,dialog')

        ||

        $('productModal').open

        ||

        $('checkoutModal').open

        ||

        !$('cart').hidden

    ) return;

    if (e.key === 'ArrowRight') {

        go(active + 1);

    }

    if (e.key === 'ArrowLeft') {

        go(active - 1, -1);

    }

});


/* BARRA DE PROGRESO */

function progress() {

    const max =

        document.documentElement.scrollHeight -

        innerHeight;

    $('progress').style.width =

        (

            max > 0

                ? Math.min(

                    100,

                    Math.max(0, scrollY / max * 100)

                )

                : 0

        ) + '%';

}

window.addEventListener(

    'scroll',

    progress,

    { passive: true }

);


/* INICIALIZACIÓN DEL CATÁLOGO */

updateHero();

renderCategories();

renderCatalog();

renderCart();

progress();


/* SCROLL REVEAL */

if (

    !reduced &&

    'IntersectionObserver' in window

) {

    document.documentElement.classList.add(

        'reveal-ready'

    );

    const obs = new IntersectionObserver(

        entries => entries.forEach(e => {

            if (e.isIntersecting) {

                e.target.classList.add('visible');

                obs.unobserve(e.target);

            }

        }),

        {

            threshold: .08

        }

    );

    document.querySelectorAll(

        '.section-heading,.ritual-grid article,.category-card'

    ).forEach(el => {

        el.classList.add('reveal');

        obs.observe(el);

    });

}


/* =========================================
   MOTOR TRIDIMENSIONAL THREE.JS
========================================= */

(async () => {

    try {

        const T = await import(

            'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'

        );


        class Studio {

            constructor(canvas, detail = false) {

                this.canvas = canvas;

                this.detail = detail;

                this.scene = new T.Scene();


                /* CÁMARA */

                this.camera = new T.PerspectiveCamera(

                    detail ? 30 : 32,

                    1,

                    .1,

                    100

                );

                this.camera.position.set(

                    0,

                    .12,

                    detail ? 7.9 : 8.6

                );

                this.camera.lookAt(0, 0, 0);


                /* RENDERIZADOR */

                this.renderer = new T.WebGLRenderer({

                    canvas,

                    alpha: true,

                    antialias: true

                });

                this.renderer.setPixelRatio(

                    Math.min(devicePixelRatio, 1.6)

                );

                this.renderer.outputColorSpace =

                    T.SRGBColorSpace;

                this.renderer.toneMapping =

                    T.ACESFilmicToneMapping;

                this.renderer.toneMappingExposure = 1.28;


                /* ILUMINACIÓN */

                this.scene.add(

                    new T.AmbientLight(

                        0xffffff,

                        1.2

                    )

                );

                this.scene.add(

                    new T.HemisphereLight(

                        0xffffff,

                        0x241b35,

                        2.15

                    )

                );

                for (

                    const [color, intensity, x, y, z]

                    of [

                        [0xffffff, 3.8, -3.6, 4.6, 5.2],

                        [0xb184ff, 4.6, 4.8, 2.7, -3.4],

                        [0xffffff, 1.6, 2.8, -2.2, 4.2]

                    ]

                ) {

                    const light = new T.DirectionalLight(

                        color,

                        intensity

                    );

                    light.position.set(x, y, z);

                    this.scene.add(light);

                }


                /* ESTADOS 3D */

                this.yaw = detail ? -.18 : -.34;

                this.pitch = detail ? .18 : .1;

                this.roll = detail ? -.04 : -.02;

                this.targetYaw = this.yaw;

                this.targetPitch = this.pitch;

                this.targetRoll = this.roll;

                this.zoom = 1;

                this.baseScale = detail ? 1.06 : .96;

                this.drag = null;

                this.inView = true;

                this.model = null;

                this.modelRadius = 0;

                this.resize();


                /* ADAPTACIÓN DE PANTALLA */

                if ('ResizeObserver' in window) {

                    this.resizeObserver = new ResizeObserver(

                        () => this.resize()

                    );

                    this.resizeObserver.observe(

                        canvas.parentElement

                    );

                }

                if ('IntersectionObserver' in window) {

                    this.viewObserver = new IntersectionObserver(

                        entries => {

                            this.inView = entries[0].isIntersecting;

                        }

                    );

                    this.viewObserver.observe(

                        canvas.parentElement

                    );

                }


                /* CONTROLES INTERACTIVOS */

                if (detail) {

                    this.bindDetailControls();

                }

            }


            /* ROTACIÓN Y ZOOM */

            bindDetailControls() {

                const canvas = this.canvas;


                canvas.addEventListener(

                    'pointerenter',

                    e => {

                        if (e.pointerType === 'mouse') {

                            this.zoom = Math.max(

                                this.zoom,

                                1.08

                            );

                        }

                    }

                );


                canvas.addEventListener(

                    'pointerleave',

                    () => {

                        if (!this.drag) {

                            this.zoom = 1;

                        }

                    }

                );


                canvas.addEventListener(

                    'pointerdown',

                    e => {

                        this.drag = {

                            x: e.clientX,

                            y: e.clientY,

                            yaw: this.targetYaw,

                            pitch: this.targetPitch

                        };

                        canvas.setPointerCapture(

                            e.pointerId

                        );

                        this.zoom = Math.max(

                            this.zoom,

                            1.12

                        );

                    }

                );


                canvas.addEventListener(

                    'pointermove',

                    e => {

                        if (!this.drag) return;

                        const dx =

                            (e.clientX - this.drag.x) / 170;

                        const dy =

                            (e.clientY - this.drag.y) / 170;

                        this.targetYaw =

                            this.drag.yaw + dx;

                        this.targetPitch =

                            this.drag.pitch + dy * 1.5;

                    }

                );


                for (

                    const type of [

                        'pointerup',

                        'pointercancel',

                        'lostpointercapture'

                    ]

                ) {

                    canvas.addEventListener(type, () => {

                        this.drag = null;

                    });

                }


                /* ZOOM CON RUEDA */

                canvas.addEventListener(

                    'wheel',

                    e => {

                        e.preventDefault();

                        this.zoom = T.MathUtils.clamp(

                            this.zoom - e.deltaY * .001,

                            .82,

                            1.58

                        );

                    },

                    {

                        passive: false

                    }

                );

            }


            /* AJUSTAR ESCENARIO */

            resize() {

                const w = this.canvas.clientWidth;

                const h = this.canvas.clientHeight;

                if (!w || !h) return;

                this.camera.aspect = w / h;

                this.camera.position.z = this.detail

                    ? Math.max(

                        7.2,

                        6.9 / this.camera.aspect * .94

                    )

                    : Math.max(

                        8,

                        7.2 / this.camera.aspect * .92

                    );

                this.camera.position.y = 0;

                this.camera.lookAt(0, 0, 0);

                this.camera.updateProjectionMatrix();

                this.renderer.setSize(w, h, false);

                this.fitModel();

            }


            /* MANTENER PRODUCTO COMPLETO */

            fitModel() {

                if (!this.model || !this.modelRadius) {

                    return;

                }

                const halfHeight =

                    this.camera.position.z *

                    Math.tan(

                        T.MathUtils.degToRad(

                            this.camera.fov / 2

                        )

                    );

                const halfWidth =

                    halfHeight * this.camera.aspect;

                const usable = Math.min(

                    halfHeight,

                    halfWidth

                );

                this.baseScale =

                    (this.detail ? .76 : .81) *

                    usable /

                    this.modelRadius;

            }


            /* LIMPIAR RECURSOS */

            dispose() {

                if (!this.model) return;

                this.scene.remove(this.model);

                const gs = new Set();

                const ms = new Set();

                this.model.traverse(o => {

                    if (o.geometry) {

                        gs.add(o.geometry);

                    }

                    if (o.material) {

                        ms.add(o.material);

                    }

                });

                gs.forEach(g => g.dispose());

                ms.forEach(m => {

                    m.map?.dispose();

                    m.dispose();

                });

            }


            /* =================================
               CONSTRUIR PRODUCTO 3D
            ================================= */

            set(p) {

                this.dispose();

                const g = new T.Group();

                const jar = p.shape === 'jar';

                const tube = p.shape === 'tube';

                const short = [

                    'dropper',

                    'powder'

                ].includes(p.shape);


                /* DIMENSIONES */

                const r =

                    jar ? .88 :

                    tube ? .51 :

                    short ? (p.id === 25 ? .30 : .39) : .5;

                const h =

                    jar ? .86 :

                    short ? (p.id === 25 ? 1.38 : 1.55) : 2.12;


                /* MATERIALES */

                const mat = new T.MeshStandardMaterial({

                    color: 0x211c29,

                    metalness: .22,

                    roughness: .28

                });

                const capMat = new T.MeshStandardMaterial({

                    color: 0x120f18,

                    metalness: .28,

                    roughness: .36

                });


                /* GENERADOR DE MALLAS */

                const add = (

                    geo,

                    material,

                    y = 0,

                    x = 0,

                    z = 0

                ) => {

                    const m = new T.Mesh(

                        geo,

                        material

                    );

                    m.position.set(x, y, z);

                    g.add(m);

                    return m;

                };


                /* CUERPO DEL ENVASE */

                const profile = [

                    [0, -h / 2],

                    [r * .86, -h / 2],

                    [r, -h / 2 + .08],

                    [r, h / 2 - .1],

                    [r * .88, h / 2],

                    [0, h / 2]

                ].map(v => new T.Vector2(...v));

                add(

                    new T.LatheGeometry(

                        profile,

                        64

                    ),

                    mat

                );


                /* TAPA */

                const ch = jar ? .25 : .28;

                const cr =

                    jar ? r * 1.03 : r * .65;

                const cy = tube

                    ? -h / 2 - ch / 2

                    : h / 2 + ch / 2;

                add(

                    new T.CylinderGeometry(

                        cr,

                        cr,

                        ch,

                        48

                    ),

                    capMat,

                    cy

                );


                /* ESTRÍAS DE LA TAPA */

                const ribs = new T.BoxGeometry(

                    .016,

                    ch * .86,

                    .016

                );

                for (let i = 0; i < 36; i++) {

                    const a =

                        i / 36 * Math.PI * 2;

                    const m = add(

                        ribs,

                        capMat,

                        cy,

                        Math.cos(a) * cr,

                        Math.sin(a) * cr

                    );

                    m.rotation.y = a;

                }


                /* ENVASES CON DISPENSADOR */

                if (

                    p.shape === 'pump' ||

                    p.shape === 'spray'

                ) {

                    add(

                        new T.CylinderGeometry(

                            .09,

                            .09,

                            .19,

                            32

                        ),

                        capMat,

                        cy + .19

                    );

                    add(

                        new T.BoxGeometry(

                            .36,

                            .1,

                            .16

                        ),

                        capMat,

                        cy + .30,

                        .1

                    );

                }


                /* GOTERO */

                if (p.shape === 'dropper') {

                    add(

                        new T.CapsuleGeometry(

                            .13,

                            .19,

                            8,

                            24

                        ),

                        capMat,

                        cy + .25

                    );

                }


                /* ETIQUETA DEL PRODUCTO */

                const c = document.createElement('canvas');

                c.width = 1024;

                c.height = 512;

                const ctx = c.getContext('2d');

                ctx.fillStyle = p.theme;

                ctx.fillRect(0, 0, 1024, 512);


                for (const x of [256, 768]) {

                    ctx.textAlign = 'center';

                    ctx.fillStyle = '#fff';

                    ctx.font = 'bold 55px Arial';

                    ctx.fillText(

                        'KOREMEN',

                        x,

                        155

                    );

                    ctx.font = 'bold 30px Arial';

                    ctx.fillStyle = '#ead9ff';

                    ctx.fillText(

                        p.word,

                        x,

                        225

                    );

                    ctx.font = '20px Arial';

                    ctx.fillText(

                        p.size,

                        x,

                        286

                    );

                    ctx.fillRect(

                        x - 75,

                        323,

                        150,

                        2

                    );

                    ctx.font = '16px Arial';

                    ctx.fillText(

                        'DEFINE TU ESENCIA',

                        x,

                        365

                    );

                }


                const tex = new T.CanvasTexture(c);

                tex.colorSpace = T.SRGBColorSpace;


                add(

                    new T.CylinderGeometry(

                        r + .004,

                        r + .004,

                        h * .68,

                        64,

                        1,

                        true

                    ),

                    new T.MeshStandardMaterial({

                        map: tex,

                        roughness: .58

                    })

                );


                if (p.id === 24) {

    add(

        new T.BoxGeometry(r*1.7,.09,.25),

        mat,

        h/2

    );

    g.scale.z = .58;

}

// Centrar producto

                const bounds = new T.Box3()

                    .setFromObject(g);

                const center = bounds.getCenter(

                    new T.Vector3()

                );

                const sphere = bounds.getBoundingSphere(

                    new T.Sphere()

                );

                const root = new T.Group();

                g.position.sub(center);

                root.add(g);

                this.model = root;

                this.modelRadius = sphere.radius;

                this.scene.add(root);

                this.fitModel();

                root.scale.setScalar(this.baseScale);


                /* POSICIÓN INICIAL */

                this.yaw = this.targetYaw =

                    this.detail ? -.16 : -.34;

                this.pitch = this.targetPitch =

                    this.detail ? .16 : .1;

                this.roll = this.targetRoll =

                    this.detail ? -.05 : -.03;

                this.zoom = 1;

                this.drag = null;

                this.resize();

            }


            /* =================================
               ANIMACIÓN CONTINUA 3D
            ================================= */

            update(t, dt) {

                if (!this.model) return;

                if (document.hidden) return;

                if (!this.inView) return;

                if (

                    this.detail &&

                    !$('productModal').open

                ) return;


                const g = this.model;

                const k = 1 - Math.exp(-7 * dt);


                /* ROTACIÓN AUTOMÁTICA */

                if (heroMotion && !this.drag) {

                    this.targetYaw +=

                        dt * (this.detail ? .72 : .95);

                    this.targetPitch =

                        (this.detail ? .15 : .16) +

                        Math.sin(

                            t * (this.detail ? 1.05 : 1.2)

                        ) *

                        (this.detail ? .06 : .19);

                    this.targetRoll =

                        (this.detail ? -.05 : -.13) +

                        Math.sin(t * 1.25) *

                        (this.detail ? .02 : .12);

                }


                /* INTERPOLACIÓN SUAVE */

                this.yaw = T.MathUtils.lerp(

                    this.yaw,

                    this.targetYaw,

                    k

                );

                this.pitch = T.MathUtils.lerp(

                    this.pitch,

                    this.targetPitch,

                    k

                );

                this.roll = T.MathUtils.lerp(

                    this.roll,

                    this.targetRoll,

                    k

                );


                /* ROTACIÓN EN TRES EJES */

                g.rotation.set(

                    this.pitch,

                    this.yaw,

                    this.roll,

                    'YXZ'

                );


                /* FLOTACIÓN */

                if (heroMotion) {

                    g.position.y =

                        Math.sin(t * 1.8) *

                        (this.detail ? .085 : .22);

                    g.position.x =

                        Math.sin(t * 1.05) *

                        (this.detail ? .05 : .15);

                }


                /* ZOOM SUAVE */

                const targetScale =

                    this.baseScale * this.zoom;

                const scale = T.MathUtils.lerp(

                    g.scale.x || this.baseScale,

                    targetScale,

                    k

                );

                g.scale.setScalar(scale);


                /* RENDERIZAR */

                this.renderer.render(

                    this.scene,

                    this.camera

                );

            }

        }


        /* =====================================
           INICIALIZAR PORTADA 3D
        ===================================== */

        try {

            hero3D = new Studio(

                $('heroCanvas')

            );

            hero3D.set(

                products[featured[active]]

            );

            $('heroFallback').hidden = true;

        } catch (e) {

            hero3D = null;

            $('heroCanvas').hidden = true;

            $('heroFallback').hidden = false;

            console.warn(

                'Hero 3D no disponible',

                e

            );

        }


        /* INICIALIZAR VISOR 3D */

        try {

            detail3D = new Studio(

                $('detailCanvas'),

                true

            );

            $('detailFallback').hidden = true;

            if ($('productModal').open) {

                detail3D.set(products[selected]);

            }

        } catch (e) {

            detail3D = null;

            $('detailCanvas').hidden = true;

            $('detailFallback').hidden = false;

            console.warn(

                'Detalle 3D no disponible',

                e

            );

        }


        /* =====================================
           BUCLE DE ANIMACIÓN PERMANENTE
        ===================================== */

        const kmStudios = new Map();


function kmAttachStudios() {

    for (const [canvas, studio] of kmStudios) {

        if (!canvas.isConnected) {

            studio.resizeObserver?.disconnect();

            studio.viewObserver?.disconnect();

            studio.dispose();

            studio.renderer.dispose();

            studio.renderer.forceContextLoss();

            kmStudios.delete(canvas);

        }

    }


    document.querySelectorAll(
        'canvas[data-km-model]'
    ).forEach(canvas => {

        if (
            kmStudios.has(canvas) ||
            canvas.dataset.failed
        ) return;


        const p = products[
            Number(canvas.dataset.kmModel)
        ];

        if (!p) return;


        let studio;


        try {

            studio = new Studio(canvas);

            studio.renderer.setPixelRatio(1);

            studio.set(p);

            studio.update(0,0);

            kmStudios.set(canvas,studio);

            canvas.closest('.km73-art')
                .classList.add('has-3d');

        } catch (error) {

            canvas.dataset.failed = '1';

            if (studio) {

                studio.resizeObserver?.disconnect();

                studio.viewObserver?.disconnect();

                studio.dispose();

                studio.renderer.dispose();

                studio.renderer.forceContextLoss();

            }

        }

    });

}


document.addEventListener(
    'km73cards',
    kmAttachStudios
);

kmAttachStudios();


let last = performance.now();

let kmLastCards = last;


        function frame(now) {

            requestAnimationFrame(frame);

            const dt = Math.min(

                (now - last) / 1000,

                .05

            );

            last = now;

            hero3D?.update(

                now / 1000,

                dt

            );

            detail3D?.update(now / 1000, dt);

if (now - kmLastCards >= 33) {

    const cardDt = Math.min(
        (now-kmLastCards)/1000,
        .08
    );

    kmLastCards = now;

    for (const studio of kmStudios.values()) {

        studio.update(

            now / 1000, cardDt

        );

    }

}

        }

        requestAnimationFrame(frame);


    } catch (e) {

        console.warn(

            'Three.js no disponible; se usan vistas alternativas.',

            e

        );

        $('heroCanvas').hidden = true;

        $('detailCanvas').hidden = true;

        $('heroFallback').hidden = false;

        $('detailFallback').hidden = false;

    }

})();

