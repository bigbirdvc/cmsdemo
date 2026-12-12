/* CORE FRAME runtime — renders every product page from window.PRODUCT + window.CONFIG.
   Demo integrations: ClickBank checkout, Kit email and Netlify tracking are faked here. */
(function(){
const P = window.PRODUCT, C = JSON.parse(JSON.stringify(window.CONFIG));
const page = document.body.dataset.page;
const tpl = document.body.dataset.template; // custom page template (design/templates/<name>.html): no frame chrome, the template renders the copy
const store = { get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},
                set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}} };

/* CMS overrides (saved from the CMS Design / Flow / Copy tabs) */
const ov = store.get('cms_overrides',{});
if (ov.flow) Object.assign(C.flow, ov.flow);
const pov = (ov.products||{})[P.slug]||{};
// prices: a product's own `prices` {front, upsell} (or a CMS override) beat the shared config.flow defaults
const FP = +((pov.prices&&pov.prices.front)||(P.prices&&P.prices.front)||C.flow.frontPrice);
const UP = +((pov.prices&&pov.prices.upsell)||(P.prices&&P.prices.upsell)||C.flow.upsellPrice);
const theme = {palette:{...P.theme.palette,...(pov.palette||{})}, scroller:pov.scroller||P.theme.scroller, motifs:pov.motifs||P.theme.motifs};
if (!tpl) for (const [k,v] of Object.entries(theme.palette)) document.documentElement.style.setProperty('--'+k, v);
// copywriters: a pick saved in this browser (CMS) wins only if it's newer than the repo's activeVariantsAt
const localPick = pov.activeVariants && (pov.activeVariantsAt||0) > Date.parse(P.activeVariantsAt||0) ? pov.activeVariants : null;
const active = (localPick||P.activeVariants||C.abTest.activeVariants).filter(v=>P.variants[v]);
const money = n => '$'+(Number(n)%1===0?String(Number(n)):Number(n).toFixed(2));
const buyLabel = price => C.flow.buyLabel.replace('${price}', money(price));
/* ClickBank live mode: on once config.clickbank.vendor and the product's clickbank.front item number are set.
   Checkout then sends only the item number (ClickBank holds the price) and paid downloads go through the
   download function, which checks the purchase. Until then everything stays in demo mode. */
const CB = (()=>{ const v=(C.clickbank||{}).vendor, it=P.clickbank||{}; return v&&it.front ? {vendor:v, ...it} : null; })();
const payLink = params => 'https://'+encodeURIComponent(CB.vendor)+'.pay.clickbank.net/?'+new URLSearchParams(params);

/* Tracking (Netlify function stub) */
const qs = new URLSearchParams(location.search);
/* Flow type: sales-first | gift-first | split (50/50, sticky per visitor) */
let flowType = (pov.flowType || C.flow.type || 'sales-first');
// preview a copywriter's version: ?v=<id>, or just ?<last name>, ?<first name> or ?<full name> (e.g. ?sugarman, ?joe, ?joe-sugarman)
const preview = (()=>{ if (P.variants[qs.get('v')]) return qs.get('v');
  const keys = [...qs.keys()].map(k=>k.toLowerCase().replace(/[^a-z]/g,''));
  const cw = (C.copywriters||[]).find(c=>{ const n=c.name.toLowerCase().split(/\s+/); return P.variants[c.id] && keys.some(k=>k===c.id||k===n[0]||k===n.join('')); });
  return cw ? cw.id : null; })();
if (qs.has('reset')) { try{localStorage.removeItem('variant_'+P.slug);localStorage.removeItem('flow_'+P.slug)}catch(e){} }
let flow = qs.get('flow') || store.get('flow_'+P.slug, null);
if (!['sales-first','gift-first'].includes(flow) || (flowType!=='split' && !qs.get('flow'))) flow = flowType==='split' ? (Math.random()<.5?'sales-first':'gift-first') : flowType;
store.set('flow_'+P.slug, flow);
if (page==='sales' && flow==='gift-first' && !qs.get('from') && !preview && !qs.get('popup')) { location.replace('gift.html'+location.search); return; }
if (qs.get('utm_source')) sessionStorage.setItem('src', qs.get('utm_source'));
const source = sessionStorage.getItem('src') || (document.referrer ? 'referral' : 'direct');
function track(event, data={}){
  const e = {t:Date.now(), product:P.slug, page, event, source, flow, variant:preview||store.get('variant_'+P.slug,null), ...data};
  const log = store.get('cms_events',[]); log.push(e); store.set('cms_events', log.slice(-500));
  if (location.hostname.endsWith('netlify.app')) { try{navigator.sendBeacon('/.netlify/functions/track', JSON.stringify(e))}catch(_){} }
  console.log('[track]', e);
}

/* Shared chrome */
const el = (h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
if (!tpl){
document.body.prepend(el('<div class="frame" aria-hidden="true"></div>'));
document.body.prepend(el(`<div class="brandbar">${P.name}</div>`));
document.body.append(scroller(theme.scroller));
}
const main = document.querySelector('main');

/* ---------------- SALES PAGE ---------------- */
if (page==='sales'){
  let v = preview;
  if (!v){ v = store.get('variant_'+P.slug,null); if(!active.includes(v)){ v = active[Math.floor(Math.random()*active.length)]||Object.keys(P.variants)[0]; } store.set('variant_'+P.slug, v); }
  const c = {...P.variants[v]}; if (pov.sections && pov.sections[v]) c.sections = pov.sections[v];
  const fromGift = qs.get('from')==='gift';
  if (tpl){
    window.FRAME_SALES = {product:P, variant:v, copy:c, buyLabel:buyLabel(FP), price:money(FP), ps:(pov.ps&&pov.ps[v]!=null?pov.ps[v]:c.ps), reviews:(pov.reviews||P.reviews||[]), video:(pov.video?{...(P.video||{}),...pov.video}:P.video), track, showPriceLine:(pov.showPriceLine??P.cta?.showPriceLine??true), faq:pov.faq||P.faq||{enabled:false,items:[]},
      buy:()=>checkout('front', FP, ()=>location.href='upsell.html'),
      banner: fromGift?`<a class="dl" href="${P.pdfs.free.file}" download style="display:block;margin:0 auto 30px;max-width:520px;padding:14px;border:1px solid var(--acc);border-radius:14px;color:var(--ink);text-decoration:none"><b>✓ ${P.gift.bridge}</b><br><small>Download ${P.pdfs.free.title}</small></a>`:''};
    track('view'); if (!fromGift) exitPopup();
  } else {
  main.innerHTML = (fromGift?`<a class="dl" href="${P.pdfs.free.file}" download style="margin:0 0 40px"><span><b>✓ ${P.gift.bridge}</b><br><small>Grab ${P.pdfs.free.title} now — it's in your inbox too</small></span><span class="btn" style="padding:12px 20px">Download</span></a>`:'') + `
    <p class="eyebrow">${c.eyebrow}</p>
    <h1 class="headline">${c.headline}</h1>
    <p class="subhead">${c.subhead}</p>
    <div class="motif">${theme.motifs.map(motif).join('')}</div>
    <section class="block">${c.body.map(p=>`<p>${p}</p>`).join('')}</section>
    <section class="block"><h2>Inside the one-page guide</h2><ul class="ticks">${c.bullets.map(b=>`<li>${b}</li>`).join('')}</ul></section>
    <div class="motif">${theme.motifs.slice().reverse().map(motif).join('')}</div>
    <section class="block"><p class="close">${c.close}</p><p style="text-align:center;color:var(--muted);margin:0">Instant PDF download. Delivered to your inbox too.</p></section>
    <p class="disclaimer">${P.slug.includes('weight')?'This guide is about mindset and habits. It is not medical advice or a diet plan; talk to a doctor before changing how you eat or exercise. Results vary.':'For personal development and entertainment. Results vary and depend on your own actions.'}<br>Demo build · copy variant: ${v}</p>`;
  buyBar(buyLabel(FP), ()=>checkout('front', FP, ()=>location.href='upsell.html'));
  track('view');
  if (!fromGift) exitPopup();
  }
}

/* ---------------- GIFT OPT-IN (gift-first flow) ---------------- */
if (page==='gift' && tpl){
  window.FRAME_SALES = {product:P, variant:'gift', copy:P.variants[Object.keys(P.variants)[0]], gift:true, price:money(FP), buyLabel:buyLabel(FP), faq:{enabled:false}, reviews:[], track,
    buy:()=>{track('email_signup',{via:'optin'})}};
  track('view');
} else if (page==='gift'){
  const g = P.gift;
  main.innerHTML = `
    <p class="eyebrow">${g.eyebrow}</p>
    <h1 class="headline">${g.headline}</h1>
    <p class="subhead">${g.subhead}</p>
    <div class="motif">${theme.motifs.map(motif).join('')}</div>
    <section class="block"><h2>${P.pdfs.free.title}</h2><ul class="ticks">${g.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>
      <form id="optin" style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><input type="email" required placeholder="you@email.com" aria-label="Email" style="flex:1;min-width:200px;padding:16px;border-radius:999px;border:1px solid var(--muted);background:var(--bg);color:var(--ink);font-size:1rem"><button class="btn">Send me the free page</button></form>
      <p class="demo-note">Free. Unsubscribe any time. <a href="${legalUrl('privacy')}" target="_blank" rel="noopener" style="color:inherit">Privacy Policy</a>. Demo: ${C.integrations.email.provider} not connected.</p></section>
    <p class="disclaimer">${P.slug.includes('weight')?'Mindset and habits only — not medical advice. Results vary.':'For personal development. Results vary.'}</p>`;
  main.querySelector('#optin').onsubmit = (ev)=>{ev.preventDefault(); track('email_signup',{via:'optin'}); location.href='index.html?from=gift'};
  track('view');
}

/* ---------------- UPSELL ---------------- */
if (page==='upsell'){
  const u = P.upsell;
  main.innerHTML = `
    <p class="eyebrow">Your order is confirmed — one optional add-on</p>
    <h1 class="headline">${u.headline}</h1>
    <p class="subhead">${u.body}</p>
    <p style="text-align:center;margin:4px 0 6px"><button class="btn yes">Yes, add it — ${buyLabel(UP)}</button></p>
    <p class="cb-terms" style="text-align:center;color:var(--muted);font-size:.8rem;margin:0 0 10px">One-time payment of ${money(UP)}, no subscription · Secure checkout via ClickBank · ${refundDays()}-day money-back guarantee.</p>
    <div class="motif">${theme.motifs.map(motif).join('')}</div>
    <section class="block"><h2>${P.pdfs.upsell.title}</h2><ul class="ticks">${u.bullets.map(b=>`<li>${b}</li>`).join('')}</ul></section>
    <p style="text-align:center;margin:8px 0 10px"><button class="btn yes" id="yes">Yes, add it — ${buyLabel(UP)}</button></p>
    <p class="cb-terms" style="text-align:center;color:var(--muted);font-size:.85rem;margin:0 0 18px">One-time payment of ${money(UP)}, no subscription · Secure checkout via ClickBank · ${refundDays()}-day money-back guarantee.</p>
    <p style="text-align:center"><button class="btn ghost" id="no">No thanks, take me to my download</button></p>
    <p class="disclaimer">${P.disclaimer||'Results vary.'}</p>`;
  // the order button sits in the page, right above the payment and refund line (a fixed bar would cover the offer)
  main.querySelectorAll('.yes').forEach(b=>b.onclick = ()=>checkout('upsell', UP, ()=>location.href='thanks.html?u=1'));
  main.querySelector('#no').onclick = ()=>{track('upsell_decline'); location.href = CB ? payLink({cbur:'d'}) : 'thanks.html?u=0'};
  track('view');
}

/* ---------------- THANK YOU / DOWNLOADS ---------------- */
if (page==='thanks'){
  const up = qs.get('u')==='1';
  const files = CB ? [] : [P.pdfs.main].concat(up?[P.pdfs.upsell]:[]);   // live: the download function decides
  const dlLink = f=>`<a class="dl" href="${f.href||f.file}" download><span><b>${f.title}</b><br><small>${f.pages} page PDF</small></span><span class="btn" style="padding:12px 20px">Download</span></a>`;
  main.innerHTML = `
    <p class="eyebrow">Thank you</p>
    <h1 class="headline">Your downloads are ready</h1>
    <p class="subhead">We've also emailed them to you, so you'll always have a copy.</p>
    <div id="dls">${CB?'<p class="subhead">Checking your order…</p>':files.map(dlLink).join('')}</div>
    <section class="block thanks-help"><h2>Opening your files</h2>
      <p>Tap <b>Download</b> next to each title. They're PDF files, so they open in any web browser or a free PDF reader (such as Adobe Acrobat Reader) on your phone, tablet or computer, and you can print them.</p>
      <p>Your credit card statement will show a charge from <b>${(C.clickbank||{}).billingName||'CLKBANK*COM'}</b>.</p>
      <p>Need help with your download? Email <a href="${supportMail()}" style="color:inherit;text-decoration:underline">${(C.business||{}).supportEmail||''}</a> and we'll sort it out.</p></section>
    <p class="disclaimer">${P.disclaimer||'Results vary.'}</p>
    ${CB?'':`<p class="demo-note">Demo: email sending is simulated (${C.integrations.email.provider} not connected yet).</p>`}`;
  if (CB){
    // ClickBank sends the buyer here with cbreceipt, time, item and cbpop; the download function checks them
    const api = '/.netlify/functions/download?'+new URLSearchParams([['p',P.slug],...['cbreceipt','time','item','cbpop'].map(k=>[k,qs.get(k)||''])]);
    const box = main.querySelector('#dls');
    const load = async tries=>{
      let d=null; try{ const r=await fetch(api,{cache:'no-store'}); if(r.ok) d=await r.json(); }catch(_){}
      if (!d){ box.innerHTML=`<p class="subhead">We couldn't confirm this order yet. Please email <a href="${supportMail()}" style="color:inherit;text-decoration:underline">${(C.business||{}).supportEmail||'support'}</a> with the receipt number from your ClickBank email, and we'll send your files.</p>`; track('downloads_unverified'); return; }
      box.innerHTML = d.files.map(f=>dlLink({...f, href:api+'&f='+f.kind})).join('');
      if (tries===0) track('downloads_view',{upsell:d.files.some(f=>f.kind==='upsell')});
      // an upsell's sale notice can reach the server a few seconds after the buyer lands here
      if (CB.upsell && !d.files.some(f=>f.kind==='upsell') && tries<3) setTimeout(()=>load(tries+1), 4000);
    };
    load(0);
  } else {
    track('downloads_view',{upsell:up});
    track('email_sent',{files:files.map(f=>f.file)});
  }
}

/* ---------------- pieces ---------------- */
function buyBar(label, onClick){
  const b = el(`<div class="buybar"><button class="btn">${label}</button></div>`);
  b.querySelector('.btn').onclick = onClick; document.body.append(b);
}
function checkout(kind, price, done){
  track('checkout_open',{kind,price});
  if (CB){  // real ClickBank order form: only the item number goes in the link, never the price
    location.href = kind==='front' ? payLink(CB.flowId?{cbitems:CB.front, cbfid:CB.flowId}:{cbitems:CB.front}) : payLink({cbitems:CB.upsell, cbur:'a'});
    return;
  }
  const m = el(`<div class="modal open"><div class="card">
    <button class="x" aria-label="Close">×</button>
    <h3>Secure checkout</h3><p style="color:var(--muted);margin:0">${kind==='front'?P.pdfs.main.title:P.pdfs.upsell.title}</p>
    <p style="font:700 2rem/1 var(--display);margin:18px 0">${money(price)}</p>
    <button class="btn" id="pay">Complete demo purchase</button>
    <p class="demo-note">${C.integrations.payments.provider} demo — no card needed, nothing is charged.</p></div></div>`);
  document.body.append(m);
  m.querySelector('.x').onclick=()=>{m.remove();track('checkout_abandon',{kind})};
  m.querySelector('#pay').onclick=()=>{track('purchase',{kind,price}); m.remove(); done()};
}
function exitPopup(){
  if (sessionStorage.getItem('popup_'+P.slug)) return;
  const show = ()=>{
    if (sessionStorage.getItem('popup_'+P.slug) || document.querySelector('.modal.open')) return;
    sessionStorage.setItem('popup_'+P.slug,'1'); track('popup_view');
    const m = el(`<div class="modal open"><div class="card">
      <button class="x" aria-label="Close">×</button>
      <h3>${P.popup.headline}</h3><p style="color:var(--muted)">${P.popup.body}</p>
      <form><input type="email" required placeholder="you@email.com" aria-label="Email"><button class="btn">Send it to me</button></form>
      <p class="demo-note">Free. Unsubscribe any time. <a href="${legalUrl('privacy')}" target="_blank" rel="noopener" style="color:inherit">Privacy Policy</a></p>
      <p class="demo-note">Demo: ${C.integrations.email.provider} not connected — the PDF downloads right here.</p></div></div>`);
    document.body.append(m); if (window.decoratePopup) window.decoratePopup(m); // the core frame styles the popup in the product's look
    m.querySelector('.x').onclick=()=>m.remove();
    m.querySelector('form').onsubmit=(ev)=>{ev.preventDefault(); track('email_signup');
      m.querySelector('.card').innerHTML=`<h3>Sent!</h3><p style="color:var(--muted)">It's on its way to your inbox. Grab it now too:</p>
      <a class="dl" href="${P.pdfs.free.file}" download><span><b>${P.pdfs.free.title}</b><br><small>Free · ${P.pdfs.free.pages||1}-page PDF</small></span></a>
      <button class="btn ghost" onclick="this.closest('.modal').remove()">Back to the page</button>`};
  };
  document.addEventListener('mouseout', e=>{ if(!e.relatedTarget && e.clientY<=0) show(); });
  setTimeout(show, qs.get('popup')==='1'?400:25000);           // mobile / no-mouse fallback; ?popup=1 forces it for demos
}

/* Motifs: tiny SVG icons in the product's palette */
function motif(name){
  const a='var(--accent)', b='var(--accent2)', m='var(--muted)';
  const s = {
    candle:`<rect x="20" y="24" width="14" height="26" rx="3" fill="${m}"/><path d="M27 8c5 7 4 12 0 14-4-2-5-7 0-14z" fill="${b}"/><path d="M27 13c2 4 2 6 0 8-2-2-2-4 0-8z" fill="${a}"/>`,
    seal:`<circle cx="27" cy="27" r="19" fill="${a}"/><circle cx="27" cy="27" r="13" fill="none" stroke="${b}" stroke-width="2"/><path d="M27 18l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="${b}"/>`,
    scroll:`<rect x="12" y="14" width="30" height="28" rx="3" fill="${m}"/><circle cx="12" cy="14" r="5" fill="${b}"/><circle cx="42" cy="42" r="5" fill="${b}"/><path d="M18 22h18M18 28h18M18 34h12" stroke="${a}" stroke-width="2"/>`,
    tape:`<circle cx="24" cy="27" r="16" fill="${a}"/><circle cx="24" cy="27" r="6" fill="var(--bg)"/><rect x="24" y="36" width="26" height="8" fill="${b}"/><path d="M30 36v4M36 36v4M42 36v4M48 36v4" stroke="var(--bg)" stroke-width="1.5"/>`,
    apple:`<path d="M27 18c-8-5-17 0-15 12 2 10 8 15 15 12 7 3 13-2 15-12 2-12-7-17-15-12z" fill="${a}"/><path d="M27 18c0-5 2-8 6-10" stroke="${b}" stroke-width="3" fill="none"/>`,
    water:`<path d="M27 8c9 12 14 20 14 27a14 14 0 0 1-28 0c0-7 5-15 14-27z" fill="${b}"/><path d="M20 34a7 7 0 0 0 7 7" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`
    ,lotus:`<path d="M27 14c5 6 5 14 0 22-5-8-5-16 0-22z" fill="${a}"/><path d="M27 36c-6-2-13-7-15-15 7 0 12 5 15 15zM27 36c6-2 13-7 15-15-7 0-12 5-15 15z" fill="${b}"/><path d="M12 40h30" stroke="${m}" stroke-width="2"/>`,
    bamboo:`<rect x="22" y="6" width="9" height="42" rx="3" fill="${a}"/><path d="M22 18h9M22 31h9" stroke="var(--bg)" stroke-width="2"/><path d="M31 18c6-4 11-4 14-2-5 3-9 4-14 2z" fill="${b}"/>`,
    gong:`<path d="M10 10h34M14 10v36M40 10v36" stroke="${m}" stroke-width="3"/><circle cx="27" cy="27" r="11" fill="${a}"/><circle cx="27" cy="27" r="4" fill="${b}"/>`,
    dewjar:`<rect x="17" y="8" width="20" height="6" rx="2" fill="${b}"/><path d="M19 14h16q6 4 6 10v18q0 6-6 6H19q-6 0-6-6V24q0-6 6-10z" fill="${m}" opacity=".55"/><path d="M13 32h28v10q0 6-6 6H19q-6 0-6-6z" fill="${a}"/><circle cx="36" cy="22" r="1.6" fill="#fff"/>`,
    raindrop:`<path d="M27 8c7 9 11 15 11 21a11 11 0 0 1-22 0c0-6 4-12 11-21z" fill="${a}"/><ellipse cx="27" cy="46" rx="16" ry="4" fill="none" stroke="${b}" stroke-width="2"/>`,
    tank:`<rect x="14" y="14" width="26" height="34" rx="5" fill="${m}" opacity=".6"/><rect x="14" y="28" width="26" height="20" rx="5" fill="${a}"/><rect x="20" y="8" width="14" height="6" rx="2" fill="${b}"/><path d="M40 38h6v4" stroke="${b}" stroke-width="2.5" fill="none"/>`
  }[name]||'';
  return `<svg viewBox="0 0 54 54" aria-hidden="true">${s}</svg>`;
}

/* Scroller: the element that travels down the page with the reader */
function scroller(kind){
  const wrap = el('<div class="scroller" aria-hidden="true"></div>');
  if (kind==='sun-system'){
    wrap.innerHTML = `<svg id="sc" viewBox="0 0 120 120" style="position:absolute;left:0;width:120px;height:120px">
      <circle cx="60" cy="60" r="16" fill="var(--accent2)"/><circle cx="60" cy="60" r="22" fill="var(--accent)" opacity=".25"/>
      <g id="o1"><circle cx="60" cy="60" r="34" fill="none" stroke="var(--muted)" stroke-opacity=".35"/><circle cx="94" cy="60" r="5" fill="var(--accent)"/></g>
      <g id="o2"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--muted)" stroke-opacity=".25"/><circle cx="60" cy="8" r="4" fill="var(--ink)"/></g></svg>`;
  } else if (kind==='bamboo-staff'){
    let nodes=''; for(let i=1;i<20;i++) nodes+=`<line x1="34" y1="${i*50}" x2="56" y2="${i*50}" stroke="var(--bg)" stroke-width="3"/>`;
    wrap.innerHTML = `<div id="tapeclip" style="position:absolute;top:0;left:40px;width:80px;height:0;overflow:hidden">
      <svg viewBox="0 0 80 1000" width="80" height="1000" style="position:absolute;left:-40px"><rect x="34" y="0" width="22" height="1000" rx="8" fill="var(--accent)"/>${nodes}</svg></div>
      <svg id="sc" viewBox="0 0 60 60" style="position:absolute;left:44px;width:60px;height:60px"><circle cx="30" cy="30" r="27" fill="var(--accent2)"/><path d="M30 12c6 7 6 17 0 26-6-9-6-19 0-26z" fill="var(--ink)"/><path d="M30 40c-7-2-13-8-14-15 7 1 12 6 14 15zM30 40c7-2 13-8 14-15-7 1-12 6-14 15z" fill="var(--accent)"/></svg>`;
  } else if (kind==='water-level'){
    wrap.innerHTML = `<div style="position:absolute;top:30px;left:56px;width:22px;height:calc(100vh - 160px);border:2px solid var(--muted);border-radius:12px;overflow:hidden;opacity:.8">
      <div id="tapeclip" style="position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(var(--accent),var(--accent2))"></div></div>
      <svg id="sc" viewBox="0 0 60 60" style="position:absolute;left:37px;width:60px;height:60px"><path d="M30 8c10 13 16 21 16 29a16 16 0 0 1-32 0c0-8 6-16 16-29z" fill="var(--accent)"/><path d="M22 38a8 8 0 0 0 8 8" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/></svg>`;
  } else if (kind==='tape-measure'){
    let ticks=''; for(let i=0;i<=40;i++){const y=i*25; ticks+=`<line x1="${i%4?44:36}" y1="${y}" x2="56" y2="${y}" stroke="var(--bg)" stroke-width="2"/>`+(i%4?'':`<text x="30" y="${y+4}" font-size="11" text-anchor="end" fill="var(--muted)">${i*5}</text>`)}
    wrap.innerHTML = `<div id="tapeclip" style="position:absolute;top:0;left:40px;width:80px;height:0;overflow:hidden">
      <svg viewBox="0 0 80 1000" width="80" height="1000" style="position:absolute;left:-40px"><rect x="34" y="0" width="22" height="1000" fill="var(--accent2)"/>${ticks}</svg></div>
      <svg id="sc" viewBox="0 0 60 60" style="position:absolute;left:44px;width:60px;height:60px"><rect x="2" y="2" width="56" height="56" rx="14" fill="var(--accent)"/><circle cx="30" cy="30" r="10" fill="var(--bg)"/></svg>`;
  }
  const update = ()=>{
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.min(1, scrollY/max), y = 40 + p*(innerHeight-200);
    const sc = wrap.querySelector('#sc'); if(!sc) return;
    sc.style.top = y+'px';
    if (kind==='sun-system'){ wrap.querySelector('#o1').setAttribute('transform',`rotate(${p*720} 60 60)`); wrap.querySelector('#o2').setAttribute('transform',`rotate(${-p*360} 60 60)`); }
    if (kind==='tape-measure'||kind==='bamboo-staff'){ wrap.querySelector('#tapeclip').style.height = (y+10)+'px'; }
    if (kind==='water-level'){ wrap.querySelector('#tapeclip').style.height = (p*100).toFixed(1)+'%'; }
  };
  addEventListener('scroll', update, {passive:true}); addEventListener('resize', update); requestAnimationFrame(update);
  return wrap;
}
/* ---------------- ClickBank requirements + legal footer (every page of every product) ----------------
   Settings live in data/config.json: business {name, supportEmail, address, refundDays}, site.url, clickbank {vendor, disclaimer, orderSupportUrl, billingName}. */
function refundDays(){ return (C.business||{}).refundDays || 60; }
function legalUrl(name){ return ((C.site||{}).url||'') + '/legal/' + name + '.html'; }
function supportMail(){ return 'mailto:' + ((C.business||{}).supportEmail||'') + '?subject=' + encodeURIComponent(P.name + ' support'); }
function siteFooter(){
  if (document.querySelector('.site-foot')) return;
  const B = C.business||{}, K = C.clickbank||{};
  document.head.insertAdjacentHTML('beforeend', `<style>
    .site-foot{position:relative;z-index:3;max-width:720px;margin:48px auto 0;padding:22px 22px 140px;text-align:center;font:400 .78rem/1.6 var(--text,"Nunito",system-ui,sans-serif);color:var(--ink2,var(--muted,#ccc));border-top:1px solid color-mix(in srgb,currentColor 25%,transparent)}
    .site-foot p{margin:0 0 10px}.site-foot a{color:inherit;text-decoration:underline;text-underline-offset:2px}
    .site-foot .sup{font-size:.86rem}.site-foot .cbd{font-size:.72rem;opacity:.75}.site-foot .links a{margin:0 7px}
  </style>`);
  document.body.append(el(`<footer class="site-foot">
    <p class="sup">For Product Support, please contact the seller <a href="${supportMail()}">HERE</a>.<br>For Order Support, please contact ClickBank <a href="${K.orderSupportUrl||'https://www.clkbank.com'}" target="_blank" rel="noopener">HERE</a>.</p>
    <p class="cbd">${K.disclaimer||''}</p>
    <p class="links"><a href="${legalUrl('privacy')}">Privacy Policy</a>·<a href="${legalUrl('terms')}">Terms &amp; Refund Policy</a>·<a href="${supportMail()}">Contact</a></p>
    <p>© ${new Date().getFullYear()} ${B.name||''}${B.address?' · '+B.address:''}</p>
  </footer>`));
}
function trustBadge(){  // ClickBank Trust Badge: required on pages with a ClickBank order link, and on the thank-you page
  const v = (C.clickbank||{}).vendor; if (!v || document.getElementById('cbtb')) return;
  const s = document.createElement('script'); s.id = 'cbtb'; s.src = 'https://cbtb.clickbank.net/?vendor=' + encodeURIComponent(v); document.body.append(s);
}
siteFooter();
if (['sales','upsell','thanks'].includes(page)) trustBadge();
})();
