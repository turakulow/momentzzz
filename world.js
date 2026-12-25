(() => {
const N='Искорка|Семечко|Тихоня|Мечтатель|Любопытка|Улыбашка|Непоседа|Солнышко|Танцор|Соня|Задумка|Ромашка|Весельчак|Звоночек|Обнимашка|Клубочек|Подмигун|Прыгунок|Радость|Хохотушка|Пальчик|Кроха|Пушинка|Смешинка|Друг мишки|Путешественник|Сладкий сон|Ясный взгляд|Друг зайки|Праздник|Звёздочка|Доброе сердце|Нежность|Мишкина компания|Встречайте меня|Облачко'.split('|');
const T='Маленький огонёк начинает большую сказку.|Уютно свернулся и смотрит первые сны.|В сиреневом домике тихо и спокойно.|Улыбается чему-то очень хорошему.|Открыл глазки: что там интересного?|Дарит первую сказочную улыбку.|Машет ручками навстречу приключениям.|Светится радостью в своём пузыре.|Подмигивает и кружится.|Сладко дремлет под мягкое сияние.|Задумался о чём-то важном.|Расцветает, как весенний цветок.|Приготовил ножки для весёлой игры.|Звонко смеётся в сиреневом мире.|Обнимает коленки и отдыхает.|Свернулся мягким клубочком.|Шлёт маме озорной привет.|Тянется к радужным пузырькам.|Встречает день широкой улыбкой.|Смеётся и машет обеими ручками.|Прячет улыбку в ладошках.|Сидит уютно и смотрит на мир.|Любуется танцем пузырьков.|Видит самый тёплый сон.|Нашёл маленького белого друга.|Отправляется в сказочное плавание.|Спит, обняв лавандового мишку.|Смотрит внимательно и весело.|Не расстаётся с мягким зайкой.|Радуется так, что не удержать.|Поймал свою собственную звезду.|Держит сердечко для мамы.|Бережно обнимает тепло и любовь.|Дремлет рядом с плюшевым другом.|Раскинул ручки: скоро увидимся!|Отдыхает на облаке перед долгожданной встречей.'.split('|');
const pad=w=>String(w).padStart(2,'0'), src=w=>`assets/baby/week-${pad(w)}.webp`;
document.head.insertAdjacentHTML('beforeend',`<style>
.stage{perspective:800px;margin:12px auto;max-width:300px;text-align:center}
.tilt{transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out;position:relative;aspect-ratio:1}
.tilt:before{content:'';position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,#c9a7ff99,#f7c6e655 55%,#0000 72%);animation:glow 5s ease-in-out infinite}
.tilt:after{content:'';position:absolute;left:22%;right:22%;bottom:0;height:7%;border-radius:50%;background:#6d4aa533;filter:blur(8px)}
.tilt img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;cursor:zoom-in;filter:drop-shadow(0 14px 16px #6d4aa555);animation:enter .6s ease-out,bob 6s ease-in-out .6s infinite}
.tilt:active img{scale:1.06}
.wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:6px}
.wall button{margin:0;padding:4px;background:var(--card);color:var(--text);border:2px solid transparent;font-size:12px}
.wall button[aria-pressed=true]{border-color:#9b72e0;box-shadow:0 0 12px #c9a7ff}
.wall img{width:100%;aspect-ratio:1;display:block}
.zoom{background:#f4edfff5}
@keyframes enter{from{opacity:0;transform:translateX(24px) scale(.85)}}
@keyframes bob{50%{transform:translateY(-9px) rotate(1.5deg)}}
@keyframes glow{50%{opacity:.6;transform:scale(1.08)}}
@media(prefers-reduced-motion:reduce){.tilt *,.tilt:before{animation:none!important}.tilt{transform:none}}
</style>`);
const prev=views.baby;
views.baby=()=>{
  const h=prev(); if(S.paused) return h;
  if(week<5) return h+wall();
  const stage=`<div class="stage"><div class="tilt"><img src="${src(week)}" alt="Сказочный персонаж ${week}-й недели" data-zoom></div><h2>${N[week-5]}</h2><p>${T[week-5]}</p></div>`;
  let out=h;
  const nav=out.match(/<div style="display:flex;gap:8px">[\s\S]*?<\/div>/)?.[0]||'';
  out=out.replace(nav,'').replace(/<div class="art">[\s\S]*?<\/div>/,()=>stage+nav);
  return '<p class="muted">ZO Baby World</p>'+out+(window.DeviceOrientationEvent?.requestPermission?btn('motion','Включить объём при наклоне','alt'):'')+wall();
};
const wall=()=>`<h2>Все персонажи</h2><div class="wall">${N.map((n,i)=>`<button data-act="goweek" data-arg="${i+5}" aria-pressed="${week===i+5}" aria-label="${i+5}-я неделя, ${n}"><img src="${src(i+5)}" loading="lazy" width="68" height="68" alt="">${i+5}</button>`).join('')}</div>`;
const tilt=(x,y)=>{const t=document.querySelector('.tilt');if(t){t.style.setProperty('--ry',x+'deg');t.style.setProperty('--rx',y+'deg')}};
const lim=v=>Math.max(-14,Math.min(14,v));
const listen=()=>addEventListener('deviceorientation',e=>{if(e.gamma!=null)tilt(lim(e.gamma/2),lim((45-e.beta)/3))});
if(!window.DeviceOrientationEvent?.requestPermission) listen();
document.addEventListener('pointermove',e=>{const s=e.target.closest('.stage');if(!s)return;const r=s.getBoundingClientRect();tilt(lim((e.clientX-r.left-r.width/2)/8),lim((r.top+r.height/2-e.clientY)/12))});
let on=false;
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  if(b.dataset.act==='goweek'){week=+b.dataset.arg;render();scrollTo({top:0,behavior:'smooth'})}
  if(b.dataset.act==='motion'){if(!on&&await DeviceOrientationEvent.requestPermission().catch(()=>'')==='granted'){on=true;listen()}b.remove()}
});
})();
