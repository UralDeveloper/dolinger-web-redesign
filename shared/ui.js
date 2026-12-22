/* Общее для трёх макетов: пути к картинкам, форма заявки, адрес кейса в ссылке */
const M='../shared/media/';
const n2=i=>String(i).padStart(2,'0');
const thumb=i=>`${M}t/${n2(i)}.webp`;
const hero=i=>CASES[i].h?`${M}hero/${n2(i)}.webp`:thumb(i);
const long=i=>`${M}long/${n2(i)}.webp`;
const vid=i=>`${M}v/${n2(i)}.mp4`;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const byId=id=>CASES.find(c=>c.id===id);
const plural=(n,a,b,c)=>{const d=n%10,h=n%100;return d===1&&h!==11?a:d>1&&d<5&&(h<12||h>14)?b:c};
const works=n=>`${n} ${plural(n,'работа','работы','работ')}`;
$$('[data-logo]').forEach(e=>e.innerHTML=LOGO);

/* Форма: в макете ничего никуда не отправляет */
const order=document.createElement('dialog');order.className='order';
order.innerHTML=`<form method="dialog" novalidate>
 <button type="button" class="order-x" aria-label="Закрыть">✕</button>
 <h2>Обсудим проект</h2><p class="order-sub">Оставьте контакты, и мы с вами свяжемся.</p>
 <label>Имя<input name="name" autocomplete="name"></label>
 <label>Телефон<input name="tel" type="tel" autocomplete="tel" placeholder="+7"></label>
 <label>Что нужно сделать<textarea name="msg" rows="3"></textarea></label>
 <p class="order-err" role="alert"></p>
 <button class="order-go">Отправить заявку</button></form>
 <div class="order-ok" hidden><h2>Заявка отправлена</h2><p>Это макет: данные никуда не ушли. На готовом сайте здесь будет настоящая отправка.</p><button type="button" class="order-go">Закрыть</button></div>`;
document.body.append(order);
function openOrder(msg){const f=$('form',order);f.hidden=false;$('.order-ok',order).hidden=true;$('.order-err',order).textContent='';if(msg)f.msg.value=msg;order.showModal()}
$('.order-x',order).onclick=()=>order.close();$('.order-ok button',order).onclick=()=>order.close();
order.addEventListener('click',e=>{if(e.target===order)order.close()});
$('form',order).addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.tel.value.replace(/\D/g,'').length<10){$('.order-err',order).textContent='Укажите телефон: не меньше 10 цифр.';f.tel.focus();return}
 f.hidden=true;$('.order-ok',order).hidden=false;f.reset()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-order]');if(b){e.preventDefault();openOrder(b.dataset.order)}});

/* Адрес кейса: #case=badenbaden — работает «Назад» и прямая ссылка */
const hashCase=()=>{const m=location.hash.match(/^#case=(.+)$/);return m?byId(decodeURIComponent(m[1])):null};
const goCase=c=>{location.hash='case='+encodeURIComponent(c.id)};
const leaveCase=()=>{history.pushState('','',location.pathname+location.search);dispatchEvent(new Event('hashchange'))};
