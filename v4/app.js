/* Вариант «Поток»: 71 работа и один пустой жёлтый лист. Прокрутка перестраивает одни и те же листы. */
const LEADS=[0,54,1,52,8,18], YOU=71, N=72, TAU=Math.PI*2;
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, soft=t=>t*t*(3-2*t);

/* ---------- разметка ---------- */
$('#cards').innerHTML=LEADS.map((i,k)=>{const c=CASES[i];return `<article class="${k?'':'on'}"><h2>${esc(c.t)}</h2><p>${esc(cap(c.d))}.${c.x.length>30?' '+esc(c.x.replace(/\.?$/,'.')):''}</p><a href="#case=${esc(c.id)}">Смотреть кейс</a></article>`}).join('');
$('#deckNav').innerHTML=LEADS.map((i,k)=>`<button data-k="${k}">${esc(CASES[i].t)}</button>`).join('');
$('#chips').innerHTML=`<button data-g="" aria-pressed="true">Все<sup>71</sup></button>`+WHO.map(w=>`<button data-g="${w.g}" aria-pressed="false">${w.q}<sup>${CASES.filter(c=>c.g===w.g).length}</sup></button>`).join('');
const lazy=Sheets?'':' style="background-image:url(IMG)"';
$('#grid').innerHTML=CASES.map(c=>`<li data-i="${c.i}"><a href="#case=${esc(c.id)}"><span class="box"${lazy.replace('IMG',thumb(c.i))}></span><span class="lab"><b>${esc(c.t)}</b><span>${esc(cap(c.d))}</span></span></a></li>`).join('')
  +`<li data-i="71" class="you"><button data-order=""><span class="box"></span><span class="lab"><b>Ваш проект</b><span>Расскажите о нём</span></span></button></li>`;

/* полки услуг: каждая работа стоит один раз, там, где подходит по описанию */
const inApps=[8,11,25,30], inAds=c=>/SEO|Продвижение|реклам/i.test(c.tags.join()), inDes=c=>/3D|3d|фирменн|логотип|дизайн/.test(c.x+c.tags.join());
const shelfOf=c=>inApps.includes(c.i)?3:c.i!==0&&inDes(c)?2:inAds(c)?1:0;
const SHELF=SERVICES.map((s,k)=>CASES.filter(c=>shelfOf(c)===k).map(c=>c.i));
$('#shelves').innerHTML=SERVICES.map((s,k)=>`<div class="row"><div><h3>${s.t}</h3><p>${s.i.join(', ')}</p></div><div class="shelf" data-k="${k}"></div></div>`).join('');
$('#stepList').innerHTML=STEPS.map(s=>`<li><b>${s.t}</b>${s.x}</li>`).join('');

/* ---------- измерения ---------- */
let W=0,H=0,phone=false;const geo={};
const lis=$$('#grid li'), slot=lis.map(()=>({x:0,y:0,w:200,a:1,on:true})), target=lis.map(()=>({}));
const docRect=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height}};
function measure(jump){
  W=document.documentElement.clientWidth;H=innerHeight;phone=W<=900;Sheets&&Sheets.size();
  geo.deck=docRect($('#deck'));geo.works=docRect($('#works'));geo.wave=docRect($('#wave'));geo.end=docRect($('#endD'));geo.steps=docRect($('#steps'));
  geo.shelf=$$('.shelf').map(docRect);
  lis.forEach((li,i)=>{if(li.hidden){target[i].on=false;return}const r=docRect($('.box',li));Object.assign(target[i],{x:r.x+r.w/2,y:r.y+r.h/2,w:r.w,on:true});if(jump||slot[i].a<.02)Object.assign(slot[i],{x:target[i].x,y:target[i].y,w:r.w,a:jump?1:0})});
  letterD();
}
/* буква D из логотипа, выложенная листами */
let dPts=[];
function letterD(){
  const g=geo.end,s=Math.min(g.h/100,g.w/92),x=document.createElement('canvas').getContext('2d');
  const D=new Path2D('M0 0H40C72 0 87 21 87 50S72 100 40 100H0ZM23 20.5V79.5H37C55 79.5 63.5 69 63.5 50S55 20.5 37 20.5Z');
  const rows=15,lh=100/rows;let best=null;
  for(let cell=8;cell<18;cell+=.1){const pts=[];
    for(let r=0;r<rows;r++){const y=(r+.5)*lh;let a=-1;
      for(let u=0;u<=90;u+=.5){const inn=x.isPointInPath(D,u+.01,y,'evenodd');if(inn&&a<0)a=u;if(!inn&&a>=0){const n=Math.max(1,Math.round((u-a)/cell)),c=(u-a)/n;for(let k=0;k<n;k++)pts.push([a+c*(k+.5),y,Math.min(c*.9,lh*.86/.5625)]);a=-1}}}
    if(!best||Math.abs(pts.length-71)<Math.abs(best.length-71))best=pts}
  const ox=g.x+(g.w-87*s)/2,oy=g.y+(g.h-100*s)/2;
  dPts=best.map(p=>[ox+p[0]*s,oy+p[1]*s,p[2]*s]);geo.hole=[ox+43*s,oy+50*s,34*s];
}

/* ---------- состояние ---------- */
const rank0=i=>((i*29+7)%N)/N;
let mx=.5,my=.4,tx=.5,ty=.4,px=-1,py=-1,flow=0,vel=0,time=0,drag=null,hov=-1,openI=-1,openT=0,openRect=null,pinP=0;
const reveal=new Float32Array(N), lift=new Float32Array(N);
/* порядок в спирали: вперемешку, главные работы не рядом */
const rank=[...Array(N).keys()].map(i=>(i*29+7)%N);
const deckPos=Array(N).fill(0);{let k=LEADS.length;for(let i=0;i<N;i++){const l=LEADS.indexOf(i);deckPos[i]=l>=0?l:k++}}
const shelfPos=Array(N).fill(null);SHELF.forEach((g,k)=>g.forEach((i,j)=>shelfPos[i]=[k,j,g.length]));
const shelfF=SERVICES.map(()=>0), shelfH=SERVICES.map(()=>null);

const mod=(a,b)=>((a%b)+b)%b;
const fadeEnds=(u,w)=>soft(clamp(Math.min(u,1-u)/w,0,1));
const P={
  hero(i,o){
    const R=phone?W*.37:Math.min(W*.23,H*.4),per=phone?11.6:14.4,w=R*TAU/per*.94,turns=N/per,pitch=w*(phone?.92:1.08),len=pitch*turns;
    const u=mod(rank[i]/N+flow,1),th=u*TAU*turns,s=(u-.5)*len;
    const cx=W*(phone?.5:.735)+(mx-.5)*-24,cy=(phone?H*.31:H*.53),tz=phone?-.16:-.3,rx=(my-.5)*.3+.1;
    let X=R*Math.sin(th),Y=-s,Z=R*Math.cos(th);const front=Z/R;
    const cX=Math.cos(rx),sX=Math.sin(rx);[Y,Z]=[Y*cX-Z*sX,Y*sX+Z*cX];const c=Math.cos(tz),sn=Math.sin(tz);[X,Y]=[X*c-Y*sn,X*sn+Y*c];
    const scr=cy-Y;
    o[0]=cx+X;o[1]=scr-geo.y;o[2]=Z;o[3]=rx;o[4]=th;o[5]=tz;o[6]=w;o[7]=w/R*.9;
    o[8]=fadeEnds(u,.1)*(phone?soft(clamp((H*.6-scr)/(H*.09),0,1)):1)*soft(clamp((scr-geo.y*0-58)/70,0,1));
    o[9]=clamp((1-front)*.44,0,.84)*(i===YOU?.5:1);o[10]=i===YOU?0:clamp(1.15-lift[i]*1.4,0,1);
  },
  deck(i,o){
    const top=clamp(geo.y,geo.deck.y,geo.deck.y+geo.deck.h-H)-geo.y,w=phone?W-40:Math.min(W*.52,H*.58*16/9),d=deckPos[i]-pinP;
    const bx=phone?W/2:W-W*.045-w/2,by=top+(phone?H*.3:H*.46);
    if(d>=0){o[0]=bx+d*w*(phone?.0:.045);o[1]=by-d*w*.13;o[2]=-d*w*.5;o[8]=clamp(8-d,0,1);o[9]=clamp(d*.2,0,.93);o[10]=clamp(d*1.2,0,.8)}
    else{o[0]=bx-d*w*.5;o[1]=by-d*w*.32;o[2]=-d*w*.75;o[8]=clamp(1+d*1.5,0,1);o[9]=0;o[10]=0}
    const near=clamp(1-Math.abs(d),0,1);
    o[3]=(my-.5)*-.14*near;o[4]=-.2+(mx-.5)*.3*near;o[5]=d<0?d*.18:0;o[6]=w;o[7]=.12;if(i===YOU)o[8]=0;
  },
  wall(i,o){
    const s=slot[i],y=s.y-geo.y,e=clamp((y-H*.86)/(H*.4),0,1),l=lift[i];
    o[0]=s.x;o[1]=y+e*e*40;o[2]=-e*e*260+l*70-(1-s.a)*500;o[3]=-e*.9+(hov===i?(my-slotFy())*.0:0);o[4]=l*(px-s.x)/s.w*.45;o[5]=0;o[6]=s.w;o[7]=e*.4;o[8]=s.a;o[9]=e*.35+(1-s.a)*.6;o[10]=0;
  },
  shelf(i,o){
    const s=shelfPos[i];if(!s){o[8]=0;return}
    const [k,j,n]=s,g=geo.shelf[k],y=g.y+g.h/2-geo.y,w=Math.min(g.h*.86/.5625,g.w*.46),f=shelfF[k],step=Math.min((g.w-w*.9)/Math.max(n-1,1),w*.36),x0=g.x+(g.w-step*(n-1))/2;
    const d=j-f,e=Math.exp(-d*d*.55),side=clamp(d,-1.2,1.2)/1.2;
    o[0]=x0+j*step+side*w*.3*Math.min(1,(g.w-w)/(w*2));o[1]=y;o[2]=-70+e*120;o[3]=0;o[4]=(d>0?-1:1)*1.12*(1-e)*(Math.abs(d)<.02?0:1);o[5]=0;o[6]=w;o[7]=.18*(1-e);o[8]=1;o[9]=clamp(.42*(1-e)*Math.min(Math.abs(d)/4,1),0,.42);o[10]=0;
  },
  wave(i,o){
    const g=geo.wave,ext=phone?1.6:.12,u=mod(rank[i]/N+time*.011,1),x=lerp(-ext*W,(1+ext)*W,u),a=u*TAU*(phone?2.6:1.35)-.4,w=g.h*(phone?.62:.6);
    o[0]=x;o[1]=g.y+g.h*.52-geo.y+Math.sin(a)*g.h*.2;o[2]=Math.cos(a)*130-60;o[3]=.12;o[4]=-1.02+(mx-.5)*.35;o[5]=-Math.cos(a)*.2;o[6]=w;o[7]=.35;o[8]=fadeEnds(u,.05);o[9]=clamp(.42-Math.cos(a)*.42,0,.8);o[10]=0;
    const l=lift[i];o[4]+=l*.75;o[2]+=l*70;o[9]*=1-l;
  },
  end(i,o){
    if(i===YOU){const h=geo.hole;o[0]=h[0];o[1]=h[1]-geo.y;o[2]=36+Math.sin(time*1.1)*10;o[3]=(my-.5)*-.4;o[4]=(mx-.5)*.6;o[5]=0;o[6]=h[2];o[7]=0;o[8]=1;o[9]=0;o[10]=0;return}
    const p=dPts[i];if(!p){o[8]=0;return}
    const g=geo.end,cx=g.x+g.w/2,cy=g.y+g.h/2,ry=(mx-.5)*.5,rx=(my-.5)*-.35,X=p[0]-cx,Y=p[1]-cy,wob=Math.sin(time*1.3+X*.012+Y*.01)*9,l=lift[i];
    o[0]=cx+X*Math.cos(ry);o[1]=cy+Y*Math.cos(rx)-geo.y;o[2]=-X*Math.sin(ry)+Y*Math.sin(-rx)*-1+wob+l*90;o[3]=rx;o[4]=ry;o[5]=0;o[6]=p[2]*(1+l*.9);o[7]=0;o[8]=1;o[9]=0;o[10]=0;
  }
};
const slotFy=()=>my;
const poses=Array.from({length:N},()=>new Float32Array(11)),A=new Float32Array(11);
/* доля прихода листа i в построение f */
const SEQ=['hero','deck','wall','shelf','wave','end'];
const stag=(t,r,s=.45)=>clamp(t*(1+s)-r*s,0,1);
function arrive(f,i){const y=geo.y;
  if(f==='deck')return stag(clamp((H*.95-(geo.deck.y-y))/(H*.85),0,1),Math.min(deckPos[i]/20,1),.35);
  if(f==='wall'){if(!lis[i])return 0;return clamp((H*1.3-(slot[i].y-y))/(H*.38),0,1)}
  if(f==='shelf'){const s=shelfPos[i];if(!s)return clamp((H*1.0-(geo.shelf[0].y-y))/(H*.5),0,1);const g=geo.shelf[s[0]];return stag(clamp((H*1.12-(g.y+g.h/2-y))/(H*.5),0,1),s[1]/s[2])}
  if(f==='wave')return stag(clamp((H*1.05-(geo.wave.y+geo.wave.h/2-y))/(H*.55),0,1),rank[i]/N);
  return stag(clamp((H*1.2-(geo.end.y+geo.end.h/2-y))/(H*.5),0,1),i/N);
}
function pose(i,o){
  const t=[1];let from=0;for(let s=1;s<SEQ.length;s++){t[s]=arrive(SEQ[s],i);if(t[s]>=1)from=s}
  P[SEQ[from]](i,o);
  for(let s=from+1;s<SEQ.length;s++){if(t[s]<=0)continue;
    P[SEQ[s]](i,A);
    if(calm){const k=t[s];if(k>=.5)o.set(A);o[8]*=Math.abs(k*2-1);continue}
    const k=ease(t[s]),arc=Math.sin(Math.PI*k);
    let dr=A[4]-o[4];A[4]=o[4]+dr-Math.round(dr/TAU)*TAU;
    for(let q=0;q<11;q++)o[q]=lerp(o[q],A[q],k);
    o[2]+=arc*110*(i%3-.6);o[4]+=arc*.5*(i%2?1:-1);o[3]+=arc*.25}
}

/* ---------- кадр ---------- */
let prev=0,uiK=-1,lastY=0;
const cards=$$('#cards article'),navB=$$('#deckNav button'),topEl=$('.top');
const plateau=v=>{const k=Math.floor(v),f=v-k;return k+ease(clamp((f-.42)/.5,0,1))};
function frame(now){
  requestAnimationFrame(frame);if(document.hidden)return;
  const dt=Math.min((now-prev)/1000||.016,.05);prev=now;time+=calm?0:dt;
  geo.y=scrollY;const sp=geo.y-lastY;lastY=geo.y;
  mx+=(tx-mx)*Math.min(1,dt*5);my+=(ty-my)*Math.min(1,dt*5);
  if(!drag){vel*=Math.exp(-dt*2.2);flow+=(calm?0:.0065*dt)+vel*dt+(calm?0:sp*.000045)}
  const steps=LEADS.length-1,room=geo.deck.h-H,v=clamp((geo.y-geo.deck.y)/room,0,1)*(steps+.62);pinP=Math.min(calm?Math.round(plateau(v)):plateau(v),steps);
  const k=clamp(Math.round(pinP),0,steps);if(k!==uiK){uiK=k;cards.forEach((c,j)=>c.classList.toggle('on',j===k));navB.forEach((b,j)=>b.classList.toggle('on',j===k))}
  navB.forEach((b,j)=>b.style.setProperty('--p',clamp(1-Math.abs(pinP-j),0,1)));
  topEl.classList.toggle('solid',!!opened||geo.y>30&&(geo.y<geo.deck.y-40||geo.y>geo.works.y-H*.7));
  if(!Sheets)return;
  const s=1-Math.exp(-dt*7);
  for(let i=0;i<N;i++){const a=slot[i],b=target[i];if(b.on){a.x+=(b.x-a.x)*s;a.y+=(b.y-a.y)*s;a.w+=(b.w-a.w)*s;a.a+=(1-a.a)*s}else a.a+=(0-a.a)*s;
    lift[i]+=((hov===i?1:0)-lift[i])*(1-Math.exp(-dt*10));if(Sheets.has(i)&&reveal[i]<1)reveal[i]=calm?1:Math.min(1,reveal[i]+dt*1.1)}
  shelfF.forEach((f,q)=>{const n=SHELF[q].length,to=shelfH[q]!=null?shelfH[q]*(n-1):(n-1)*(calm?.5:.5+.5*Math.sin(time*.22+q*1.3));shelfF[q]+=(to-f)*(1-Math.exp(-dt*(shelfH[q]!=null?9:2)))});
  if(px>=0&&!opened&&!drag&&fine)hover();
  for(let i=0;i<N;i++){const o=poses[i];pose(i,o);
    if(reveal[i]<1){const r=1-(1-reveal[i])**3;o[1]+=(1-r)*H*.5;o[4]-=(1-r)*1.6;o[8]*=r}
    if(openT>0){const e=ease(openT);
      if(i===openI&&openRect){const r=openRect();let q=[r.left+r.width/2,r.top+r.height/2,0,0,Math.round(o[4]/TAU)*TAU,0,r.width,0,1,0,0];for(let z=0;z<11;z++)o[z]=lerp(o[z],q[z],e);o[2]+=Math.sin(Math.PI*e)*60;if(hideOpen)o[8]=0}
      else{o[2]-=e*700;o[8]*=1-clamp(e*1.7,0,1);o[9]=lerp(o[9],1,e)}}
  }
  if(geo.y<geo.works.y+geo.works.h&&geo.y+H*2>geo.works.y)lis.forEach((li,i)=>{if(!li.hidden)li.style.setProperty('--a',(ease(arrive('wall',i))*(1-arrive('shelf',i))).toFixed(2))});
  Sheets.draw(poses);
}

/* ---------- картинки для сцены ---------- */
async function loadAll(){
  const first=[...LEADS,YOU,...[...Array(71).keys()].filter(i=>!LEADS.includes(i))];
  for(const i of first){
    if(i===YOU){await document.fonts.load('300 60px Onest','Ваш').catch(()=>{});Sheets.load(YOU,youSheet());continue}
    const im=new Image();im.src='data:image/webp;base64,'+(TEXL[i]||TEX[i]);
    try{await im.decode();Sheets.load(i,im)}catch(e){}
    if(!LEADS.includes(i)&&i%4===0)await new Promise(r=>setTimeout(r));
  }
}
function youSheet(){const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');x.fillStyle='#FFF243';x.fillRect(0,0,640,360);x.fillStyle='#15171a';x.font='300 76px Onest,Arial';x.letterSpacing='-3px';x.textAlign='center';x.textBaseline='middle';x.fillText('Ваш проект',320,184);return c}

/* ---------- мышь, палец, клик ---------- */
const tip=$('#tip'),heroEl=$('#hero');
const free=e=>!e.closest?.('a,button,input,textarea,dialog,.top,.chips,.case');
let overEl=null;
function hover(){
  const li=overEl?.closest?.('#grid li');let i=-1;
  if(li)i=+li.dataset.i;else if(overEl&&free(overEl)&&$('main').contains(overEl))i=Sheets.pick(poses,px,py);
  if(i!==hov){hov=i;document.body.style.cursor=i>=0?'pointer':'';
    if(i>=0&&!li){tip.textContent=i===YOU?'Ваш проект':CASES[i].t+(CASES[i].d?', '+CASES[i].d:'');tip.classList.add('on')}else tip.classList.remove('on')}
  if(hov>=0){const w=tip.offsetWidth;tip.style.transform=`translate(${clamp(px+18,8,W-w-8)}px,${clamp(py+20,8,H-44)}px)`}
}
const shelfAt=e=>{const s=e.target.closest?.('.shelf');shelfH.fill(null);if(s){const r=s.getBoundingClientRect(),n=SHELF[+s.dataset.k].length,g=geo.shelf[+s.dataset.k],w=Math.min(g.h*.86/.5625,g.w*.46),span=Math.min((g.w-w*.9)/Math.max(n-1,1),w*.36)*(n-1);shelfH[+s.dataset.k]=clamp((e.clientX-r.left-(r.width-span)/2)/Math.max(span,1),0,1)}};
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;overEl=e.target;if(e.pointerType==='mouse'){tx=px/W;ty=py/H}shelfAt(e);
  if(drag){const d=e.clientX-drag.x;if(Math.abs(e.clientX-drag.x0)>6)drag.moved=true;flow+=d*.00022;vel=lerp(vel,d*.00022/Math.max((e.timeStamp-drag.t)/1000,.008),.3);drag.x=e.clientX;drag.t=e.timeStamp}});
heroEl.addEventListener('pointerdown',e=>{if(!free(e.target)||e.button)return;drag={x:e.clientX,x0:e.clientX,t:e.timeStamp};});
let wasDrag=false;
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{wasDrag=!!drag?.moved;drag=null}));
document.documentElement.addEventListener('pointerleave',()=>{px=-1;hov=-1;overEl=null;shelfH.fill(null);tip.classList.remove('on');tx=.5;ty=.4});
$('main').addEventListener('click',e=>{if(!Sheets||!free(e.target)||wasDrag)return;const i=Sheets.pick(poses,e.clientX,e.clientY);if(i===YOU)openOrder('');else if(i>=0)goCase(CASES[i])});
$('#grid').addEventListener('focusin',e=>{const li=e.target.closest('li');if(li&&e.target.matches(':focus-visible'))hov=+li.dataset.i});
$('#grid').addEventListener('focusout',()=>hov=-1);
$('#deckNav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)scrollTo({top:geo.deck.y+(geo.deck.h-H)*(+b.dataset.k+.12)/(LEADS.length-1+.62)})});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const g=b.dataset.g;lis.forEach((li,i)=>li.hidden=!!g&&i!==YOU&&CASES[i].g!==g);
  b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});measure();
  const y=geo.works.y+90;if(scrollY>y+200)scrollTo({top:y})});

/* ---------- страница кейса ---------- */
const caseEl=$('#case');let opened=null,backTo=null,hideOpen=false,token=0;
const nextOf=c=>{const k=LEADS.indexOf(c.i);if(k>=0)return CASES[LEADS[(k+1)%LEADS.length]];const s=CASES.filter(o=>o.g===c.g);return s[(s.indexOf(c)+1)%s.length]};
const same=c=>c.tags.join('').toLowerCase().replace(/[^a-zа-яё]/g,'')===c.x.toLowerCase().replace(/[^a-zа-яё]/g,'');
const shotOf=i=>TEXL[i]?`${M}lead/${n2(i)}w.webp`:thumb(i);
const did=c=>c.x.length>18?c.x:`${c.t}: ${c.d}.`;
function caseHtml(c){const n=nextOf(c);
  return `<button class="c-back">← Все работы</button>
  <header class="c-head"><h1>${esc(c.t)}</h1><p class="fade">${esc(cap(c.d))}</p></header>
  <div class="c-shot"><img src="${shotOf(c.i)}" alt="Сайт «${esc(c.t)}»"></div>
  <section class="c-facts"><div><h2>Что сделали</h2><p>${esc(did(c))}</p>${c.tags.length&&!same(c)?`<ul class="c-tags">${c.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${c.url?`<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть сайт</a>`:''}</div>
    <div class="blank"><h2>Задача</h2><p>Место для вашего текста: с чем пришёл клиент.</p></div><div class="blank"><h2>Результат</h2><p>Место для ваших цифр: заявки, брони, позиции в поиске.</p></div></section>
  ${c.i===0?`<section class="c-strip" tabindex="0" aria-label="Что внутри сайта">${['menu','filter','booking','mobile','promo','booklet'].map(k=>BADEN.find(b=>b.k===k)).map(f=>`<figure><img src="${M}baden/${f.k}.webp" alt=""><figcaption><b>${f.t}</b>${f.x}</figcaption></figure>`).join('')}</section>`:''}
  <section class="c-all"><h2>Проект целиком</h2><div class="c-cols"></div></section>
  <a class="c-next" href="#case=${esc(n.id)}"><div><span>Следующий кейс</span><h2>${esc(n.t)}</h2></div><img src="${shotOf(n.i)}" alt=""></a>`}
/* длинная страница, разложенная колонками, чтобы увидеть её всю сразу */
function columns(c){const box=$('.c-cols',caseEl),im=new Image();im.onload=()=>{const ar=im.naturalHeight/im.naturalWidth,w=box.clientWidth||1100,gap=phone?10:18,max=phone?4:6;let n=1;
    for(;n<max;n++){const cw=(w-gap*(n-1))/n;if(cw*ar/n<=Math.max(phone?900:760,H*.9))break}
    const cw=(w-gap*(n-1))/n;box.innerHTML='';for(let k=0;k<n;k++){const d=document.createElement('div');d.style.aspectRatio=`${1}/${ar/n}`;if(n===1)d.style.maxWidth=Math.min(im.naturalWidth,w)+'px';const g=new Image();g.src=im.src;g.alt=k?'':`Проект «${c.t}» целиком`;g.style.transform=`translateY(${-100*k/n}%)`;d.append(g);box.append(d)}};im.src=long(c.i)}
const tween=(from,to,ms,fn)=>new Promise(r=>{if(calm){fn(to);return r()}const t0=performance.now(),my=++token;(function f(t){if(my!==token)return r();const k=clamp((t-t0)/ms,0,1);fn(lerp(from,to,k));k<1?requestAnimationFrame(f):r()})(t0)});
async function openCase(c,direct){
  if(!opened)backTo=document.activeElement;const from=opened;opened=c;tip.classList.remove('on');hov=-1;document.body.style.cursor='';
  const render=()=>{caseEl.classList.remove('ready','in');caseEl.innerHTML=caseHtml(c);caseEl.hidden=false;caseEl.scrollTop=0;columns(c);$('.c-back',caseEl).onclick=leaveCase;$('.c-next',caseEl).onclick=nextClick;caseEl.focus({preventScroll:true})};
  if(from||direct||!Sheets){render();document.body.classList.add('locked');openI=c.i;openT=1;hideOpen=true;caseEl.classList.add('ready');requestAnimationFrame(()=>caseEl.classList.add('in'));return}
  render();document.body.classList.add('locked');openI=c.i;hideOpen=false;const shot=$('.c-shot',caseEl);openRect=()=>shot.getBoundingClientRect();
  requestAnimationFrame(()=>caseEl.classList.add('in'));
  if(!calm)$('h1',caseEl).animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});
  const im=$('img',shot);await Promise.all([tween(openT,1,1050,v=>openT=v),im.decode().catch(()=>{})]);if(opened!==c)return;
  caseEl.classList.add('ready');hideOpen=true;
}
async function nextClick(e){
  e.preventDefault();const id=decodeURIComponent(this.hash.slice(6)),im=$('img',this);
  if(!calm){const a=im.getBoundingClientRect(),w=Math.min(caseEl.clientWidth-2*parseFloat(getComputedStyle(caseEl).paddingLeft),(H-190)*16/9),fly=im.cloneNode();
    const headH=$('.c-head',caseEl).offsetHeight;Object.assign(fly.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',zIndex:30,margin:0,borderRadius:'14px',objectFit:'cover',objectPosition:'0 0'});
    document.body.append(fly);im.style.opacity=0;[...caseEl.children].forEach(x=>x.animate([{opacity:1},{opacity:0}],{duration:350,fill:'forwards'}));
    /* где окажется кадр в новом кейсе */
    const ghost=document.createElement('div');ghost.className='case ready';ghost.style.visibility='hidden';ghost.innerHTML=caseHtml(byId(id));document.body.append(ghost);const b=$('.c-shot',ghost).getBoundingClientRect();ghost.remove();
    await fly.animate([{},{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'}],{duration:850,easing:'cubic-bezier(.6,0,.1,1)',fill:'forwards'}).finished;
    goCase(byId(id));setTimeout(()=>fly.remove(),260);return}
  goCase(byId(id))}
async function closeCase(){
  if(!opened)return;const c=opened;opened=null;const shot=$('.c-shot',caseEl);
  if(shot&&shot.getBoundingClientRect().bottom<0)openRect=()=>({left:W/2-200,top:-400,width:400,height:225});else if(shot){const r=shot.getBoundingClientRect();openRect=()=>r}
  hideOpen=false;openI=c.i;caseEl.hidden=true;caseEl.innerHTML='';caseEl.classList.remove('ready','in');document.body.classList.remove('locked');
  backTo?.focus?.({preventScroll:true});await tween(openT,0,800,v=>openT=v);
}
addEventListener('hashchange',()=>{const c=hashCase();c?openCase(c):closeCase()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!order.open)leaveCase()});
$('.logo').onclick=e=>{e.preventDefault();if(opened)leaveCase();scrollTo({top:0})};
$$('.nav a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(opened)leaveCase();$(a.getAttribute('href')).scrollIntoView()}));

/* ---------- старт ---------- */
measure(true);{const t=N/(phone?11.6:14.4);flow=(phone?3:2)/t-rank0(YOU)-.028}
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>measure(true),80)});
document.fonts.ready.then(()=>measure(true));
if(Sheets)loadAll();requestAnimationFrame(frame);
if(hashCase())openCase(hashCase(),true);
