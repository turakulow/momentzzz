(() => {
// [размер, сравнение, что происходит, источник размера]
const D = {
 5:['около 2 мм','кунжутное семечко','Развивается нервная система, начинает формироваться сердце.','NHS'],
 6:['около 6 мм','горошина','Появляются зачатки рук и ног и ямочки на месте ушей.','NHS'],
 7:['около 1 см','черника','Растёт голова, продолжают формироваться лицо и конечности.'],
 8:['около 1,6 см','малина','Формируется нос, намечаются пальчики.'],
 9:['около 2,2 см','вишня','Растут руки, появляются локти, формируются веки.'],
 10:['около 3 см','клубника','Ручки и ножки удлиняются, локти сгибаются.'],
 11:['около 4 см','инжир','Голова пока большая по сравнению с телом, пальчики разделяются.'],
 12:['около 5,4 см','слива','Органы и мышцы выросли, скелет постепенно твердеет.','NHS'],
 13:['около 7 см','персик','Всё больше похож на малыша. Уши развиваются, но он ещё не слышит.'],
 14:['около 8,5 см','киви','Малыш шевелит ножками, но вы этого пока, вероятно, не чувствуете. Работают почки.','NHS'],
 15:['около 10,1 см','яблоко','Появляется пушок лануго, растут брови и ресницы. Малыш начинает слышать.','NHS'],
 16:['около 11,6 см','авокадо','Двигает ручками и ножками, может сжимать кулачки.','NHS'],
 17:['около 12 см','гранат','Реагирует на громкие звуки, открывает и закрывает рот.','NHS'],
 18:['около 14,2 см','сладкий перец','Развиваются слух, осязание, глотание и сосание.','NHS'],
 19:['около 15,3 см','крупный помидор','Малыш набирает вес, формируются зачатки постоянных зубов.','NHS'],
 20:['около 25,6 см','банан','Середина пути. Кожу покрывает защитная смазка.','NHS'],
 21:['около 26,7 см','морковь','Растут волосы и брови, малыш слышит голоса.','NHS'],
 22:['около 27,8 см','батат','Развиваются лёгкие, малыш тренирует дыхательные движения.','NHS'],
 23:['около 28,9 см','манго','Ручки и ножки уже пропорциональны телу.','NHS'],
 24:['около 30 см','початок кукурузы','Тело пропорционально, малыш продолжает набирать вес.','NHS']};
const file = w => `assets/baby/week-${String(w).padStart(2,'0')}.webp`;
document.head.insertAdjacentHTML('beforeend', `<style>
.art{position:relative;max-width:280px;margin:12px auto;aspect-ratio:292/262;border-radius:32px;overflow:hidden;background:radial-gradient(circle,#b06ad0,#3d1760);box-shadow:0 0 36px #c77de688;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;animation:appear .6s ease-out}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:sway 6s ease-in-out infinite;cursor:zoom-in}
.zoom{position:fixed;inset:0;z-index:20;background:#1d0b30ee;display:flex;align-items:center;justify-content:center;padding:16px}
.zoom img{width:100%;max-width:580px;border-radius:32px;animation:appear .4s}
@keyframes appear{from{opacity:0;transform:scale(.85)}}
@keyframes sway{50%{transform:scale(1.05) translateY(-4px) rotate(1deg)}}
@media(prefers-reduced-motion:reduce){.art,.art img,.zoom img{animation:none}}
</style>`);
const art = w => `<div class="art">${w >= 5
  ? `<span>Иллюстрация ${w}-й недели ещё не создана</span><img src="${file(w)}" loading="lazy" alt="Сказочный образ малыша, ${w}-я неделя" data-zoom onerror="this.remove()">`
  : '<span>Иллюстрации начинаются с 5-й недели</span>'}</div>`;
const prev = views.baby;
views.baby = () => {
  if (S.paused) return prev();
  const old = prev(), d = D[week];
  if (!d) return old.replace(/<svg[\s\S]*?<\/svg>/, () => art(week));
  const start = calc(S.profile, now()).start;
  return `<h1>${week}-я неделя</h1><p>с ${ru(start + (week - 1) * 7)}</p>${art(week)}
  <div style="display:flex;gap:8px">${btn('week','Предыдущая','alt',-1)}${btn('week','Следующая','',1)}</div>
  ${card('Размер', `${d[0]}. Сравнение: ${d[1]}\n${week < 20 ? 'От макушки до копчика.' : 'От макушки до пяток.'} ${d[3] ? 'По данным NHS.' : 'Ориентировочно, по вторичным источникам.'}`)}
  ${card('Что происходит', d[2], 'green')}${card('Что может чувствовать мама', W.find(x => week <= x[0])[3] + '\nОтсутствие симптомов тоже бывает.')}
  <p class="muted">Художественный образ, не медицинская визуализация и не в масштабе. Темп развития у всех свой.</p>${btn('tab','Когда срочно к врачу','alt','urgent')}`;
};
document.addEventListener('click', e => {
  if (e.target.closest('.zoom')) return e.target.closest('.zoom').remove();
  const img = e.target.closest('[data-zoom]');
  if (img) document.body.insertAdjacentHTML('beforeend', `<div class="zoom" role="dialog" aria-label="Увеличенная иллюстрация, нажмите чтобы закрыть"><img src="${img.getAttribute('src')}" alt=""></div>`);
});
})();
