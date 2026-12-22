/* Вариант 3: поле, которое можно таскать; ответ «Кто вы?» пересобирает его */
const field=$('#field'),world=$('#world'),ask=$('#ask'),body=document.body;
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const small=()=>innerWidth<=900;
const GAP=6;let TW=300,TH=169;
const sizes=()=>{TW=small()?196:300;TH=small()?110:169};sizes();

/* ---------- плитки ---------- */
const PULL=[0,2,1,8,52,3,54,18,59,4,47,39];
const cases=[...PULL,...CASES.map(c=>c.i).filter(i=>!PULL.includes(i))].map(i=>({c:CASES[i]}));
const texts=[{t:SERVICES[0].t,s:'Что входит',o:0},{t:SERVICES[1].t,s:'Что входит',o:1},{w:1,t:'Работаем по всей России',s:'Контакты',o:'c'},{t:SERVICES[2].t,s:'Что входит',o:2},{t:SERVICES[3].t,s:'Доставка еды — от 4 500 ₽ в месяц',o:3},{w:1,t:'Пять шагов до запуска',s:'Как работаем',o:'s'}];
const cta={y:1,t:'Нужен похожий проект?',s:'Обсудить'};
for(const o of cases){const a=document.createElement('a');a.className='tile';a.href='#case='+encodeURIComponent(o.c.id);a.draggable=false;a.innerHTML=`<img src="${thumb(o.c.i)}" alt="" draggable="false"><b>${esc(o.c.t)}</b>`;o.e=a}
for(const o of [...texts,cta]){const b=document.createElement('button');b.className='tile txt'+(o.w?' white':o.y?' y':'');b.innerHTML=`<strong>${o.t}</strong><span>${o.s}</span>`;o.e=b;b.onclick=()=>o.y?openOrder(who?`Мы: ${who.q.toLowerCase()}. Нужен похожий проект.`:''):openInfo(o.o)}
/* порядок в разметке = порядок обхода с клавиатуры */
world.append(cta.e,...cases.map(o=>o.e),...texts.map(o=>o.e));

/* ---------- камера ---------- */
const cam={x:0,y:0,z:1,tx:0,ty:0,tz:1,vx:0,vy:0};let ext={x:800,y:500},asking=true,who=null,hitN=0,moving=0;
let near=null,par={x:0,y:0,cx:0,cy:0};
function frame(){requestAnimationFrame(frame);
  if(!drag){cam.tx+=cam.vx;cam.ty+=cam.vy;cam.vx*=.93;cam.vy*=.93;
    const ex=Math.max(0,ext.x-innerWidth/cam.tz*.28),ey=Math.max(0,ext.y-innerHeight/cam.tz*.24);
    cam.tx=lerp(cam.tx,clamp(cam.tx,-ex,ex),.14);cam.ty=lerp(cam.ty,clamp(cam.ty,-ey,ey),.14)}
  const k=calm?1:drag?.5:.11;cam.x=lerp(cam.x,cam.tx,k);cam.y=lerp(cam.y,cam.ty,k);cam.z=lerp(cam.z,cam.tz,k);
  par.cx=lerp(par.cx,asking?par.x:0,.06);par.cy=lerp(par.cy,asking?par.y:0,.06);
  const m=Math.abs(cam.x-cam.tx)+Math.abs(cam.y-cam.ty)+Math.abs(cam.z-cam.tz)*400+Math.abs(par.cx-par.x*asking)+Math.abs(par.cy-par.y*asking)>.4;
  if(m!==moving){moving=m;field.classList.toggle('moving',m)}
  /* на телефоне наведения нет: цвет и подпись получает плитка в центре экрана */
  if(!fine){let b=null,bd=1e9;if(!asking)for(const o of cases){const d=Math.hypot(o.x-cam.x,o.y-cam.y);if(d<bd){bd=d;b=o}}if(b!==near){near?.e.classList.remove('near');b?.e.classList.add('near');near=b}}
  world.style.transform=`scale(${cam.z}) translate(${-cam.x+par.cx}px,${-cam.y+par.cy}px)`}
function zoomAt(f,px=innerWidth/2,py=innerHeight/2){const z=clamp(cam.tz*f,small()?.55:.42,small()?2.2:2);const dx=px-innerWidth/2,dy=py-innerHeight/2;
  cam.tx+=dx/cam.tz-dx/z;cam.ty+=dy/cam.tz-dy/z;cam.tz=z}

/* раскладка: места ближе к центру достаются тому, кто важнее */
function cells(n,hole){
  const asp=clamp(innerWidth/innerHeight,.5,1.9),out=[];
  for(let c=-12;c<=12;c++)for(let r=-14;r<=14;r++){const x=c*(TW+GAP),y=(r+(c%2?.5:0))*(TH+GAP);
    if(hole&&Math.abs(x)<hole.w/2+TW/2&&Math.abs(y)<hole.h/2+TH/2)continue;
    out.push({x,y,d:Math.hypot(x/asp,y)+Math.abs(c)*.01})}
  return out.sort((a,b)=>a.d-b.d).slice(0,n);
}
function put(list,hole,quick){
  const cs=cells(list.length,hole);
  list.forEach((o,k)=>{const {x,y}=cs[k];o.x=x;o.y=y;o.e.style.transitionDelay=quick||calm?'0s':Math.min(k*9,620)+'ms';o.e.style.transform=`translate(${x}px,${y}px)`});
  setTimeout(()=>list.forEach(o=>o.e.style.transitionDelay=''),1700);
  return cs;
}
function spread(main,extra,step){const out=[...main];extra.forEach((t,k)=>out.splice(Math.min(out.length,step*(k+1)+k),0,t));return out}
function layAsk(quick){
  const z=small()?.8:clamp(innerWidth/1700,.7,1);cam.tx=cam.ty=cam.vx=cam.vy=0;cam.tz=z;
  const r=ask.getBoundingClientRect(),s=ask.offsetWidth/r.width||1;
  const hw=small()?r.width*s:Math.min(ask.offsetWidth,1000),hh=ask.offsetHeight;
  cta.e.style.opacity=0;cta.e.style.pointerEvents='none';cta.e.tabIndex=-1;
  put([...spread(cases,texts,9),cta],{w:(hw+30)/z,h:(hh+34)/z},quick);ext={x:0,y:0};
}
function layField(quick,keep){
  const hit=who?cases.filter(o=>o.c.g===who.g):[],rest=who?cases.filter(o=>o.c.g!==who.g):cases;hitN=hit.length;
  cases.forEach(o=>o.e.classList.toggle('hit',!!who&&o.c.g===who.g));field.classList.toggle('filtered',!!who);
  cta.e.style.opacity='';cta.e.style.pointerEvents='';cta.e.tabIndex=0;
  const all=who?[...hit,cta,...spread(rest,texts,6)]:spread(cases,[...texts.slice(0,3),cta,...texts.slice(3)],6);
  const cs=put(all,null,quick);
  ext={x:Math.max(...cs.map(c=>Math.abs(c.x))),y:Math.max(...cs.map(c=>Math.abs(c.y)))};
  if(keep)return;
  const vis=cs.slice(0,who?hit.length+1:small()?9:23),bw=2*Math.max(...vis.map(c=>Math.abs(c.x)))+TW,bh=2*Math.max(...vis.map(c=>Math.abs(c.y)))+TH;
  cam.vx=cam.vy=cam.tx=0;cam.ty=0;cam.tz=clamp(Math.min(innerWidth*.94/bw,(innerHeight-170)/bh),small()?.9:.72,small()?1.5:1.45);
}
function answer(w,quick){who=w;asking=false;body.classList.remove('asking');
  $('#ans').textContent=w?`${w.q}: ${works(cases.filter(o=>o.c.g===w.g).length)}`:`Все работы: ${CASES.length}`;layField(quick);drawList()}
function askAgain(){asking=true;who=null;setList(false);body.classList.add('asking');field.classList.remove('filtered');cases.forEach(o=>o.e.classList.remove('hit'));layAsk();setTimeout(()=>$('#opts button').focus({preventScroll:true}),500)}
$('#opts').innerHTML=WHO.map((w,k)=>`<button data-k="${k}">${w.q}</button>`).join('')+'<button class="all">Просто посмотреть</button>';
$('#opts').onclick=e=>{const b=e.target.closest('button');if(b)answer(b.dataset.k?WHO[b.dataset.k]:null)};
$('#again').onclick=askAgain;
/* при наведении на ответ подходящие плитки уже загораются */
if(fine)$$('#opts button[data-k]').forEach(b=>{b.onmouseenter=()=>cases.forEach(o=>o.e.classList.toggle('hit',o.c.g===WHO[b.dataset.k].g));b.onmouseleave=()=>asking&&cases.forEach(o=>o.e.classList.remove('hit'))});

/* ---------- мышь, палец, колесо, клавиши ---------- */
let drag=null,dragged=false;const pts=new Map();
field.addEventListener('pointerdown',e=>{if(asking||e.button)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});dragged=false;cam.vx=cam.vy=0;drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:e.timeStamp};if(pts.size===2){const [a,b]=[...pts.values()];drag.pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
addEventListener('pointermove',e=>{
  if(asking&&fine){par.x=(innerWidth/2-e.clientX)*.018;par.y=(innerHeight/2-e.clientY)*.018}
  if(!drag||!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt(d/drag.pinch,(a.x+b.x)/2,(a.y+b.y)/2);drag.pinch=d;dragged=true;return}
  if(!dragged&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<7)return;
  if(!dragged){dragged=true;field.classList.add('grab')}
  const dx=(e.clientX-drag.x)/cam.tz,dy=(e.clientY-drag.y)/cam.tz;cam.tx-=dx;cam.ty-=dy;const dt=Math.max(8,e.timeStamp-drag.t);cam.vx=clamp(lerp(cam.vx,-dx*16/dt,.5),-26,26);cam.vy=clamp(lerp(cam.vy,-dy*16/dt,.5),-26,26);drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp});
const up=e=>{if(!pts.delete(e.pointerId))return;if(pts.size){const p=[...pts.values()][0];drag={...drag,x:p.x,y:p.y};return}if(drag&&e.timeStamp-drag.t>90||calm)cam.vx=cam.vy=0;drag=null;field.classList.remove('grab')};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
field.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopPropagation();dragged=false}},true);
field.addEventListener('wheel',e=>{e.preventDefault();if(asking)return;if(e.ctrlKey||e.metaKey)zoomAt(Math.exp(-e.deltaY*.008),e.clientX,e.clientY);else{cam.vx=cam.vy=0;cam.tx+=e.deltaX/cam.tz;cam.ty+=e.deltaY/cam.tz}},{passive:false});
$('#zi').onclick=()=>zoomAt(1.35);$('#zo').onclick=()=>zoomAt(1/1.35);
field.addEventListener('scroll',()=>{field.scrollLeft=field.scrollTop=0});
world.addEventListener('focusin',e=>{if(asking||!e.target.matches(':focus-visible'))return;const o=[...cases,...texts,cta].find(o=>o.e===e.target);if(o){cam.vx=cam.vy=0;cam.tx=o.x;cam.ty=o.y}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!order.open){if(!$('#info').hidden)closeInfo();else if(opened)leaveCase();return}
  if(asking||opened||order.open||!$('#info').hidden||body.classList.contains('listing'))return;const s=160/cam.tz;
  if(e.key==='ArrowLeft')cam.tx-=s;else if(e.key==='ArrowRight')cam.tx+=s;else if(e.key==='ArrowUp')cam.ty-=s;else if(e.key==='ArrowDown')cam.ty+=s;else if(e.key==='+'||e.key==='=')zoomAt(1.25);else if(e.key==='-')zoomAt(.8)});

/* видео оживает под курсором */
if(fine&&!calm)cases.filter(o=>o.c.v).forEach(o=>{let v;o.e.addEventListener('mouseenter',()=>{v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=vid(o.c.i);v.style.cssText='filter:none;opacity:0';v.oncanplay=()=>v.style.opacity=1;$('img',o.e).after(v);v.play().catch(()=>{})});o.e.addEventListener('mouseleave',()=>{v?.remove();v=null})});

/* ---------- списком ---------- */
const list=$('#list'),mode=$('#mode');
function drawList(){const s=who?cases.filter(o=>o.c.g===who.g):cases;list.innerHTML=s.map(({c})=>`<a class="li" href="#case=${encodeURIComponent(c.id)}"><img src="${thumb(c.i)}" alt="" loading="lazy"><b>${esc(c.t)}</b><span>${esc(cap1(c.d))}</span></a>`).join('')}
function setList(on){list.hidden=!on;body.classList.toggle('listing',on);mode.setAttribute('aria-pressed',on);mode.textContent=on?'Полем':'Списком';field.inert=on}
mode.onclick=()=>{setList(list.hidden);list.scrollTop=0};

/* ---------- услуги и контакты ---------- */
const info=$('#info');let infoBack=null;
info.innerHTML=`<button class="x" aria-label="Закрыть">✕</button><h2>Услуги</h2>${SERVICES.map(s=>`<details><summary>${s.t}</summary><ul>${s.i.map(x=>`<li>${x}</li>`).join('')}</ul></details>`).join('')}
 <h2 id="i-s">Как работаем</h2><ol>${STEPS.map((s,n)=>`<li><b>${n+1}. ${s.t}</b><p>${s.x}</p></li>`).join('')}</ol>
 <h2 id="i-c">Контакты</h2><a class="ph" href="tel:+79678663526">+7 967 866-35-26</a><a class="ph" href="mailto:info@dolinger-web.ru">info@dolinger-web.ru</a><p style="margin-top:12px">Работаем по всей России</p><a class="q" href="../index.html">К трём вариантам</a>`;
function openInfo(w){infoBack=document.activeElement;info.hidden=false;info.scrollTop=0;$$('details',info).forEach((d,k)=>d.open=k===w);if(w==='s'||w==='c')$('#i-'+w).scrollIntoView();info.focus({preventScroll:true})}
function closeInfo(){info.hidden=true;infoBack?.focus({preventScroll:true})}
$('.x',info).onclick=closeInfo;$('#about').onclick=()=>openInfo(0);
document.addEventListener('pointerdown',e=>{if(!info.hidden&&!info.contains(e.target))closeInfo()});

/* ---------- кейс: плитка разворачивается, следующий — соседняя плитка ---------- */
const caseEl=$('#case'),MARK={menu:.302,filter:.38,booking:.476,mobile:.536,promo:.824,booklet:.905};let opened=null,busy=0;
const ob=c=>cases.find(o=>o.c===c);
const nextOf=c=>{const s=(who&&who.g===c.g?cases.filter(o=>o.c.g===who.g):cases).map(o=>o.c);return s[(s.indexOf(c)+1)%s.length]};
/* где плитка окажется, когда камера доедет */
const rectOf=o=>{if(!list.hidden){const a=[...list.children].find(e=>e.hash==='#case='+encodeURIComponent(o.c.id));if(a)return $('img',a).getBoundingClientRect()}
  const w=TW*cam.z,h=TH*cam.z;return{left:innerWidth/2+(o.x-cam.x)*cam.z-w/2,top:innerHeight/2+(o.y-cam.y)*cam.z-h/2,width:w,height:h}};
const target=()=>small()?{left:0,top:0,width:innerWidth,height:innerHeight}:(l=>({left:l,top:0,width:innerWidth-l,height:innerHeight}))(Math.max(360,innerWidth*.42));
const kf=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
function fly(c,a,b,ms){const f=document.createElement('div');f.className='fly';f.style.backgroundImage=`url(${thumb(c.i)})`;body.append(f);Object.assign(f.style,kf(b));const an=f.animate([kf(a),kf(b)],{duration:ms,easing:'cubic-bezier(.65,0,.15,1)'});return an.finished.then(()=>f)}
function fill(c){const n=nextOf(c),marks=c.i===0?Object.keys(MARK).map(k=>({...BADEN.find(b=>b.k===k),at:MARK[k]})):[];
  caseEl.innerHTML=`<div class="c-l"><div class="c-bar"><button class="back">← К полю</button></div>
   <h2${c.t.length>13?' class="lg"':''}>${esc(c.t)}</h2><p class="d">${esc(cap1(c.d))}</p>
   <div><h3>Что сделали</h3><p>${esc(c.x||cap1(c.d)+'.')}</p>${c.tags.length?`<ul class="tags">${c.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div>
   ${marks.length?`<div><h3>Показать на странице</h3><ul class="marks">${marks.map(m=>`<li><button>${m.t}</button><p>${m.x}</p></li>`).join('')}</ul></div>`:''}
   <div class="c-two"><p class="need"><b>Задача</b>Одна-две фразы от вас: с чем пришёл клиент.</p><p class="need"><b>Результат</b>Место для цифр: заявки, брони, позиции.</p></div>
   <div class="c-go">${c.url?`<a href="${esc(c.url)}" target="_blank" rel="noopener">Открыть сайт</a>`:''}<button class="nx">Дальше: ${esc(n.t)}</button></div></div>
   <div class="c-r" tabindex="0" aria-label="Страница проекта целиком"><img src="${long(c.i)}" alt="Страница проекта «${esc(c.t)}» целиком"></div>`;
  $('.back',caseEl).onclick=leaveCase;$('.nx',caseEl).onclick=()=>goCase(n);
  const R=$('.c-r',caseEl),im=$('img',R),lis=$$('.marks li',caseEl),sc=()=>small()?caseEl:R;
  const base=()=>small()?R.offsetTop:0;
  lis.forEach((li,k)=>$('button',li).onclick=()=>sc().scrollTo({top:base()+marks[k].at*im.offsetHeight-(small()?70:20),behavior:calm?'auto':'smooth'}));
  if(marks.length&&!small())R.onscroll=()=>{const p=(R.scrollTop+R.clientHeight*.35)/im.offsetHeight;let on=-1;marks.forEach((m,k)=>{if(p>=m.at)on=k});if(R.scrollTop+R.clientHeight>im.offsetHeight-8)on=marks.length-1;lis.forEach((li,k)=>{li.classList.toggle('on',k===on);$('button',li).classList.toggle('on',k===on)})};
}
function show(c,anim){fill(c);caseEl.className='case'+(anim?' in':'');caseEl.hidden=false;caseEl.scrollTop=0;field.inert=true;caseEl.focus({preventScroll:true})}
const settle=()=>new Promise(r=>{const t0=performance.now();(function f(){Math.abs(cam.x-cam.tx)+Math.abs(cam.y-cam.ty)<3&&Math.abs(cam.z-cam.tz)<.01||performance.now()-t0>1300?r():requestAnimationFrame(f)})()});
async function openCase(c,direct){const id=++busy,prev=opened;opened=c;const o=ob(c);
  if(direct||calm){show(c,false);return}
  if(prev){caseEl.classList.add('out');const p=ob(prev);(await fly(prev,target(),rectOf(p),520)).remove();if(id!==busy)return;caseEl.hidden=true;cam.vx=cam.vy=0;cam.tx=o.x;cam.ty=o.y;if(list.hidden)await settle();if(id!==busy)return}
  const f=await fly(c,rectOf(o),target(),620);if(id===busy)show(c,true);setTimeout(()=>f.remove(),480)}
async function closeCase(){if(!opened)return;const id=++busy,c=opened,o=ob(c);opened=null;field.inert=!list.hidden;
  if(calm||caseEl.hidden){caseEl.hidden=true;caseEl.innerHTML='';return}
  caseEl.classList.add('out');cam.vx=cam.vy=0;const r=rectOf(o);
  if(list.hidden&&(r.left<0||r.top<0||r.left+r.width>innerWidth||r.top+r.height>innerHeight)){cam.tx=cam.x=o.x;cam.ty=cam.y=o.y}
  const f=await fly(c,target(),rectOf(o),560);f.remove();if(id!==busy)return;caseEl.hidden=true;caseEl.innerHTML='';o.e.focus({preventScroll:true})}
addEventListener('hashchange',()=>{const c=hashCase();if(c){if(c!==opened)openCase(c)}else closeCase()});
$('.logo').onclick=e=>{e.preventDefault();askAgain()};

/* ---------- старт ---------- */
let rt,lw=innerWidth;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(small()&&innerWidth===lw)return;lw=innerWidth;sizes();asking?layAsk(true):layField(true)},180)});
const direct=hashCase();
if(direct){answer(null,true);cam.tx=cam.x=ob(direct).x;cam.ty=cam.y=ob(direct).y;openCase(direct,true)}
else{ /* плитки разлетаются из центра и освобождают место вопросу */
  world.style.opacity=0;const go=()=>{[...cases,...texts,cta].forEach(o=>{o.e.style.transition='none';o.e.style.transform='translate(0,0) scale(.3)'});world.offsetWidth;[...cases,...texts,cta].forEach(o=>o.e.style.transition='');world.style.opacity=1;layAsk()};
  (document.fonts?.ready||Promise.resolve()).then(()=>calm?(world.style.opacity=1,layAsk(true)):go())}
requestAnimationFrame(frame);
