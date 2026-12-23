const brand = "Vela Island";
const items = [
  [
    "Coconut Ridge",
    "Hillside · 3 bedrooms",
    "49",
    "An elevated retreat with a private pool set above the palm canopy. 245 m² of indoor and outdoor living."
  ],
  [
    "North Point",
    "Oceanfront · 4 bedrooms",
    "lagoon",
    "A family villa on a rocky headland, with shaded terraces and a 15-metre lap pool."
  ],
  [
    "Lagoon House",
    "Beachside · 2 bedrooms",
    "p5",
    "Walk from your bedroom to the sand through a private garden. Two suites share an open kitchen and living space."
  ]
];
const cta = "Request a visit";
const choice = [
  "Visit type",
  "Private tour",
  "Virtual tour"
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const panel = $('dialog');
const menu = $('.menu');
const nav = $('header nav');
function toggleMenu(open){
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
function display(html){
  $('#content').innerHTML = html;
  panel.setAttribute('aria-label', $('#content h2')?.textContent || brand);
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && (e.clientX<panel.getBoundingClientRect().left || e.clientX>panel.getBoundingClientRect().right || e.clientY<panel.getBoundingClientRect().top || e.clientY>panel.getBoundingClientRect().bottom))panel.close()};
const key=document.title+'-saved';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function saveLabel(i){return saved.includes(i)?'♥ Saved':'♡ Save'}
function markSaved(){
  for (const tile of $$('.tile[data-item]')) tile.classList.toggle('is-kept',saved.includes(Number(tile.dataset.item)));
  for (const button of $$('[data-saved]')) {
    if (!button.dataset.caption) button.dataset.caption=button.textContent.trim();
    button.setAttribute('aria-label',button.dataset.caption+' ('+saved.length+')');
  }
}
saved=Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&items[i]):[];
markSaved();
function detail(i,focus){
  const [name,info,photo,body]=items[i];
  const visible=$$('.tile[data-item]').filter(el=>!el.hidden).map(el=>Number(el.dataset.item));
  const choices=visible.includes(i)?visible:items.map((_,j)=>j);
  const index=choices.indexOf(i);
  display(`<img class="detail" src="assets/${photo}.webp" alt="${name}">
    <div class="inner"><div class="switches" ${choices.length===1?'hidden':''}>
    <button aria-label="Previous property" id="prev-property">←</button>
    <span aria-live="polite">${brand} &nbsp; / &nbsp; ${index+1} of ${choices.length}</span>
    <button aria-label="Next property" id="next-property">→</button></div>
    <h2>${name}</h2><b>${info}</b><p>${body}</p><div class="row">
    <button class="action" data-inquire="${name}">${cta} ↗</button>
    <button class="pill" id="save" aria-pressed="${saved.includes(i)}">${saveLabel(i)}</button></div></div>`);
  panel.setAttribute('aria-label',name);
  const change=(step)=>{
    if(choices.length>1)detail(choices[(index+step+choices.length)%choices.length],step>0?'#next-property':'#prev-property');
  };
  $('#next-property').onclick=()=>change(1);
  $('#prev-property').onclick=()=>change(-1);
  if (focus) $(focus).focus({preventScroll:true});
  const picture=$('dialog .detail');
  if(!motion.matches) picture.animate([{opacity:.35},{opacity:1}],{duration:245});
  let start;
  picture.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  picture.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1);
    start=null;
  },{passive:true});
  $('#save').onclick=()=>{
    saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    $('#save').textContent=saveLabel(i);
    $('#save').setAttribute('aria-pressed',saved.includes(i));
    markSaved();
  };
}
panel.addEventListener('keydown',e=>{
  if(!$('#next-property')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    $(e.key==='ArrowLeft'?'#prev-property':'#next-property').click();
  }
});
function shortlist(){
  display(`<div class="inner"><div class="eyebrow">${brand}</div><h2>Saved places</h2>`+
    (saved.length?saved.map(i=>`<button class="saved-line" data-item="${i}"><img alt="" src="assets/${items[i][2]}.webp"><span>${items[i][0]}<small>${items[i][1]}</small></span>↗</button>`).join(''):'<p>Open a property and select Save to keep it here on this device.</p><button class="action" data-item="0">Browse the collection ↗</button>')+'</div>');
}
function inquiry(topic){
  const today=new Date();
  today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  const min=today.toISOString().slice(0,10);
  display(`<form class="inner" id="request"><div class="eyebrow">${brand}</div><h2>${topic}</h2><p>Prepare a personal request.</p>
    <label>Your name<input required maxlength="80" name="guest" autocomplete="name" placeholder="Full name"></label>
    <div class="row"><label>Preferred date<input type="date" name="date" required min="${min}"></label>
    <label>${choice[0]}<select name="preference">${choice.slice(1).map(t=>'<option>'+t+'</option>').join('')}</select></label></div>
    <label>Notes<textarea name="notes" maxlength="1200" placeholder="What would you like to know?"></textarea></label>
    <button class="action">Prepare request ↗</button><p class="note">Concept site. You can copy or download your draft. Nothing is sent or booked.</p></form>`);
  $('#request').onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(e.target);
    const draft=[brand+' — '+topic,data.get('guest'), 'Preferred date: '+data.get('date'),choice[0]+': '+data.get('preference'),data.get('notes')].join('\n');
    display('<div class="inner"><div class="eyebrow">Private draft</div><h2>Your request</h2><textarea aria-label="Your request" readonly></textarea><p class="note">Save this draft for your records. No request has been sent.</p><div class="row"><a class="action" download="request.txt">Download draft ↓</a><button id="copy" class="pill">Copy text</button></div></div>');
    $('.inner textarea').value=draft;
    $('.inner a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(draft);
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(draft);$('#copy').textContent='Copied'}
      catch{$('.inner textarea').select();$('#copy').textContent='Select and copy'}
    };
  };
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.menu'))toggleMenu(false);
  const el=e.target.closest('button,a');
  if(!el)return;
  if(el.hasAttribute('data-item'))detail(+el.dataset.item);
  if(el.dataset.inquire)inquiry(el.dataset.inquire);
  if(el.hasAttribute('data-saved'))shortlist();
});

// The camera is driven by real scroll position. No wheel or touch interception.
(()=>{
  const arrival = $('.vela-arrival');
  const hero = $('.hero');
  const tour = $('.vela-tour');
  const finale = $('.vela-finale-copy');
  const introEmblem = $('.vela-coastline');
  const pins = $('.vela-pins');
  const clamp = v => Math.max(0, Math.min(v, 1));
  const smooth = value => {const x=clamp(value);return x*x*(3 - 2*x)};
  let frame = 0;
  let lastHero = -1;
  const points = $$('.vela-point');
  const narrow = matchMedia('(max-aspect-ratio:3/2)');
  let selected = 1;
  const positionVilla = () => {
    if (!narrow.matches || pins.inert || motion.matches || selected===1){
      hero.style.removeProperty('--pan');
      return;
    }
    // Constrain the pan so a narrow crop never reveals the edge of the image.
    const span = $('.vela-dolly').getBoundingClientRect().width;
    const limit = Math.max(0,(span-hero.clientWidth)/2-1);
    const target = span * [.236,0,-.247][selected];
    hero.style.setProperty('--pan', Math.max(-limit,Math.min(limit,target))+'px');
  };
  const selectVilla = index => {
    selected=(index+points.length)%points.length;
    points.forEach((point,i)=>point.classList.toggle('is-current',i===selected));
    $('.vela-pan span').textContent=(selected+1)+' of 3';
    positionVilla();
  };
  $$('.vela-pan button').forEach((control,i)=>control.onclick=()=>selectVilla(selected+(i?1:-1)));
  narrow.addEventListener('change',()=>selectVilla(1));
  addEventListener('resize',positionVilla,{passive:true});
  let lastTour = -1;
  const draw = () => {
    frame = 0;
    if (motion.matches) return;
    const camera = arrival.getBoundingClientRect();
    const panorama = tour.getBoundingClientRect();
    const emblem = introEmblem.getBoundingClientRect();
    const closing = finale.getBoundingClientRect();
    const height = window.innerHeight;
    const heroProgress = clamp(-camera.top / Math.max(1,camera.height - hero.offsetHeight));
    const galleryProgress = clamp((height - panorama.top) / (height + panorama.height));
    if (lastHero !== heroProgress){
      lastHero = heroProgress;
      const lift = smooth(heroProgress * 1.25);
      const reveal = smooth((heroProgress-.5)*2.5);
      pins.style.setProperty('--reveal',reveal.toFixed(3));
      pins.inert = reveal < .5;
      if (pins.inert && selected!==1) selectVilla(1);
      hero.style.setProperty('--rise', (lift * 81).toFixed(2)+'%');
      hero.style.setProperty('--headline', (-heroProgress * 43).toFixed(2)+'%');
      hero.style.setProperty('--readable', (1 - smooth(heroProgress * 1.85)).toFixed(3));
      hero.style.setProperty('--depth', (1 + smooth(heroProgress)*.38).toFixed(4));
    }
    if (lastTour !== galleryProgress){
      lastTour = galleryProgress;
      const open = 1 - smooth(galleryProgress*2.4);
      tour.style.setProperty('--scale',(1.116 + open * .08).toFixed(3));
      tour.style.setProperty('--drift',((galleryProgress-.5) * 10).toFixed(2)+'%');
      tour.style.setProperty('--inset',(open * 6.2).toFixed(2)+'vw');
      tour.style.setProperty('--radius',(open * 30).toFixed(2)+'px');
    }
    const intro = smooth((height - emblem.top)/(height*.38));
    introEmblem.style.opacity=intro;
    introEmblem.firstElementChild.style.transform='translateY('+((1-intro)*30)+'px) scale(' + (.78+.22*intro)+')';
    const finish = smooth((height-closing.top)/(height*.26));
    finale.style.opacity=finish;
    finale.firstElementChild.style.transform='translateY('+((1-finish)*24)+'px)';
    finale.lastElementChild.style.transform='translateY('+((1-finish)*37)+'px)';
  };
  const schedule = () => {
    if (!motion.matches && !frame) frame=requestAnimationFrame(draw);
  };
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  document.fonts.ready.then(schedule);
  motion.addEventListener('change',()=>{
    if(motion.matches){
      pins.inert=true;
      selectVilla(1);
      for (const node of [hero,tour,finale,introEmblem,introEmblem.firstElementChild,...finale.children]) node.removeAttribute('style');
      lastHero=lastTour=-1;
    }
    else schedule();
  });
  // The scene follows an unhurried pointer by a few pixels on large screens.
  const hover=matchMedia('(hover:hover) and (pointer:fine)');
  hero.addEventListener('pointermove',event=>{
    if (!hover.matches || motion.matches) return;
    hero.style.setProperty('--x',((event.clientX/innerWidth - .5)*10).toFixed(1)+'px');
  });
  hero.addEventListener('pointerleave',()=>hero.style.removeProperty('--x'));
  draw();
})();

// Manual, keyboard and touch navigation all feed the same gallery state.
(()=>{
  const views=[
    ['The pool terrace','Float at eye level with the ocean.'],
    ['The garden suite','Wake to the sound of the surf.'],
    ['Above the canopy','Look out from the ridge to the reef.']
  ];
  const lookout = $('.vela-lookout');
  const text = $('.vela-view-title');
  const photos = $$('.vela-scenes img');
  let active = 0;
  let captionAnimation;
  function changeView(step){
    active=(active+views.length+step)%views.length;
    photos.forEach((photo,i)=>photo.classList.toggle('active',active===i));
    text.querySelector('small').textContent='0'+(active+1)+' / 03';
    text.querySelector('h2').textContent=views[active][0];
    text.querySelector('p').textContent=views[active][1];
    captionAnimation?.cancel();
    if(!motion.matches){
      captionAnimation=text.animate([
        {opacity:.2, transform:'translateY(14px)'},
        {opacity:1, transform:'translateY(0)'}
      ],{duration:470,easing:'cubic-bezier(.19,.77,.17,1)'});
    }
  }
  $$('.vela-view-controls button').forEach((b,i)=>b.onclick=()=>changeView(i?1:-1));
  lookout.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      changeView(e.key==='ArrowRight'?1:-1);
    }
  });
  let origin;
  lookout.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.target.closest('button'))return;
    origin={x:e.clientX,y:e.clientY};
    lookout.setPointerCapture(e.pointerId);
  });
  lookout.addEventListener('pointerup',e=>{
    if(!origin||!e.isPrimary)return;
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.5) changeView(dx<0?1:-1);
    origin=null;
  });
  lookout.addEventListener('pointercancel',()=>{origin=null});
})();
