/* Вариант 1: новый кейс раскрывается через букву D из логотипа */
const LEADS=[0,1,2,3,52,54,18,8];
const stage=$('#stage'), screens=$('#screens'), names=$('#names'), cap=$('#cap'), reel=$('#reel');
const caseEl=$('#case'), cur=$('#cur'), peek=$('#peek');
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* контур буквы D: s — высота, (x,y) — центр буквы */
const dPath=(x,y,s)=>{const a=x-.36*s,b=y-.5*s,p=(u,v)=>`${(a+u*s).toFixed(1)} ${(b+v*s).toFixed(1)}`;
  return `path("M${p(0,0)}L${p(.4,0)}C${p(.72,0)} ${p(.87,.21)} ${p(.87,.5)}C${p(.87,.79)} ${p(.72,1)} ${p(.4,1)}L${p(0,1)}Z")`};
/* раскрыть элемент через D от размера s0 до полного экрана */
function dOpen(el,x,y,s0=0,ms=950){
  if(calm){el.style.clipPath='';return Promise.resolve()}
  const to=3.1*Math.max(innerWidth,innerHeight), id=el._d=(el._d||0)+1;
  return new Promise(done=>{const t0=performance.now();
    const f=now=>{if(el._d!==id)return done();const t=clamp((now-t0)/ms,0,1);
      if(t<1){el.style.clipPath=dPath(x,y,s0+(to-s0)*ease(t)*ease(t)**.4);requestAnimationFrame(f)}else{el.style.clipPath='';done()}};
    f(t0)});
}

/* ---------- первый экран ---------- */
const layers=LEADS.map((c,k)=>{const d=document.createElement('div');d.className='screen';d.innerHTML='<i></i>';screens.append(d);
  const load=()=>{d.firstChild.style.backgroundImage=`url(${hero(c)})`};k<2?load():setTimeout(load,1200);return d});
names.innerHTML=LEADS.map((c,k)=>`<li style="--n:${k}"><a href="#case=${esc(CASES[c].id)}" data-k="${k}">${esc(CASES[c].t)}</a></li>`).join('');
const links=$$('a',names);
let active=-1,z=1;
function show(k,s0=0,at){
  if(k===active)return; active=k;
  links.forEach((a,j)=>a.classList.toggle('on',j===k));
  const l=layers[k]; l.style.zIndex=++z; l.classList.add('on');
  const r=links[k].getBoundingClientRect(), x=innerWidth*(innerWidth>900?.64:.5), y=at??(innerWidth>900?clamp(r.top+r.height/2,0,innerHeight):innerHeight*.3);
  dOpen(l,x,y,s0).then(()=>{if(active===k)layers.forEach((o,j)=>j!==k&&o.classList.remove('on'))});
  if(!calm)l.firstChild.animate([{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:1700,easing:'cubic-bezier(.2,.8,.2,1)'});
  const c=CASES[LEADS[k]];
  cap.innerHTML=`<p>${esc(c.d[0].toUpperCase()+c.d.slice(1))}<br><span style="color:#c9c9c5">${esc(c.x)}</span></p><a href="#case=${esc(c.id)}">Смотреть кейс</a>`;
}
/* вступление: D-окно с первым кейсом, потом во весь экран */
if(calm||scrollY>10){show(0)}else{
  document.body.classList.add('intro');
  const l=layers[0],x=innerWidth*(innerWidth>900?.64:.5),y=innerHeight*(innerWidth>900?.5:.32),s=Math.min(innerHeight*.56,innerWidth*.7);
  l.classList.add('on');l.style.clipPath=dPath(x,y,s);
  l.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});
  setTimeout(()=>{if(active<0)show(0,s,y)},950);
}
/* прокрутка листает кейсы, наведение показывает сразу */
let hoverLock=0;
addEventListener('scroll',()=>{
  if(document.body.classList.contains('locked'))return;
  if(active<0||performance.now()<hoverLock)return;
  const p=clamp(scrollY/(reel.offsetHeight-innerHeight),0,.999);
  show(Math.floor(p*LEADS.length));
},{passive:true});
if(fine)links.forEach((a,k)=>a.addEventListener('pointerenter',()=>{if(active<0)return;hoverLock=performance.now()+350;show(k)}));
links.forEach((a,k)=>a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))show(k)}));

/* курсор «Смотреть» и лёгкий сдвиг кадра за мышью */
let mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my;
if(fine){
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;
    const t=e.target;
    const overStage=t.closest?.('.stage')&&mx>innerWidth*.46&&!t.closest('a');
    cur.classList.toggle('on',!!(overStage||t.closest?.('.c-next'))&&!order.open);
  });
  document.addEventListener('pointerleave',()=>cur.classList.remove('on'));
  (function loop(){cx=lerp(cx,mx,.16);cy=lerp(cy,my,.16);
    cur.style.transform=`translate(${cx}px,${cy}px)`;
    const pw=peek.offsetWidth,ph=peek.offsetHeight;
    peek.style.transform=`translate(${clamp(cx+40,0,innerWidth-pw-20)}px,${clamp(cy-ph/2,80,innerHeight-ph-20)}px)`;
    if(!calm)screens.style.transform=`translate(${(.5-cx/innerWidth)*18}px,${(.5-cy/innerHeight)*12}px)`;
    requestAnimationFrame(loop)})();
  stage.addEventListener('click',e=>{if(!e.target.closest('a')&&e.clientX>innerWidth*.46&&active>=0)goCase(CASES[LEADS[active]])});
}

/* ---------- все работы ---------- */
let who='',full=false;
$('#who').innerHTML=WHO.map(w=>`<button data-g="${w.g}" aria-pressed="false">${w.q}</button>`).join('');
function rows(){
  const all=who?CASES.filter(c=>c.g===who):CASES, list=who||full?all:all.slice(0,12);
  $('#found').textContent=who?`${WHO.find(w=>w.g===who).q}: ${works(all.length)}`:`Всего ${works(all.length)}`;
  $('#rows').innerHTML=list.map((c,n)=>`<li class="row" style="--n:${Math.min(n,16)}"><a href="#case=${esc(c.id)}" data-i="${c.i}"><img src="${thumb(c.i)}" alt="" loading="lazy"><b>${esc(c.t)}</b><span>${esc(c.d)}</span><em>${esc(c.tags.slice(0,3).join(', '))}</em></a></li>`).join('');
  $('#more').hidden=!(all.length>list.length);$('#more').textContent=`Показать ещё ${works(all.length-list.length)}`;
}
rows();
$('#more').onclick=()=>{full=true;rows()};
$('#who').onclick=e=>{const b=e.target.closest('button');if(!b)return;who=who===b.dataset.g?'':b.dataset.g;$$('#who button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.g===who));rows()};
if(fine){let pi=-1;
  $('#rows').addEventListener('pointerover',e=>{const a=e.target.closest('a');if(!a||a.dataset.i===pi)return;pi=a.dataset.i;peek.classList.add('on');
    peek.insertAdjacentHTML('beforeend',`<img src="${thumb(+pi)}" alt="">`);while(peek.children.length>2)peek.firstChild.remove()});
  $('#rows').addEventListener('pointerleave',()=>{peek.classList.remove('on');pi=-1});
}

/* ---------- услуги ---------- */
$('#panels').innerHTML=SERVICES.map((s,k)=>`<div class="pan${k?'':' on'}" tabindex="0" role="group" aria-label="${s.t}"><img src="${hero(s.c)}" alt="" loading="lazy"><div class="pan-in"><h3>${s.t}</h3><ul>${s.i.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`).join('');
$$('.pan').forEach(p=>['pointerenter','focus','click'].forEach(ev=>p.addEventListener(ev,()=>$$('.pan').forEach(o=>o.classList.toggle('on',o===p)))));

/* ---------- страница кейса ---------- */
const nextOf=c=>{const k=LEADS.indexOf(c.i);if(k>=0)return CASES[LEADS[(k+1)%LEADS.length]];const s=CASES.filter(o=>o.g===c.g);return s[(s.indexOf(c)+1)%s.length]};
function caseHtml(c){
  const n=nextOf(c),did=c.x||`${c.t}: ${c.d}.`;
  return `<button class="c-x" aria-label="Закрыть кейс">✕</button>
  <header class="c-hero${c.h?'':' side'}"><div class="c-img" style="background-image:url(${hero(c.i)})"></div>
    <div class="c-hero-in"><h2>${esc(c.t)}</h2><p>${esc(c.d[0].toUpperCase()+c.d.slice(1))}</p></div></header>
  <section class="c-facts">
    <div class="c-did"><h3>Что сделали</h3><p>${esc(did)}</p>${c.tags.length?`<ul>${c.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${c.url?`<a class="btn c-link" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть сайт</a>`:''}</div>
    <div class="c-res"><h3>Результат</h3><p>Место для цифр: заявки, брони, позиции в поиске. На нынешнем сайте их нет, нужны ваши данные.</p></div>
  </section>
  ${c.i===0?BADEN.map(f=>`<section class="c-feat"><div><h3>${f.t}</h3><p>${f.x}</p></div><img src="${M}baden/${f.k}.webp" alt="${f.t}" loading="lazy"></section>`).join(''):''}
  <section class="c-site"><div class="c-site-in"><div><h3>${c.i===0?'Проект целиком':'Как выглядит'}</h3><p>Крутите дальше, страница внутри окна прокрутится сама.</p><div class="c-bar"><i></i></div></div><div class="c-win"><img src="${long(c.i)}" alt="Страница проекта «${esc(c.t)}» целиком"></div></div></section>
  <a class="c-next" href="#case=${esc(n.id)}"><div class="c-img" style="background-image:url(${hero(n.i)})"></div><div><span>Следующий кейс</span><h2>${esc(n.t)}</h2></div></a>`;
}
let opened=null,backTo=null;
function wire(){
  $('.c-x',caseEl).onclick=leaveCase;
  const site=$('.c-site',caseEl),win=$('.c-win',caseEl),img=$('img',win),bar=$('.c-bar i',caseEl),next=$('.c-next',caseEl),nimg=$('.c-img',next);
  const upd=()=>{const r=site.getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight),0,1);
    img.style.transform=`translateY(${-p*Math.max(0,img.offsetHeight-win.offsetHeight)}px)`;bar.style.transform=`scaleX(${p})`;
    const q=clamp(1-next.getBoundingClientRect().top/innerHeight,0,1), box=nimg.getBoundingClientRect();
    if(!next._go)nimg.style.clipPath=calm?'':dPath(box.width*.58,box.height*.5,innerHeight*(.25+.5*q))};
  caseEl.onscroll=upd;img.onload=upd;upd();
  next.onclick=e=>{e.preventDefault();if(next._go)return;next._go=1;cur.classList.remove('on');
    const id=decodeURIComponent(next.hash.slice(6)),b=nimg.getBoundingClientRect();
    caseEl.scrollTo({top:caseEl.scrollHeight,behavior:calm?'auto':'smooth'});
    $('div:last-child',next).animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});
    dOpen(nimg,b.width*.58,b.height*.5,innerHeight*.75,1000).then(()=>goCase(byId(id)))};
}
function openCase(c,direct){
  const from=opened;opened=c;
  const wasList=!from&&document.activeElement;if(!from)backTo=wasList;
  caseEl.innerHTML=caseHtml(c);caseEl.hidden=false;caseEl.scrollTop=0;caseEl.classList.add('ui-off');
  document.body.classList.add('locked');peek.classList.remove('on');cur.classList.remove('on');
  wire();
  const same=c.i===LEADS[active]&&scrollY<reel.offsetHeight-innerHeight/2;
  const seamless=from||same;
  if(!direct&&!seamless)dOpen(caseEl,mx,my,0,900);
  requestAnimationFrame(()=>requestAnimationFrame(()=>caseEl.classList.remove('ui-off')));
  if(!calm&&!direct)$('.c-hero h2',caseEl).animate([{transform:'translateY(60%)'},{transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});
  caseEl.focus({preventScroll:true});
}
function closeCase(){
  if(!opened)return;opened=null;document.body.classList.remove('locked');
  const end=()=>{if(!opened){caseEl.hidden=true;caseEl.innerHTML=''}};
  calm?end():caseEl.animate([{opacity:1},{opacity:0,transform:'translateY(40px)'}],{duration:320,easing:'ease-in'}).onfinish=end;
  backTo?.focus?.({preventScroll:true});
}
addEventListener('hashchange',()=>{const c=hashCase();c?openCase(c):closeCase()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!order.open)leaveCase()});
$('.logo').onclick=e=>{e.preventDefault();if(opened)leaveCase();scrollTo({top:0})};
$$('.nav a').forEach(a=>a.addEventListener('click',e=>{if(opened){e.preventDefault();leaveCase();$(a.getAttribute('href')).scrollIntoView()}}));
if(hashCase())openCase(hashCase(),true);
