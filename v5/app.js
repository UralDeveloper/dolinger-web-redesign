/* Вариант «Чертёж»: у каждой картинки и заголовка два слоя, готовый и нарисованный. Их делит жёлтая линия. */
const LEADS=[0,1,52,8,3,18], ORDER=[54,...LEADS];
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const lead=(i,l='')=>`${M}lead/${n2(i)}${l}.webp`, tl=i=>`${M}tl/${n2(i)}.webp`, longl=i=>`${M}longl/${n2(i)}.webp`;
const pair=(a,b,extra='')=>`<span class="dual" ${extra}><img class="fin" src="${a}" alt="" loading="lazy"><img class="dra" src="${b}" alt="" loading="lazy"></span>`;

/* ---------- разметка ---------- */
$$('[data-dual]').forEach(e=>{const t=e.innerHTML;e.classList.add('dual','txt');e.innerHTML=`<span class="fin">${t}</span><span class="dra" aria-hidden="true">${t}${e.hasAttribute('data-dims')?'<span class="dim f"></span><span class="dim w"><span></span></span>':''}</span>`});
$('#track').innerHTML=LEADS.map(i=>{const c=CASES[i],t=`<h3>${esc(c.t)}</h3><p>${esc(cap(c.d))}</p>`;
  return `<a class="car dual" href="#case=${esc(c.id)}" style="--o:${{1:78,8:50,0:42}[i]??30}%"><div class="fin"><div class="pic"><img src="${lead(i)}" alt=""></div>${t}</div><div class="dra" aria-hidden="true"><div class="pic"><img src="${lead(i,'l')}" alt=""></div>${t}</div></a>`}).join('');
$('#filter').innerHTML=`<button data-g="" aria-pressed="true">Все</button>`+WHO.map(w=>`<button data-g="${w.g}" aria-pressed="false">${w.q}</button>`).join('');
$('#grid').innerHTML=CASES.map(c=>`<li data-i="${c.i}"><a href="#case=${esc(c.id)}">${pair(thumb(c.i),tl(c.i))}<b>${esc(c.t)}</b><span>${esc(cap(c.d))}</span></a></li>`).join('');
$('#servG').innerHTML=SERVICES.map((s,k)=>`<div>${pair(thumb([40,2,59,8][k]),tl([40,2,59,8][k]),`style="--o:${[88,50,70,62][k]}%"`)}<h3>${s.t}</h3><ul>${s.i.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');
$('#stepList').innerHTML=STEPS.map(s=>`<li><b>${s.t}</b><p><span>${s.x}</span></p></li>`).join('');

/* пять состояний одного сайта: схема, рисунок, вёрстка, материалы, проверка на телефоне */
const G='fill="#eceef1" stroke="#9aa0a9" stroke-width="2"', X=(x,y,w,h)=>`<g ${G}><rect x="${x}" y="${y}" width="${w}" height="${h}"/><path d="M${x} ${y}L${x+w} ${y+h}M${x+w} ${y}L${x} ${y+h}"/></g>`, B=(x,y,w,h,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${G}/>`;
const WF=`<svg viewBox="0 0 1600 828" preserveAspectRatio="xMidYMin slice">${X(560,0,900,828)}${B(70,26,90,54)}${B(330,42,44,20)}${B(408,42,58,20)}${B(500,42,66,20)}${B(712,42,310,20)}${B(1212,40,180,24)}${B(1484,40,60,24)}${B(136,262,480,112)}${B(136,404,330,64)}${B(134,502,206,42,21)}${B(388,502,192,42,21)}${B(134,732,1332,60,30)}${[300,640,980,1300].map(x=>B(x-70,750,140,24)).join('')}<g font-family="Geist,Arial" font-size="24" fill="#646a73"><rect x="920" y="390" width="180" height="44" fill="#fff"/><text x="1010" y="420" text-anchor="middle">Фото повара</text><text x="160" y="328">Название</text><text x="160" y="445">Подзаголовок</text></g></svg>`;
const Q=(x,y,w,h,t,below)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#1c1e24" stroke-width="2" stroke-dasharray="7 5"/><g transform="translate(${x} ${below?y+h:y-34})"><rect width="${t.length*13.6+22}" height="34" fill="#1c1e24"/><text x="11" y="24" fill="#fff" font-size="21" font-family="ui-monospace,Menlo,monospace">${t.replace(/</g,'&lt;')}</text></g>`;
const CODE=`<svg viewBox="0 0 1600 828" preserveAspectRatio="xMidYMin slice">${Q(24,14,1552,82,'<header>',1)}${Q(118,250,520,232,'<h1>')}${Q(122,492,470,64,'<a class="btn">',1)}${Q(720,190,640,470,'<picture>')}${Q(122,722,1356,80,'<nav>')}</svg>`;
$('#stage').innerHTML=`<div>${WF}</div><img src="${lead(54,'l')}" alt=""><div class="pale"><img src="${lead(54)}" alt="">${CODE}</div><img src="${lead(54)}" alt=""><div><img style="position:absolute;inset:0;width:100%;height:100%" src="${lead(54)}" alt=""><div class="phone" style="position:absolute"><img src="${lead(54)}" alt=""></div></div>`;

/* ---------- линия ---------- */
let W=0,H=0,X0=-60,want=null,mode='both',last=0,auto=0,hoverLi=null;
const line=$('#line'),belt=$('#belt'),track=$('#track'),stepsEl=$('#steps'),stage=$('#stage'),layers=[...stage.children],stepLi=$$('#stepList li'),cars=$$('.car');
const duals=$$('.dual').filter(d=>!d.closest('#track')&&!d.closest('.case')).map(e=>({e,x:0,w:0,y:0,h:0,c:null}));
let G0={};
function measure(){
  W=document.documentElement.clientWidth;H=innerHeight;const T=W<=900?60:72;
  duals.forEach(d=>{const r=d.e.getBoundingClientRect();d.x=r.left;d.w=r.width;d.y=r.top+scrollY;d.h=r.height;d.off=!r.width;d.c=null});
  const b=belt.getBoundingClientRect(),s=stepsEl.getBoundingClientRect(),g=stage.getBoundingClientRect();
  G0={T,b:b.top+scrollY,bh:b.height,s:s.top+scrollY,sh:s.height,gx:g.left,gw:g.width,cars:cars.map(c=>[c.offsetLeft,c.offsetWidth]),e:$('#contacts').offsetTop,w:$('#works').offsetTop,wh:$('#works').offsetHeight};
  $$('[data-dims]').forEach(h=>{const cs=getComputedStyle(h),r=h.getBoundingClientRect(),q=document.createRange();q.selectNodeContents($('.fin',h));const tw=Math.max(...[...q.getClientRects()].map(z=>z.right))-r.left;
    $('.dim.f',h).textContent=`Geist Light, ${Math.round(parseFloat(cs.fontSize))} px`;$('.dim.f',h).style.right=Math.max(0,r.width-tw)+'px';$('.dim.w',h).style.right=Math.max(0,r.width-tw)+'px';$('.dim.w span',h).textContent=`${Math.round(tw)} × ${Math.round(r.height)} px`});
}
function frame(now){
  requestAnimationFrame(frame);if(document.hidden)return;
  const dt=Math.min((now-last)/1000||.016,.05);last=now;if(opened)return;
  const y=scrollY,T=G0.T,inBelt=y>G0.b-H*.55&&y<G0.b+G0.bh-H*.75,inSteps=y>G0.s-H*.4&&y<G0.s+G0.sh-H*.8;
  /* лента: сайты едут через линию и выезжают готовыми */
  const p=clamp((y-(G0.b-T))/(G0.bh-(H-T)),0,1),a=G0.cars,first=W*.5-a[0][1]*.3-a[0][0],lastX=W*.5-a[a.length-1][0]-a[a.length-1][1]*.86,tx=lerp(first,lastX,p);
  /* этапы: линия проходит кадр и меняет состояние сайта */
  const q=clamp((y-(G0.s-T))/(G0.sh-(H-T)),0,1)*4.5,st=Math.min(4,Math.floor(q)),f=st>=4?0:ease(clamp((q-st-.38)/.6,0,1));
  let goal,k=9;
  if(mode==='site')goal=W+30;else if(mode==='draft')goal=-30;
  else if(inSteps){goal=G0.gx+(st>=4?1:f)*G0.gw;k=22}
  else if(inBelt)goal=W*.5;
  else if(want!=null&&now-auto<3500)goal=want*W;
  else goal=calm?W*.55:fine?W*(.56+.2*Math.sin(now/2600)):W*(.5+.36*Math.sin(y/330+now/3400));
  X0+=(goal-X0)*(calm?1:1-Math.exp(-dt*k*(mode==='both'?.75:.55)));
  line.style.transform=`translateX(${X0.toFixed(1)}px)`;line.classList.toggle('quiet',mode!=='both'||inSteps||y>G0.w-H*.6);
  /* на узком экране этапы стоят под кадром: линия заканчивается вместе с кадром, а не идёт по тексту */
  if(W<=900){const sb=G0.s+G0.sh-y,on=y+H>G0.s&&sb>0,rb=on?stage.getBoundingClientRect().bottom:0;line.style.bottom=on&&rb>T?Math.max(0,H-rb)+'px':'';line.style.top=on&&rb<=T?Math.min(H,Math.max(T,sb))+'px':''}else line.style.top=line.style.bottom='';
  if(y+H>G0.b&&y<G0.b+G0.bh){track.style.transform=`translate3d(${tx.toFixed(1)}px,0,0)`;cars.forEach((c,i)=>{const v=clamp(X0-tx-a[i][0],-210,a[i][1]+210)|0;if(c._v!==v){c._v=v;c.style.setProperty('--c',v+'px')}})}
  for(const d of duals){if(d.off||d.y>y+H+120||d.y+d.h<y-120)continue;
    let c=clamp(X0-d.x,-210,d.w+210);if(hoverLi&&hoverLi.contains(d.e)){d.t=lerp(d.t??c,d.w+4,1-Math.exp(-dt*12));c=d.t}else if(d.t!=null){d.t=lerp(d.t,c,1-Math.exp(-dt*10));if(Math.abs(d.t-c)<2)d.t=null;else c=d.t}
    c=Math.round(c);if(c!==d.c){d.c=c;d.e.style.setProperty('--c',c+'px')}}
  if(y+H>G0.s&&y<G0.s+G0.sh){
    const m=mode==='site'?4:mode==='draft'?1:st,ff=mode==='both'?f:0;
    layers.forEach((l,i)=>{const on=i===m||(i===m+1&&ff>0);l.style.visibility=on?'visible':'hidden';l.style.clipPath=i===m+1?`inset(0 ${(100-clamp((X0-G0.gx)/G0.gw,0,1)*100).toFixed(2)}% 0 0)`:'none'});
    const act=Math.min(4,Math.round(st+f));if(stepsEl._a!==act){stepsEl._a=act;stepLi.forEach((l,i)=>l.classList.toggle('on',i===act))}}
}
addEventListener('pointermove',e=>{want=e.clientX/W;auto=e.pointerType==='mouse'?performance.now()+1500:performance.now()},{passive:true});
$('#mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;$$('#mode button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(opened)look()});
const grid=$('#grid');
if(fine)grid.addEventListener('pointerover',e=>hoverLi=e.target.closest('li'));grid.addEventListener('pointerleave',()=>hoverLi=null);
grid.addEventListener('focusin',e=>hoverLi=e.target.closest('li'));grid.addEventListener('focusout',()=>hoverLi=null);

/* фильтр: оставшиеся плитки переезжают на новые места */
$('#filter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#filter button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const li=[...grid.children],was=new Map(li.filter(x=>!x.hidden).map(x=>[x,x.getBoundingClientRect()]));
  li.forEach((x,i)=>x.hidden=!!b.dataset.g&&CASES[i].g!==b.dataset.g);
  const top=$('#works').offsetTop+60;if(scrollY>top+300)scrollTo({top,behavior:'instant'});measure();
  if(!calm)li.filter(x=>!x.hidden).forEach((x,k)=>{const r=x.getBoundingClientRect();if(r.top>H+200)return;const o=was.get(x),t={duration:650,easing:'cubic-bezier(.3,0,.1,1)'};
    if(o&&Math.abs(o.top-r.top)<H*1.5)x.animate([{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:'none'}],t);else x.animate([{opacity:0},{opacity:1}],{duration:400,delay:Math.min(k*18,250),fill:'backwards'})})});

/* ---------- страница кейса ---------- */
const caseEl=$('#case');let opened=null,backTo=null,srcEl=null;
const nextOf=c=>{const k=ORDER.indexOf(c.i);if(k>=0)return CASES[ORDER[(k+1)%ORDER.length]];const s=CASES.filter(o=>o.g===c.g);return s[(s.indexOf(c)+1)%s.length]};
const NOTE_AT=[['menu',.3],['filter',.378],['booking',.474],['mobile',.534],['promo',.82],['booklet',.9]];
const num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
function caseHtml(c){const n=nextOf(c);
  return `<button class="c-back">← Все работы</button>
  <header class="c-head"><h1>${esc(c.t)}</h1>
    <div><h2>${esc(cap(c.d))}</h2><p>${esc(c.x.length>18?c.x:'')}</p>${c.tags.length&&!same(c)?`<p class="c-tags">${c.tags.map(esc).join(', ')}</p>`:''}${c.url?`<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть сайт</a>`:''}</div>
    <div class="blank"><h2>Задача</h2><p>Место для вашего текста: с чем пришёл клиент.</p></div><div class="blank"><h2>Результат</h2><p>Место для ваших цифр: заявки, брони, позиции в поиске.</p></div></header>
  <section class="c-look"><div class="c-note"><div></div><small></small></div><div class="c-long"><img class="l2" src="${longl(c.i)}" alt=""><img class="l1" src="${long(c.i)}" alt="Страница проекта «${esc(c.t)}» целиком"><div class="glow"></div></div></section>
  <a class="c-next" href="#case=${esc(n.id)}"><div><span>Следующий кейс</span><h2>${esc(n.t)}</h2></div>${pair(lead1(n.i),lead2(n.i),'style="--c:35%"')}</a>`}
const same=c=>c.tags.join('').toLowerCase().replace(/[^a-zа-яё]/g,'')===c.x.toLowerCase().replace(/[^a-zа-яё]/g,'');
const lead1=i=>ORDER.includes(i)?lead(i):thumb(i), lead2=i=>ORDER.includes(i)?lead(i,'l'):tl(i);
let noteK=-2;
/* горизонтальная линия стоит на месте, длинная страница едет под ней и становится готовой */
function look(){
  if(!opened)return;const L=$('.c-long',caseEl),r=L.getBoundingClientRect(),nr=$('.c-note',caseEl).getBoundingClientRect(),v=clamp((nr.top-r.top)/r.height,0,1),im=$('.l1',L);
  const s=mode==='site'?1:mode==='draft'?0:v;im.style.clipPath=`inset(0 0 ${(100-s*100).toFixed(3)}% 0)`;const gl=$('.glow',L);gl.style.top=v*r.height-90+'px';gl.style.opacity=mode==='both'&&v*r.height>90?1:0;
  const full=opened.px||(opened.px=im.naturalHeight?Math.round(im.naturalHeight*1920/im.naturalWidth):0),out=$('.c-note small',caseEl);if(full)out.textContent=`${num(Math.min(full,Math.round(full*v/10)*10))} из ${num(full)} px`;
  if(opened.i===0){let k=-1;NOTE_AT.forEach(([id,at],j)=>{if(v>=at+.028)k=j});if(v>.97)k=-1;if(k!==noteK){noteK=k;const d=$('.c-note div',caseEl);d.style.opacity=0;clearTimeout(d._t);d._t=setTimeout(()=>{const b=k>=0&&BADEN.find(x=>x.k===NOTE_AT[k][0]);d.innerHTML=b?`<b>${b.t}</b><p>${b.x}</p>`:'';d.style.display=b?'':'none';d.style.opacity=1},220)}}else $('.c-note div',caseEl).style.display='none';
}
caseEl.addEventListener('scroll',look,{passive:true});
function render(c){noteK=-2;caseEl.innerHTML=caseHtml(c);caseEl.hidden=false;caseEl.scrollTop=0;document.body.classList.add('locked');
  const im=$('.l1',caseEl),L=$('.c-long',caseEl);const set=()=>{L.style.setProperty('--ar',`${im.naturalWidth}/${im.naturalHeight}`);look()};im.complete&&im.naturalWidth?set():im.onload=set;
  $('.c-back',caseEl).onclick=leaveCase;$('.c-next',caseEl).onclick=nextClick;line.style.opacity=0;look();caseEl.focus({preventScroll:true})}
/* кадр из списка улетает на своё место на странице кейса */
async function fly(from,src,c){
  const a=from.getBoundingClientRect(),d=document.createElement('div');Object.assign(d.style,{position:'fixed',zIndex:29,left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',overflow:'hidden',pointerEvents:'none',background:'#fff'});
  d.innerHTML=`<img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:0 0">`;document.body.append(d);
  render(c);const L=$('.c-long',caseEl).getBoundingClientRect();
  caseEl.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'});$('h1',caseEl).animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:800,easing:'cubic-bezier(.2,.8,.2,1)'});
  await d.animate([{},{left:L.left+'px',top:L.top+'px',width:L.width+'px',height:L.width*a.height/a.width+'px'}],{duration:850,easing:'cubic-bezier(.6,0,.1,1)',fill:'forwards'}).finished;
  await d.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished;d.remove();
}
function openCase(c,direct){
  if(!opened)backTo=document.activeElement;const from=srcEl;srcEl=null;opened=c;
  if(direct||calm||!from)return render(c);
  const r=from.getBoundingClientRect();if(r.bottom<0||r.top>H||r.right<0||r.left>W)return render(c);
  fly(from,lead1(c.i),c)}
function closeCase(){if(!opened)return;opened=null;document.body.classList.remove('locked');line.style.opacity='';
  const end=()=>{if(!opened){caseEl.hidden=true;caseEl.innerHTML=''}};calm?end():caseEl.animate([{opacity:1},{opacity:0}],{duration:280}).onfinish=end;backTo?.focus?.({preventScroll:true})}
function nextClick(){srcEl=$('.dual',this)}
document.addEventListener('click',e=>{const a=e.target.closest('main a[href^="#case="]');if(a)srcEl=a.matches('.hero-f')?a:a.matches('.car')?$('.pic',a):$('.dual',a)},true);
addEventListener('hashchange',()=>{const c=hashCase();c?openCase(c):closeCase()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!order.open)leaveCase()});
$('.logo').onclick=e=>{e.preventDefault();if(opened)leaveCase();scrollTo({top:0})};
$$('.nav a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(opened)leaveCase();$(a.getAttribute('href')).scrollIntoView()}));
/* с клавиатуры лента докручивается до выбранной работы */
track.addEventListener('focusin',e=>{const i=cars.indexOf(e.target.closest('.car'));if(i>=0&&e.target.matches(':focus-visible')){$('.belt-pin').scrollLeft=0;const a=G0.cars,first=W*.5-a[0][1]*.3-a[0][0],l=W*.5-a.at(-1)[0]-a.at(-1)[1]*.86,p=clamp((W*.5-a[i][0]-a[i][1]*.6-first)/(l-first),0,1);scrollTo({top:G0.b-G0.T+p*(G0.bh-H+G0.T)})}});

/* ---------- старт ---------- */
measure();let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{measure();look()},80)});
document.fonts.ready.then(measure);addEventListener('load',measure);
requestAnimationFrame(frame);
if(hashCase())openCase(hashCase(),true);
