/* Вариант 2: одна линия выходит из буквы D, обводит кейсы, проходит этапы и становится кнопкой */
const SIX=[0,1,3,4,8,18];
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const css=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n));
const small=()=>innerWidth<=900;

/* ---------- наполнение ---------- */
$('#cases').innerHTML=SIX.map(i=>{const c=CASES[i],h='#case='+esc(c.id);return `<article class="cs">
  <a class="fr" href="${h}" tabindex="-1" aria-hidden="true"><img src="${long(i)}" alt=""><em>Смотреть кейс</em></a>
  <div class="cs-t"><h2><a href="${h}">${esc(c.t)}</a></h2><p class="d">${esc(cap1(c.d))}</p>${c.x?`<p>${esc(c.x)}</p>`:''}
  <ul class="tags">${c.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><a class="go" href="${h}">Смотреть кейс</a></div></article>`}).join('');
const others=CASES.filter(c=>!SIX.includes(c.i));
$('#strip').innerHTML=[0,1,2].map(r=>`<div>${others.filter((_,k)=>k%3===r).map(c=>`<a href="#case=${esc(c.id)}"><img src="${thumb(c.i)}" alt="" loading="lazy"><span>${esc(c.t)}</span></a>`).join('')}</div>`).join('');
$('#stepl').innerHTML=STEPS.map((s,n)=>`<li class="st" style="--n:${n}"><b>${n+1}</b><h3>${s.t}</h3><p>${s.x}</p></li>`).join('');
$('#servg').innerHTML=SERVICES.map(s=>`<div class="sv"><h3>${s.t}</h3><ul>${s.i.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');

/* картинки внутри буквы D */
const dbox=$('#dbox');
dbox.innerHTML=`<svg width="0" height="0" style="position:absolute"><clipPath id="dclip" clipPathUnits="objectBoundingBox"><path d="M0 0H.46C.83 0 1 .21 1 .5S.83 1 .46 1H0Z"/></clipPath></svg><div class="d-clip" style="clip-path:url(#dclip)">${[0,52,8,54,18].map(i=>`<i style="background-image:url(${hero(i)})"></i>`).join('')}</div>`;
const slides=$$('i',dbox);let sl=0;slides[0].classList.add('on');
if(!calm)setInterval(()=>{slides[sl].classList.remove('on');sl=(sl+1)%slides.length;slides[sl].classList.add('on')},3200);

/* ---------- линия ---------- */
/* ломаная со скруглёнными углами */
function round(pts,r){
  const p=pts.filter((a,i)=>!i||Math.hypot(a[0]-pts[i-1][0],a[1]-pts[i-1][1])>1);let d='';
  for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],c=p[i+1];
    if(!c){d+=`L${b[0]} ${b[1]}`;break}
    const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),q=Math.min(r,l1/2,l2/2);
    const u=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],v=[(c[0]-b[0])/l2,(c[1]-b[1])/l2],k=u[0]*v[1]-u[1]*v[0];
    d+=`L${b[0]-u[0]*q} ${b[1]-u[1]*q}`;if(Math.abs(k)>.01)d+=`A${q} ${q} 0 0 ${k>0?1:0} ${b[0]+v[0]*q} ${b[1]+v[1]*q}`}
  return d;
}
class Line{
  constructor(root,scroller,build){this.root=root;this.sc=scroller;this.build=build;
    root.insertAdjacentHTML('afterbegin','<svg class="line" aria-hidden="true"><path/></svg>');
    this.svg=$('.line',root);this.p=$('path',this.svg);this.cur=0;this.min=0;
    this.ro=new ResizeObserver(()=>{clearTimeout(this.t);this.t=setTimeout(()=>this.layout(),80)});this.ro.observe(root);this.layout();this.tick=this.tick.bind(this);requestAnimationFrame(this.tick)}
  box(el){const o=this.root.getBoundingClientRect(),r=el.getBoundingClientRect();return{l:r.left-o.left,r:r.right-o.left,t:r.top-o.top,b:r.bottom-o.top,w:r.width,h:r.height}}
  layout(){const R=this.root;this.svg.setAttribute('width',R.offsetWidth);this.svg.setAttribute('height',R.offsetHeight);
    const {d,min}=this.build(this);this.p.setAttribute('d',d);this.len=this.p.getTotalLength();
    if(min){const t=document.createElementNS('http://www.w3.org/2000/svg','path');t.setAttribute('d',min);this.min=t.getTotalLength()}
    const n=Math.ceil(this.len/14);this.step=this.len/n;this.tab=new Float32Array(n+1);let m=0;
    for(let i=0;i<=n;i++){m=Math.max(m,this.p.getPointAtLength(i*this.step).y);this.tab[i]=m}
    this.p.style.strokeDasharray=`${this.len} ${this.len+200}`;this.last=-1}
  /* длина линии, при которой её конец стоит на высоте y */
  at(y){let a=0,b=this.tab.length-1;if(this.tab[b]<=y)return this.len;while(a<b){const m=a+b>>1;this.tab[m]<=y?a=m+1:b=m}return a*this.step}
  tick(){if(this.dead)return;requestAnimationFrame(this.tick);
    const top=-this.root.getBoundingClientRect().top+(this.sc===window?0:0),vh=innerHeight;
    const atEnd=this.root.offsetHeight-top-vh<4;
    const goal=calm||atEnd?this.len:Math.max(this.min,this.at(top+vh*.68));
    const diff=goal-this.cur;this.cur=calm?goal:Math.abs(diff)<.5?goal:this.cur+diff*.07+Math.sign(diff)*Math.min(Math.abs(diff),2);
    if(this.cur!==this.last){this.last=this.cur;this.p.style.strokeDashoffset=this.len-this.cur;this.headY=this.tab[Math.min(this.tab.length-1,Math.round(this.cur/this.step))];this.on?.()}}
  kill(){this.dead=1;this.ro.disconnect()}
}
/* обвести рамки: заходим сверху, внешняя сторона, низ, выходим у внутреннего края */
function wrap(L,frames,start,firstLeft=true,last=false){
  const o=css('--gap')+css('--sw')/2,pts=[...start];
  frames.forEach((f,k)=>{const b=L.box(f),left=(k%2===0)===firstLeft,out=left?b.l-o:b.r+o,inn=left?b.r+o:b.l-o,x=pts.at(-1)[0];
    pts.push([x,b.t-o],[out,b.t-o],[out,b.b+o]);if(k<frames.length-1||!last)pts.push([inn,b.b+o])});
  return pts;
}
const mainLine=new Line($('main'),window,L=>{
  const sw=css('--sw'),r=css('--r'),D=L.box(dbox),o=sw/2;
  const l=D.l-o,t=D.t-o,b=D.b+o,w=D.w+sw;
  const dd=`M${l} ${b}L${l} ${t}H${l+w*.46}C${l+w*.83} ${t} ${l+w} ${t+(b-t)*.21} ${l+w} ${t+(b-t)*.5}S${l+w*.83} ${b} ${l+w*.46} ${b}`;
  const fr=$$('.cs .fr'),f0=L.box(fr[0]),g=css('--gap')+o;
  let pts=wrap(L,fr,[[l+w*.46,b],[f0.l-g,b]],true,true);
  const st=$$('.st b').map(e=>L.box(e)),x=pts.at(-1)[0];
  if(small()){const c=st[0].l+st[0].w/2,y0=st[0].t-44;pts.push([x,y0],[c,y0],[c,st[4].b+30])}
  else{const c=st.map(s=>[s.l+s.w/2,s.t+s.h/2]);pts.push([x,c[0][1]-90],[c[0][0],c[0][1]-90]);
    c.forEach((p,k)=>{pts.push(p);if(c[k+1])pts.push([c[k+1][0],p[1]])})}
  const e=L.box($('#endb')),lx=pts.at(-1)[0],edge=small()?L.root.offsetWidth-14:Math.min(L.root.offsetWidth-sw,L.box($('.serv-g')).r+g);
  const mid=(e.l+e.r)/2;pts.push([lx,L.box($('.steps')).b-40]);
  pts.push([edge,L.box($('.steps')).b-40],[edge,e.t-60],[mid,e.t-60],[mid,e.t+e.h/2]);
  return{d:dd+round(pts,r),min:dd+`L${f0.l-g+r} ${b}`};
});
mainLine.on=()=>{$$('.st').forEach(s=>s.classList.toggle('on',mainLine.box($('b',s)).t<mainLine.headY-6))};

/* страницы внутри рамок и ленты едут вместе с прокруткой */
const strips=$$('#strip>div');
function drift(root){
  $$('.fr[data-long] img, .cs .fr img',root).forEach(im=>{const f=im.parentElement,r=f.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
    const p=clamp((innerHeight-r.top)/(innerHeight+r.height),0,1),max=Math.max(0,im.offsetHeight-r.height),run=f.dataset.long?max:Math.min(max,r.height*2.2);
    im.style.transform=`translateY(${-run*clamp((p-.25)/.6,0,1)}px)`});
}
let lastY=0;
function onScroll(){const y=scrollY;drift(document);
  $('.top').classList.toggle('up',y>lastY&&y>200);lastY=y;
  const r=$('#strip').getBoundingClientRect(),p=(innerHeight-r.top)/(innerHeight+r.height);
  strips.forEach((s,k)=>{const over=s.offsetWidth-innerWidth;s.style.transform=`translateX(${-over*(k%2?1-clamp(p,0,1):clamp(p,0,1))*.55-over*.2}px)`});
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

/* ---------- страница кейса ---------- */
const caseEl=$('#case');let opened=null,cLine=null,backTo=null,origin=null;
const nextOf=c=>{const s=SIX.includes(c.i)?SIX.map(i=>CASES[i]):CASES.filter(o=>o.g===c.g);return s[(s.indexOf(c)+1)%s.length]};
function openCase(c,direct){
  if(!opened)backTo=document.activeElement;opened=c;cLine?.kill();
  const n=nextOf(c),feats=c.i===0?BADEN:[];
  caseEl.innerHTML=`<div class="case-in"><button class="c-x" aria-label="Закрыть кейс">✕</button>
   <header class="c-h"><h2>${esc(c.t)}</h2><p>${esc(cap1(c.d))}</p></header>
   <section class="c-3"><div><h3>Задача</h3><p class="need">Одна-две фразы от вас: с чем пришёл клиент.</p></div>
    <div><h3>Что сделали</h3><p>${esc(c.x||cap1(c.d)+'.')}</p>${c.tags.length?`<ul class="tags">${c.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${c.url?`<a class="go" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть сайт</a>`:''}</div>
    <div><h3>Результат</h3><p class="need">Место для цифр: заявки, брони, позиции в поиске.</p></div></section>
   ${feats.map((f,k)=>`<section class="c-f${k%2?' r':''}"><div class="fr"><img src="${M}baden/${f.k}.webp" alt="${f.t}"></div><div><h3>${f.t}</h3><p>${f.x}</p></div></section>`).join('')}
   <section class="c-w"><div class="fr" data-long="1"><img src="${long(c.i)}" alt="Страница проекта «${esc(c.t)}» целиком"></div></section>
   <a class="c-n" href="#case=${esc(n.id)}"><span>Следующий кейс</span><b>${esc(n.t)}</b></a></div>`;
  caseEl.hidden=false;caseEl.scrollTop=0;document.body.classList.add('locked');
  $('.c-x',caseEl).onclick=leaveCase;
  const root=$('.case-in',caseEl);
  if(!calm&&!direct){const o=origin||{left:innerWidth/2,right:innerWidth/2,top:innerHeight/2,bottom:innerHeight/2};
    caseEl.animate([{clipPath:`inset(${Math.max(0,o.top)}px ${Math.max(0,innerWidth-o.right)}px ${Math.max(0,innerHeight-o.bottom)}px ${Math.max(0,o.left)}px round 18px)`,background:'#FFE100'},{background:'#FFE100',offset:.55},{clipPath:'inset(0 0 0 0 round 0px)',background:'#fff'}],{duration:850,easing:'cubic-bezier(.6,0,.1,1)'});
    [...root.children].forEach(e=>e.classList.contains('c-x')||e.animate([{opacity:0,transform:'translateY(50px)'},{opacity:1,transform:'none'}],{duration:550,delay:380,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
  origin=null;
  setTimeout(()=>{if(opened!==c)return;cLine=new Line(root,caseEl,L=>{
    const r=css('--r'),h=L.box($('.c-3',root)),pad=L.box($('.c-3>div',root)).l,y=h.t+(small()?28:44),e=L.box($('.c-n',root)),fr=$$('.fr',root),mid=(e.l+e.r)/2;
    const right=L.root.offsetWidth-(small()?14:pad/2);let start=[[pad,y],[right,y]];
    const f0=L.box(fr[0]);const pts=wrap(L,fr,[...start,[right,f0.t-(small()?26:46)],[f0.l-css('--gap')-css('--sw')/2,f0.t-(small()?26:46)]]);
    pts.push([pts.at(-1)[0],e.t-56],[mid,e.t-56],[mid,e.t+e.h/2]);
    return{d:`M${pad} ${y}`+round(pts,r),min:`M${pad} ${y}L${right-r} ${y}`}})},direct||calm?0:960);
  caseEl.onscroll=()=>drift(caseEl);drift(caseEl);caseEl.focus({preventScroll:true});
}
function closeCase(){if(!opened)return;opened=null;cLine?.kill();cLine=null;document.body.classList.remove('locked');
  const end=()=>{if(!opened){caseEl.hidden=true;caseEl.innerHTML=''}};
  calm?end():caseEl.animate([{clipPath:'inset(0 0 0 0 round 0px)'},{clipPath:'inset(0 0 100% 0 round 0px)'}],{duration:480,easing:'cubic-bezier(.6,0,.1,1)'}).onfinish=end;
  backTo?.focus?.({preventScroll:true})}
/* запомнить, откуда раскрывать */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#case="]');if(a){const f=a.closest('.cs')?.querySelector('.fr')||a;origin=f.getBoundingClientRect()}});
addEventListener('hashchange',()=>{const c=hashCase();c?openCase(c):closeCase()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!order.open)leaveCase()});
$('.logo').onclick=e=>{e.preventDefault();scrollTo({top:0})};
if(hashCase())openCase(hashCase(),true);
