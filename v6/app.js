/* Вариант «Одна строка»: весь сайт — одна фраза. Слова выбираются, под ними перестраиваются живые окна с работами. */
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'', txt=c=>c.tags.join()+' '+c.x;
const SLOTS={
  what:[{k:'site',t:'сайт',m:c=>c.i!==11},{k:'shop',t:'интернет-магазин',m:c=>/Интернет-магазин/.test(txt(c))},{k:'land',t:'лендинг',m:c=>/Landing|лендинг/i.test(txt(c))},{k:'cat',t:'каталог',m:c=>/каталог/i.test(txt(c))},{k:'app',t:'приложение',m:c=>/приложени/i.test(txt(c))}],
  whom:[{k:'',t:'любого бизнеса',m:()=>true},...[['rest','отеля'],['food','ресторана'],['med','клиники'],['prom','завода'],['auto','автокомпании'],['shop','магазина'],['serv','сферы услуг'],['media','медиа и культуры']].map(([k,t])=>({k,t,m:c=>c.g===k}))],
  plus:[{k:'',t:'под ключ',m:()=>true},{k:'book',t:'с бронированием',m:c=>/бронирован/i.test(txt(c))},{k:'seo',t:'с продвижением',m:c=>/Продвижени|SEO|реклам/i.test(txt(c))},{k:'int',t:'с интеграциями',m:c=>/Интеграци|Парсер|1С/i.test(txt(c))},{k:'d3',t:'с 3D-туром',m:c=>/3D/i.test(txt(c))},{k:'sty',t:'с фирменным стилем',m:c=>/логотип|фирменн/i.test(txt(c))},{k:'sup',t:'с поддержкой',m:c=>/Поддержка/.test(txt(c))}]
};
const NAME={what:'Что нужно',whom:'Для кого',plus:'Что добавить'};
const st={what:0,whom:1,plus:1}, extra=new Set();
const FIRST=[0,54,1,52,8,3,18,20,40,10,59,2];                       /* сильные работы показываем первыми */
const score=c=>{const k=FIRST.indexOf(c.i);return k<0?100+c.i:k};
const find=(s=st)=>CASES.filter(c=>SLOTS.what[s.what].m(c)&&SLOTS.whom[s.whom].m(c)&&SLOTS.plus[s.plus].m(c)).sort((a,b)=>score(a)-score(b));
/* точного совпадения может не быть: заявку не ломаем, показываем самое близкое */
const near=()=>{let l=find();if(l.length)return{l,exact:true};for(const r of [{plus:0},{what:0},{what:0,plus:0},{whom:0},{}]){l=find({...st,...r});if(l.length)return{l,exact:false}}return{l:find({what:0,whom:0,plus:0}),exact:false}};
const need=()=>SLOTS.what[st.what].k==='app'?'Нужно':'Нужен';
const phrase=()=>`${need()} ${SLOTS.what[st.what].t} для ${SLOTS.whom[st.whom].t} ${SLOTS.plus[st.plus].t}`;
const full=()=>phrase()+(extra.size?'. Ещё: '+[...extra].join(', '):'')+'.';
const host=c=>{try{const h=new URL(c.url).hostname.replace(/^www\./,'');return /xn--/.test(h)?'':h}catch(e){return''}};

/* ---------- фраза ---------- */
const slot=k=>`<button type="button" class="slot" data-s="${k}" aria-haspopup="listbox" aria-expanded="false" aria-label="${NAME[k]}: ${SLOTS[k][st[k]].t}">${SLOTS[k][st[k]].t}</button>`;
const sayHtml=()=>`<span class="need">${need()}</span> ${slot('what')} для ${slot('whom')} ${slot('plus')}`;
$('#say').innerHTML=sayHtml()+'<span class="caret"></span>';$('#sayEnd').innerHTML=sayHtml()+'.';
const zones=[$('#say'),$('#sayEnd')];
let typing=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* слово стирается и набирается заново */
async function retype(k){
  const id=++typing,t=SLOTS[k][st[k]].t,b=$(`#say [data-s=${k}]`),c=$('#say .caret');
  $$('.need').forEach(n=>n.textContent=need());
  zones.forEach(z=>{const e=$(`[data-s=${k}]`,z);e.setAttribute('aria-label',`${NAME[k]}: ${t}`);if(z.id!=='say')e.textContent=t});
  if(calm){b.textContent=t;return}
  b.after(c);b.classList.add('typing');let s=b.textContent;
  while(s&&!t.startsWith(s)){s=s.slice(0,-1);b.textContent=s||'​';await sleep(20);if(id!==typing)break}
  while(s.length<t.length&&id===typing){s=t.slice(0,s.length+1);b.textContent=s;await sleep(34)}
  b.textContent=SLOTS[k][st[k]].t;b.classList.remove('typing');
}
async function set(k,i){
  if(st[k]===i)return;st[k]=i;sync();const p=retype(k);await sleep(calm?0:260);desk();await p;
  $('#say').append($('#say .caret'));
}
function sync(){
  const {l,exact}=near(),n=l.length;$('#count').textContent=exact?`${n} ${plural(n,'похожая работа','похожие работы','похожих работ')}`:'Точно такого ещё не делали. Ниже самое близкое';
  $('#barT').textContent=phrase()+(extra.size?` + ${extra.size}`:'');grid();
}

/* ---------- список слов ---------- */
const pop=$('#pop');let popFor=null;
function openPop(b){
  stopDemo();const k=b.dataset.s;if(popFor===b)return closePop();closePop();popFor=b;b.setAttribute('aria-expanded',true);
  pop.setAttribute('aria-label',NAME[k]);
  pop.innerHTML=SLOTS[k].map((o,i)=>{const n=find({...st,[k]:i}).length;return `<button role="option" data-i="${i}" aria-selected="${i===st[k]}">${o.t}<span>${n||''}</span></button>`}).join('');
  pop.hidden=false;const r=b.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,up=r.bottom+h+16>innerHeight&&r.top>h+16;
  pop.style.left=clamp(r.left,12,innerWidth-w-12)+'px';pop.style.top=(up?r.top-h-10:r.bottom+10)+scrollY+'px';($('[aria-selected=true]',pop)||$('button',pop)).focus({preventScroll:true});
}
function closePop(back){if(!popFor)return;const b=popFor;popFor=null;pop.hidden=true;b.setAttribute('aria-expanded',false);if(back)b.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('.slot');if(b){openPop(b);return}const o=e.target.closest('#pop button');if(o){const k=popFor.dataset.s;closePop(true);set(k,+o.dataset.i);return}if(!e.target.closest('#pop'))closePop()});
pop.addEventListener('keydown',e=>{const l=$$('button',pop),i=l.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();l[(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length].focus()}else if(e.key==='Escape'){e.stopPropagation();closePop(true)}else if(e.key==='Tab')closePop()});

/* ---------- живые окна на первом экране ---------- */
const deskEl=$('#desk'),live=new Map();let zTop=5;
const R3={1:[[6,0,6,6]],2:[[6,0,3,6],[9,0,3,6]],3:[[6,0,3,6],[9,0,3,3],[9,3,3,3]],4:[[6,0,3,3],[9,0,3,3],[6,3,3,3],[9,3,3,3]],5:[[6,0,3,6],[9,0,3,2],[9,2,3,2],[9,4,3,2]]};
const plan=n=>innerWidth<=900?(n===1?[[0,0,12,4.4]]:n===2?[[0,0,12,3.2],[0,3.2,12,2.8]]:[[0,0,12,3.2],[0,3.2,6,2.8],[6,3.2,6,2.8]]):n===1?[[0,0,12,6]]:n>=5?[[0,0,6,6],...R3[4]]:[[0,0,6,6],...R3[n-1]];
const winHtml=c=>`<span class="url"><b>${esc(c.t)}</b>${esc(host(c))}</span><span class="view"><img src="${long(c.i)}" alt="" draggable="false"></span>`;
/* сколько прокручивать страницу внутри окна */
function run(w,on){const im=$('img',w),v=$('.view',w);if(!im||!im.naturalWidth||calm)return;
  const d=Math.round(Math.max(0,v.clientWidth*im.naturalHeight/im.naturalWidth-v.clientHeight));
  if(on&&w._run===d||!on&&!w._run)return;const from=new DOMMatrix(getComputedStyle(im).transform).m42;w._an?.cancel();w._run=on?d:0;
  if(!on){w._an=im.animate([{transform:`translateY(${from}px)`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});return}
  /* вниз с обычной скоростью чтения, внизу пауза, обратно быстрее */
  const t=Math.max(3,d/130)*1000,go=f=>{const an=w._an=im.animate([{transform:`translateY(${f}px)`},{transform:`translateY(${-d}px)`}],{duration:t*(1+f/(d||1))+1,delay:700,fill:'both'});
    an.onfinish=()=>{const up=w._an=im.animate([{transform:`translateY(${-d}px)`},{transform:'none'}],{duration:1800,delay:1500,easing:'cubic-bezier(.6,0,.2,1)',fill:'both'});up.onfinish=()=>go(0)}};go(Math.max(from,-d))}
function desk(){
  const n=innerWidth<=900?3:5,list=near().l.slice(0,n),boxes=plan(list.length),g=innerWidth<=900?10:16,W=deskEl.clientWidth,Hh=deskEl.clientHeight,cw=(W+g)/12,rh=(Hh+g)/6;
  const keep=new Set(list.map(c=>c.i));
  for(const [i,w] of live)if(!keep.has(i)){live.delete(i);w._gone=1;if(calm)w.remove();else w.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.9) translateY(26px)'}],{duration:320,easing:'ease-in',fill:'forwards'}).onfinish=()=>w.remove()}
  list.forEach((c,k)=>{const [x,y,w,h]=boxes[k],r={left:x*cw,top:y*rh,width:w*cw-g,height:h*rh-g};let e=live.get(c.i);
    if(!e){e=document.createElement('a');e.className='win';e.href='#case='+encodeURIComponent(c.id);e.innerHTML=winHtml(c);e.setAttribute('aria-label',`${c.t}, смотреть кейс`);deskEl.append(e);live.set(c.i,e);place(e,r);
      if(!calm)e.animate([{opacity:0,transform:'scale(.86) translateY(50px)'},{opacity:1,transform:'none'}],{duration:760,delay:90+k*70,easing:'cubic-bezier(.2,.9,.2,1)',fill:'backwards'});
      const im=$('img',e);im.onload=()=>{if(live.get(c.i)===e&&k===0)run(e,true)};wire(e)}
    else{const o=e.getBoundingClientRect(),p=deskEl.getBoundingClientRect();place(e,r);if(!calm)e.animate([{left:o.left-p.left+'px',top:o.top-p.top+'px',width:o.width+'px',height:o.height+'px'},{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'}],{duration:760,easing:'cubic-bezier(.3,0,.1,1)'})}
    e.style.zIndex=1;e._k=k;setTimeout(()=>{if(!e._gone)run(e,k===0||e.matches(':hover'))},800)});
  /* Tab идёт в том же порядке, что и окна */
  list.forEach(c=>deskEl.append(live.get(c.i)));
}
const place=(e,r)=>{for(const k in r)e.style[k]=r[k]+'px'};
/* окно можно взять и переставить */
function wire(e){
  let d=null;
  if(fine){e.addEventListener('pointerenter',()=>run(e,true));e.addEventListener('pointerleave',()=>{if(e._k)run(e,false)})}
  e.addEventListener('pointerdown',v=>{if(v.pointerType!=='mouse'||v.button)return;d={x:v.clientX,y:v.clientY,l:e.offsetLeft,t:e.offsetTop};e.setPointerCapture(v.pointerId);stopDemo()});
  e.addEventListener('pointermove',v=>{if(!d)return;const dx=v.clientX-d.x,dy=v.clientY-d.y;if(!d.m&&Math.hypot(dx,dy)<6)return;d.m=1;e.classList.add('drag');e.style.zIndex=++zTop;e.style.left=d.l+dx+'px';e.style.top=d.t+dy+'px'});
  const up=()=>{if(d?.m){e._drag=1;setTimeout(()=>e._drag=0)}d=null;e.classList.remove('drag')};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
  e.addEventListener('dragstart',v=>v.preventDefault());e.addEventListener('click',v=>{if(e._drag)v.preventDefault()});
}

/* фраза сама меняется, пока её не тронули */
const DEMO=[[0,2,3],[1,6,0],[4,2,0],[0,1,4],[3,4,0],[2,7,0],[0,1,1]];let demo=0,demoT=0;
const stopDemo=()=>{clearTimeout(demoT);demoT=-1};
async function nextDemo(){if(demoT===-1)return;if(scrollY<innerHeight*.4&&!document.hidden&&!opened){const d=DEMO[demo++%DEMO.length];for(const [j,k] of ['what','whom','plus'].entries())if(st[k]!==d[j]){
      if(demoT===-1)return;const last=['what','whom','plus'].slice(j+1).every((z,q)=>st[z]===d[j+1+q]);st[k]=d[j];await retype(k);if(last){sync();desk()}}
    $('#say').append($('#say .caret'))}if(demoT!==-1)demoT=setTimeout(nextDemo,4600)}
if(!calm)demoT=setTimeout(nextDemo,5200);
deskEl.addEventListener('pointerenter',()=>{if(fine)stopDemo()});

/* ---------- рассказ ---------- */
const TOLD=[['сайт для сети термальных курортов',0],['ресторана',54],['официального дилера',1],['промышленных роботов',52],['бизнес-отеля',3],['загородного комплекса',18],['горнолыжного курорта',2],['и приложение для доставки еды',8]];
const words=s=>s.split(' ').map(w=>`<span class="w">${w}</span>`).join(' ');
$('#story').innerHTML=words('Уже сделали')+' '+TOLD.map(([a,i],k)=>`${words(a)} <a class="w" href="#case=${CASES[i].id}" data-i="${i}"><img src="${hero(i)}" alt="">${esc(CASES[i].t)}</a>${k<TOLD.length-1?',':'.'}`).join(' ')+' '+words(`И ещё ${71-TOLD.length} проекта.`);
const ws=$$('#story .w'),peek=$('#peek'),peekI=peek.appendChild(new Image());let pk=null;
if(fine){$('#story').addEventListener('pointermove',e=>{const a=e.target.closest('a');if(a!==pk){pk=a;peek.classList.toggle('on',!!a);peekI.getAnimations().forEach(x=>x.cancel());if(a){peekI.src=long(+a.dataset.i);if(!calm)peekI.decode().then(()=>{if(pk===a){const d=Math.max(0,peekI.offsetHeight-270);peekI.animate([{transform:'none'},{transform:`translateY(${-d}px)`}],{duration:d*7+1,delay:500,fill:'forwards'})}}).catch(()=>{})}}
    if(a)peek.style.transform=`translate(${clamp(e.clientX+24,10,innerWidth-400)}px,${clamp(e.clientY+28,10,innerHeight-290)}px)`});
  $('#story').addEventListener('pointerleave',()=>{pk=null;peek.classList.remove('on')})}

/* ---------- все работы ---------- */
const winsEl=$('#wins');winsEl.innerHTML=CASES.map(c=>`<li data-i="${c.i}"><a href="#case=${esc(c.id)}"><span class="win"><span class="url"><b>${esc(c.t)}</b>${esc(c.d)}</span><span class="view"><img alt="" data-src="${long(c.i)}"></span></span></a></li>`).join('');
const lis=$$('li',winsEl);let showAll=true;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const m=$('img',e.target);if(m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}io.unobserve(e.target)}}),{rootMargin:'500px'});lis.forEach(l=>io.observe(l));
lis.forEach(l=>{const w=$('.win',l);if(fine){l.onpointerenter=()=>run(w,true);l.onpointerleave=()=>run(w,false)}l.addEventListener('focusin',()=>run(w,true));l.addEventListener('focusout',()=>run(w,false))});
if(!fine){/* на телефоне прокручивается то окно, что в середине экрана */
  const mid=new IntersectionObserver(es=>es.forEach(e=>run($('.win',e.target),e.isIntersecting)),{rootMargin:'-42% 0px -42% 0px'});lis.forEach(l=>mid.observe(l))}
let limit=fine?24:12;
function grid(){const f=new Set(near().l.map(c=>c.i));let k=0,total=0;lis.forEach((l,i)=>{const ok=showAll||f.has(i);if(ok)total++;l.hidden=!ok||k++>=limit});
  $('#segN').textContent=`Похожие на заявку: ${f.size}`;$$('.seg button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='all')===showAll));
  const b=$('#allBtn'),r=total-limit;b.hidden=r<=0;b.textContent=`Показать ещё ${r}`}
$('#allBtn').onclick=()=>{const k=limit;limit=99;grid();$$('li:not([hidden]) a',winsEl)[k]?.focus({preventScroll:true})};
$('.seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;showAll=b.dataset.m==='all';grid();if(!calm)$$('li:not([hidden])',winsEl).slice(0,16).forEach((l,i)=>l.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:480,delay:i*24,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))};

/* ---------- услуги, этапы ---------- */
$('#servL').innerHTML=SERVICES.map(s=>`<div class="srow"><h3>${s.t}</h3><div>${s.i.map(x=>`<button class="add" aria-pressed="false">${x}</button>`).join('')}</div></div>`).join('');
$('#servL').addEventListener('click',e=>{const b=e.target.closest('.add');if(!b)return;const t=b.textContent,on=!extra.has(t);on?extra.add(t):extra.delete(t);b.setAttribute('aria-pressed',on);sync();if(on&&!calm)$('#barT').animate([{transform:'translateY(9px)',opacity:.2},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'})});
$('#stepList').innerHTML=STEPS.map((s,i)=>`<li><i>${i+1}</i><b>${s.t.replace(/(\S+)$/,'<span class="nb">$1<span class="caret"></span></span>')}</b><span>${s.x}</span></li>`).join('');
const steps=$$('#stepList li'),bar=$('#bar');
function onScroll(){
  const H=innerHeight,y=scrollY;ws.forEach(w=>{if(w.getBoundingClientRect().top<H*.74)w.classList.add('on');else w.classList.remove('on')});
  let b=0,bd=1e9;steps.forEach((l,i)=>{const r=l.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-H*.5);if(d<bd){bd=d;b=i}});steps.forEach((l,i)=>l.classList.toggle('on',i===b));
  const on=y>$('#hero').offsetHeight-H*.35&&$('#contacts').getBoundingClientRect().top>H*.8&&!opened;bar.classList.toggle('on',on);bar.setAttribute('aria-hidden',!on);$$('button',bar).forEach(x=>x.tabIndex=on?0:-1);
  if(y>H*.7&&popFor&&popFor.closest('#say'))closePop();
}
addEventListener('scroll',onScroll,{passive:true});
$('#sendTop').onclick=$('#barGo').onclick=()=>openOrder(full());
$('#barT').onclick=()=>{scrollTo({top:0});};

/* ---------- заявка одной фразой ---------- */
$('#ask').addEventListener('input',()=>$('.ask-err').textContent='');
$('#ask').addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.tel.value.replace(/\D/g,'').length<10){$('.ask-err').textContent='Укажите телефон: не меньше 10 цифр.';f.tel.focus();return}f.hidden=true;const ok=$('#askOk');ok.hidden=false;ok.focus()});

/* ---------- страница кейса: окно разворачивается на весь экран ---------- */
const caseEl=$('#case');let opened=null,backTo=null,src=null;
const ring=c=>{const a=FIRST.slice(0,7);const k=a.indexOf(c.i);if(k>=0)return [CASES[a[(k+6)%7]],CASES[a[(k+1)%7]]];const s=CASES.filter(o=>o.g===c.g),q=s.indexOf(c);return [s[(q-1+s.length)%s.length],s[(q+1)%s.length]]};
function caseHtml(c){const [p,n]=ring(c),h=host(c);
  return `<div class="c-bar"><a class="go" href="#case=${esc(p.id)}" aria-label="Предыдущий кейс: ${esc(p.t)}">←</a><a class="go" href="#case=${esc(n.id)}" aria-label="Следующий кейс: ${esc(n.t)}">→</a><p>${c.url?`<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(h||'Открыть сайт')}</a>`:esc(c.t)}</p><button class="c-x" aria-label="Закрыть кейс">✕</button></div>
  <div class="c-in"><div class="c-say"><h1>${esc(c.t)}</h1><p>${esc(cap(c.d))}.${c.x.length>18?' '+esc(c.x.replace(/\.?$/,'.')):''}</p></div>
  <div class="c-act"><button class="btn" id="same">Хочу похожий проект</button>${c.url?`<a class="ghost" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть сайт</a>`:''}</div>
  <div class="c-two"><div><h2>Задача</h2><p>Место для вашего текста: с чем пришёл клиент.</p></div><div><h2>Результат</h2><p>Место для ваших цифр: заявки, брони, позиции в поиске.</p></div></div>
  ${c.i===0?`<div class="c-feat">${['menu','filter','booking','mobile','promo','booklet'].map(k=>BADEN.find(b=>b.k===k)).map(f=>`<figure><div class="win"><img src="${M}baden/${f.k}.webp" alt="" loading="lazy"></div><figcaption><b>${f.t}</b>${f.x}</figcaption></figure>`).join('')}</div>`:''}
  <div class="c-full"><img src="${long(c.i)}" alt="Страница проекта «${esc(c.t)}» целиком"></div>
  <a class="c-next" href="#case=${esc(n.id)}"><span>Следующий кейс</span><b>${esc(n.t)}</b></a></div>`}
function openCase(c,direct){
  if(!opened)backTo=document.activeElement;const was=opened,from=src;src=null;opened=c;closePop();peek.classList.remove('on');pk=null;
  caseEl.innerHTML=caseHtml(c);caseEl.hidden=false;document.body.classList.add('locked');onScroll();
  $('.c-x',caseEl).onclick=leaveCase;$('#same').onclick=()=>openOrder(`Хочу похожий проект, как «${c.t}».`);caseEl.focus({preventScroll:true});
  if(calm||direct)return;const inn=$('.c-in',caseEl),rise=t=>inn.animate([{opacity:0,transform:'translateY(36px)'},{opacity:1,transform:'none'}],{duration:620,delay:t,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  if(was)return rise(0);
  const r=from?.getBoundingClientRect();if(!r||!r.width)return rise(0);
  /* копия окна растёт до краёв экрана, потом в нём появляется кейс */
  const g=document.createElement('div');g.className='win';g.innerHTML=winHtml(c);Object.assign(g.style,{position:'fixed',zIndex:31,left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.append(g);caseEl.style.opacity=0;
  const a=g.animate([{},{left:0,top:0,width:innerWidth+'px',height:innerHeight+'px',borderRadius:0}],{duration:620,easing:'cubic-bezier(.6,0,.1,1)',fill:'forwards'});$('.view',g).animate([{opacity:1},{opacity:1,offset:.45},{opacity:0}],{duration:620,fill:'forwards'});$('.view',g).style.background='#fff';
  a.onfinish=()=>{caseEl.style.opacity='';g.remove();rise(0)};
}
function closeCase(){if(!opened)return;opened=null;document.body.classList.remove('locked');caseEl.style.opacity='';onScroll();const end=()=>{if(!opened){caseEl.hidden=true;caseEl.innerHTML=''}};
  const r=backTo?.isConnected&&backTo.closest?.('.desk .win,.wins a')?.getBoundingClientRect();
  if(calm)end();else if(r&&r.top<innerHeight&&r.bottom>0)caseEl.animate([{clipPath:'inset(0 0 0 0 round 0)',opacity:1},{opacity:1,offset:.6},{clipPath:`inset(${Math.max(0,r.top)}px ${innerWidth-r.right}px ${Math.max(0,innerHeight-r.bottom)}px ${r.left}px round 12px)`,opacity:0}],{duration:520,easing:'cubic-bezier(.6,0,.2,1)'}).onfinish=end;
  else caseEl.animate([{opacity:1},{opacity:0,transform:'translateY(30px)'}],{duration:280}).onfinish=end;
  backTo?.focus?.({preventScroll:true})}
document.addEventListener('click',e=>{const a=e.target.closest('main a[href^="#case="]');if(a)src=a.matches('.win')?a:$('.win',a)||$('img',a)},true);
addEventListener('hashchange',()=>{const c=hashCase();c?openCase(c):closeCase()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!order.open)leaveCase()});
$('.logo').onclick=e=>{e.preventDefault();scrollTo({top:0})};
$$('.nav a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();$(a.getAttribute('href')).scrollIntoView()}));

/* ---------- старт ---------- */
sync();desk();onScroll();let rs,rw=innerWidth;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(innerWidth!==rw){rw=innerWidth;desk()}onScroll()},100)});
document.fonts.ready.then(()=>desk());
if(hashCase())openCase(hashCase(),true);
