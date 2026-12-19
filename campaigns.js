'use strict';

{

    let config = {

        bestsellers_enabled:true,

        bestseller_ids:[0,1,2,3],

        coupons:[],

        drop:null

    };


    let signature = '';

    let couponSignature = null;

    let offset = 0;

    let busy = false;


    const byId = id => document.getElementById(id);


    const node = (tag,cls,txt) => {

        const el = document.createElement(tag);

        if(cls) el.className=cls;

        if(txt !== undefined) el.textContent=txt;

        return el;

    };



    // =====================================
    // DESTACADOS
    // =====================================

    function bestsellers(){

        const ids = [...new Set(

            (
                Array.isArray(config.bestseller_ids)

                ? config.bestseller_ids

                : [0,1,2,3]

            ).map(Number)

        )]

            .filter(id=>products[id])

            .slice(0,4);


        byId('km73Best').hidden =

            !config.bestsellers_enabled ||

            !ids.length;


        if (

            ids.length &&

            !transitioning &&

            featured.join(',')!==ids.join(',')

        ){

            selections[0]=ids;

            featured=ids;

            active=0;

            updateHero();

        }


        const key=JSON.stringify([

            config.bestsellers_enabled,

            ids.map(id=>[

                id,

                products[id].price,

                products[id].size, products[id].stock

            ])

        ]);


        if(key===signature) return;

        signature=key;


        const grid=byId('km73Grid');

        grid.replaceChildren();


        if(config.bestsellers_enabled)

            ids.forEach((id,i)=>{

                const p=products[id];

                const card=node('button','km73-card');

                card.type='button';

                card.dataset.explore=id;


                card.style.setProperty(

                    '--accent',

                    p.theme

                );

                card.style.setProperty(

                    '--delay',

                    (i*.22)+'s'

                );


                const tag=node(

                    'span',

                    'km73-tag',

                    'BEST SELLER'

                );


                const art=node(

                    'div',

                    'km73-art'

                );


                const img=node(

                    'img',

                    'km73-fallback'

                );

                img.src=image(p);

                img.alt='Envase conceptual '+p.name;


                const canvas=node(

                    'canvas',

                    'km73-canvas'

                );

                canvas.dataset.kmModel=id;

                canvas.setAttribute('aria-hidden','true');


                kmStockRibbonIn(art, p);

art.append(

                    node('span','km73-halo'),

                    img,

                    canvas

                );


                const info=node('div','km73-info');


                info.append(

                    node('strong','',p.name),

                    node('small','',p.es),

                    node('b','km73-price',money(p.price)),

                    node('span','km73-link','Explorar en 3D ↗')

                );


                card.append(tag,art,info);


                card.addEventListener('pointermove',e=>{

                    const r=card.getBoundingClientRect();


                    card.style.setProperty(

                        '--mx',

                        (e.clientX-r.left)/r.width*100+'%'

                    );

                    card.style.setProperty(

                        '--my',

                        (e.clientY-r.top)/r.height*100+'%'

                    );

                });


                grid.append(card);

            });


        document.dispatchEvent(

            new Event('km73cards')

        );

    }



    // =====================================
    // CUPONES PUBLICOS
    // =====================================

    function publicOffers(){

        const now=Date.now()+offset;


        const list=(

            Array.isArray(config.coupons)

                ? config.coupons

                : []

        ).filter(c=>

            !c.expires_at ||

            now<Date.parse(c.expires_at)

        );


        
        const canRedeem =
            list.length > 0 ||
            config.can_redeem === true;

        byId('km73CouponEntry').hidden = !canRedeem;

        byId('km73Availability').textContent =

            list.length

                ? 'Tienes '+list.length+
                    ' promocion(es) disponible(s).'

                : canRedeem

                    ? 'Ingresa tu codigo de descuento.'

                    : 'No hay cupones disponibles.';

        byId('km73Offers').hidden = !list.length;
    


        const key=JSON.stringify(list);

        if(key===couponSignature)return;

        couponSignature=key;


        const grid=byId('km73Coupons');

        grid.replaceChildren();


        for(const c of list){

            const card=node('article','km73-coupon');


            const value=

                c.discount_type==='percentage'

                ? c.discount_value+'% OFF'

                : money(Number(c.discount_value))+' OFF';


            const btn=node(

                'button',

                'primary',

                'Usar cupón ↗'

            );

            btn.type='button';


            btn.onclick=()=>{

                cart(true);

                byId('kmCouponInput').value=c.code;


                if(subtotal()>0){

                    kmCouponCode=c.code;

                    refreshCartQuote();

                }

                else {

                    byId('kmCouponStatus').textContent=

                        'Añade productos y aplica el código.';

                }

            };


            card.append(

                node('strong','km73-off',value),

                node('h3','',c.description||'Promoción KOREMEN'),

                node('code','',c.code),

                node(

                    'small',

                    '',

                    c.minimum_purchase>0

                        ? 'Compra mínima: '+money(
                            Number(c.minimum_purchase)
                        )

                        : 'Sin compra mínima'

                ),

                btn

            );


            grid.append(card);

        }

    }



    // =====================================
    // PROXIMO DROP
    // =====================================

    function dropClock(){

        const d=config.drop;

        const date=Date.parse(d?.at);

        const panel=byId('km73Drop');

        const bubble=byId('km73Float');


        panel.hidden=

            !d ||

            !Number.isFinite(date);


        bubble.hidden=

            panel.hidden ||

            !d.floating;


        byId('km73Zone').hidden=

            byId('km73Best').hidden &&

            byId('km73Offers').hidden &&

            panel.hidden;


        if(panel.hidden)return;


        byId('km73DropTitle').textContent=

            d.title||'Próximo Drop';


        const sec=Math.max(

            0,

            Math.ceil((date-Date.now()-offset)/1000)

        );


        const values=[

            Math.floor(sec/86400),

            Math.floor(sec/3600)%24,

            Math.floor(sec/60)%60,

            sec%60

        ];


        const labels=[

            'DÍAS',

            'HORAS',

            'MINUTOS',

            'SEGUNDOS'

        ];


        const clock=byId('km73Clock');


        const released=

            !!d.released &&

            sec===0 &&

            !byId('km73Offers').hidden;


        byId('km73DropOffers').hidden=!released;


        if(sec===0){

            const label=released

                ? 'DROP ACTIVO'

                : 'ESPERANDO ACTIVACIÓN';


            const stateId='state:'+label;


            if(clock.dataset.state!==stateId){

                clock.replaceChildren(

                    node('strong','km73-launch',label)

                );

                clock.dataset.state=stateId;

            }


            byId('km73FloatTime').textContent=

                released?'ACTIVO':'MUY PRONTO';


            byId('km73DropStatus').textContent=

                released

                ? 'La promoción está disponible.'

                : 'La promoción se activará manualmente.';


        }else{


            if(clock.dataset.state!=='count'){

                clock.replaceChildren();


                labels.forEach(label=>{

                    const unit=node('div','km73-unit');

                    unit.append(

                        node('b','','00'),

                        node('small','',label)

                    );

                    clock.append(unit);

                });


                clock.dataset.state='count';

            }


            values.forEach((value,i)=>

                clock.children[i].firstChild.textContent=

                    String(value).padStart(2,'0')

            );


            byId('km73FloatTime').textContent=

                values[0]+'D '+
    String(values[1]).padStart(2,'0')+'H\n'+
    String(values[2]).padStart(2,'0')+'M '+
    String(values[3]).padStart(2,'0')+'S';


            byId('km73DropStatus').textContent=

                'La próxima promoción está en camino.';

        }

    }



    // =====================================
    // CONFIGURACION DESDE SUPABASE
    // =====================================

    async function sync(){

        if(busy)return;

        busy=true;


        try{

            const response=await fetch(

                '/api/marketing',

                {cache:'no-store'}

            );


            const data=await response.json();


            if(!response.ok||!data.success)

                throw Error('Marketing no disponible');


            config=data;


            offset=Number(

                data.server_time||Date.now()

            )-Date.now();


        }catch(e){

            config.coupons=[];
            config.can_redeem=false;

            config.drop=null;

            console.warn('KOREMEN marketing:',e);

        }


        try{

            const response=await fetch(

                '/api/products',

                {cache:'no-store'}

            );


            if(response.ok){


                const rows=await response.json();

                let changed=false;


                for(const r of rows){


                    const p=products[Number(r.id)];

                    const price=Number(r.price);

                    const stock = Number(r.stock);

                    if (
                        p &&
                        r.stock !== null &&
                        r.stock !== undefined &&
                        Number.isInteger(stock) &&
                        stock >= 0 &&
                        p.stock !== stock
                    ) {

                        p.stock = stock;

                        changed = true;

                    }


                    if(

                        !p ||

                        !Number.isFinite(price) ||

                        price<=0

                    )continue;


                    if(p.price!==price){

                        p.price=price;

                        changed=true;

                    }


                    const size=String(r.content||'');


                    if(

                        /^[\p{L}\d .,/+-]{1,40}$/u.test(size)

                        && p.size!==size

                    ){

                        p.size=size;

                        changed=true;

                    }

                }


                kmRefreshCategoryStock();

                if(changed){

                    renderCatalog();

                    renderCart();

                    if(!transitioning)updateHero();

                    if (
                        document.getElementById('productModal')?.open
                    ) {

                        kmStockRibbonIn(
                            document.getElementById('detailArt'),
                            products[selected]
                        );

                    }

                }

            }


        }catch(e){

            console.warn('KOREMEN precios:',e);

        }

        finally{

            busy=false;

        }


        bestsellers();

        publicOffers();

        dropClock();

    }


    bestsellers();

    publicOffers();

    dropClock();

    sync();


    setInterval(()=>{

        publicOffers();

        dropClock();

    },1000);


    setInterval(()=>{

        if(!document.hidden)sync();

    },60000);


    document.addEventListener(

        'visibilitychange',

        ()=>{

            if(!document.hidden)sync();

        }

    );

}
