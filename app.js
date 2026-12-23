const app = document.getElementById('app'), nav = document.getElementById('nav');
const EXAMS = [
  ['Скрининг I триместра', 11, 13, 'УЗИ и анализ крови: развитие малыша и оценка хромосомных рисков.', 'Что показали результаты? Нужны ли дополнительные обследования?'],
  ['УЗИ II триместра', 19, 21, 'Подробный осмотр органов малыша, плаценты и вод.', 'Всё ли соответствует сроку? Где расположена плацента?'],
  ['Тест на гестационный диабет', 24, 28, 'Глюкозотолерантный тест натощак. О подготовке спросите врача заранее.', 'Нужен ли мне тест и как к нему готовиться?']];
let S = { profile: null, notes: [], paused: false }, tab = 'home', db;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const now = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
const ru = d => new Date(d * DAY).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const card = (t, body, cls = '') => `<section class="card ${cls}"><h2>${t}</h2>${body}</section>`;
const btn = (act, text, cls = '', arg = '') => `<button class="${cls}" data-act="${act}" data-arg="${arg}">${text}</button>`;

const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function open() {
  const r = indexedDB.open('moment', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('s');
  db = await req(r);
  S = await req(db.transaction('s').objectStore('s').get('state')) || S;
  navigator.storage?.persist?.();
}
const save = () => new Promise((ok, no) => {
  const t = db.transaction('s', 'readwrite');
  t.objectStore('s').put(S, 'state');
  t.oncomplete = ok;
  t.onerror = t.onabort = () => { alert('Не удалось сохранить. Освободите место на устройстве.'); no(t.error); };
});

async function share(name, text, type) {
  const file = new File([text], name, { type });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
}
function ics(i) {
  const [name, a, b] = EXAMS[i], c = calc(S.profile, now());
  const d = n => toISO(n).replace(/-/g, '');
  const from = c.start + a * 7;
  share('moment.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MOMENT//RU', 'BEGIN:VEVENT',
    `UID:moment-${i}@local`, `DTSTAMP:${d(now())}T000000Z`, `DTSTART;VALUE=DATE:${d(from)}`, `DTEND;VALUE=DATE:${d(from + 1)}`,
    `SUMMARY:${name}: записаться`, `DESCRIPTION:Окно: ${a}–${b} недель`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Напоминание', 'TRIGGER:-P3D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar');
}

function form() {
  const p = S.profile || { cycle: 28 };
  const sel = (n, t, opts) => `<label>${t}<select name="${n}">${opts.map(o => `<option ${p[n] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  return `<form id="f">
  <label>Первый день последней менструации<input type="date" name="lmp" required value="${esc(p.lmp)}" max="${toISO(now())}"></label>
  <label>Средняя длина цикла, дней<input type="number" name="cycle" min="21" max="45" required value="${esc(p.cycle)}"></label>
  ${sel('regular', 'Цикл регулярный?', ['Да', 'Нет'])}
  ${sel('confirmed', 'Беременность подтверждена?', ['Врачом', 'Тестом', 'Пока нет'])}
  ${sel('count', 'Сколько малышей?', ['Пока не знаю', 'Один', 'Двое или больше'])}
  <label>Дата родов от врача или по УЗИ, если есть<input type="date" name="doctorDue" value="${esc(p.doctorDue)}"></label>
  <button>Сохранить</button></form>`;
}
const urgent = () => `<h1>Когда срочно к врачу</h1>
<div class="card pink"><h2>Звоните 103 или 112, не ждите</h2>• кровотечение
• сильная или нарастающая боль в животе
• подтекание жидкости
• сильная головная боль, нарушения зрения
• боль в груди, сильная одышка, обморок
• высокая температура, резкое ухудшение самочувствия
• резкие отёки лица или рук
• регулярные схватки до 37 недель
• малыш стал шевелиться меньше обычного</div>
<a href="tel:103"><button>Позвонить 103</button></a>`;

const views = {
  home() {
    if (S.paused) return `<h1>Отсчёт остановлен</h1>${btn('resume', 'Возобновить')}`;
    const p = S.profile, c = calc(p, now());
    const next = EXAMS.find(e => c.weeks <= e[2]);
    return `<h1>Доброе утро, мама ❤️</h1><p>Идёт ${c.weeks + 1}-я неделя, ${c.trimester}-й триместр</p>
    <div class="card pink big">${c.weeks} нед. ${c.days} дн.</div>
    ${card(c.left > 0 ? `До встречи примерно ${c.left} дн.` : 'Предполагаемая дата родов наступила', `<p>Предполагаемая дата: ${ru(c.due)}</p>${c.left <= 0 ? '<p>Свяжитесь со своим врачом.</p>' : `<p>Следующая неделя начнётся ${ru(c.start + (c.weeks + 1) * 7)}</p>`}`)}
    ${p.confirmed === 'Пока нет' ? card('Подтвердите беременность', 'Сделайте тест и запишитесь к врачу.') : ''}
    ${p.regular === 'Нет' && !p.doctorDue ? card('Срок приблизительный', 'При нерегулярном цикле уточните его по УЗИ.') : ''}
    ${p.count === 'Двое или больше' ? card('Многоплодная беременность', 'Сроки обследований и родов могут отличаться. Ориентируйтесь на план врача.') : ''}
    ${next ? card('Ближайшее обследование', `${next[0]}: ${next[1]}–${next[2]} недель`, 'green') : ''}
    ${btn('tab', 'Когда срочно к врачу', 'alt', 'urgent')}`;
  },
  baby() {
    if (S.paused) return views.home();
    const c = calc(S.profile, now());
    let rows = '';
    for (let w = 1; w <= 40; w++) rows += `<div class="card ${w === c.weeks + 1 ? 'pink' : ''}">${w}-я неделя: с ${ru(c.start + (w - 1) * 7)}</div>`;
    return `<h1>Календарь недель</h1><p class="muted">Описания развития малыша появятся в следующей части.</p>${rows}`;
  },
  health() {
    if (S.paused) return views.home();
    const c = calc(S.profile, now());
    return `<h1>Обследования</h1><p class="muted">Ориентир по российским рекомендациям. Врачом приложения не проверено, ваш план определяет ваш врач.</p>` +
      EXAMS.map((e, i) => card(e[0], `<p>${e[1]}–${e[2]} недель: ${ru(c.start + e[1] * 7)} – ${ru(c.start + e[2] * 7 + 6)}</p><p>${e[3]}</p><p><b>Спросить:</b> ${e[4]}</p>${btn('ics', 'Добавить в календарь', 'alt', i)}`)).join('') +
      btn('tab', 'Когда срочно к врачу', '', 'urgent');
  },
  diary() {
    return `<h1>Дневник</h1><form id="n"><label>Как вы себя чувствуете? Что запомнить?<textarea name="text" rows="3" required></textarea></label><button>Записать</button></form>` +
      S.notes.map((n, i) => `<div class="card"><p class="muted">${ru(n.day)}</p>${esc(n.text)}${btn('del', 'Удалить запись', 'alt', i)}</div>`).join('');
  },
  profile() {
    return `<h1>Профиль</h1>${form()}
    ${card('Резервная копия', `<p>Сохраняйте копию раз в неделю в «Файлы» или iCloud.</p>${btn('export', 'Сохранить копию')}<label>Восстановить из копии<input type="file" id="imp" accept=".json,application/json"></label>`)}
    ${btn('pause', S.paused ? 'Возобновить отсчёт' : 'Остановить отсчёт', 'alt', '')}${btn('wipe', 'Удалить все данные', 'alt')}`;
  },
  urgent
};

function render() {
  if (!S.profile) {
    nav.hidden = true;
    const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    app.innerHTML = `<h1>Добро пожаловать в MOMENT</h1><p>Приложение помогает следить за сроком. Оно не заменяет врача.</p>
    ${installed ? '' : card('Сначала установите', 'В Safari нажмите «Поделиться», затем «На экран Домой» и «Добавить». Потом откройте MOMENT по значку и заполните анкету там.', 'green')}${form()}
    <label>Уже есть копия? Восстановить<input type="file" id="imp" accept=".json,application/json"></label>`;
    return;
  }
  nav.hidden = false;
  nav.innerHTML = [['home', 'Главная'], ['baby', 'Малыш'], ['health', 'Здоровье'], ['diary', 'Дневник'], ['profile', 'Профиль']]
    .map(([k, t]) => `<button data-act="tab" data-arg="${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  app.innerHTML = views[tab]();
}

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const { act, arg } = b.dataset;
  if (act === 'tab') { tab = arg; scrollTo(0, 0); }
  if (act === 'ics') return ics(+arg);
  if (act === 'export') return share(`moment-${toISO(now())}.json`, JSON.stringify(S), 'application/json');
  if (act === 'pause' || act === 'resume') { S.paused = !S.paused; await save(); }
  if (act === 'del') { if (!confirm('Удалить запись?')) return; S.notes.splice(+arg, 1); await save(); }
  if (act === 'wipe') { if (!confirm('Удалить все данные без возможности восстановления?')) return; S = { profile: null, notes: [], paused: false }; tab = 'home'; await save(); }
  render();
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  if (e.target.id === 'n') S.notes.unshift({ day: now(), text: data.text });
  else {
    const age = calc(data, now()).age;
    if (age < 0 || age > 308) return alert('Проверьте даты: срок получается вне диапазона 0–44 недель.');
    S.profile = data; tab = 'home';
  }
  await save(); render();
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'imp' || !e.target.files[0]) return;
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (!d.profile || !Number.isFinite(toDay(d.profile.lmp)) || !Array.isArray(d.notes)) throw 0;
    if (S.profile && !confirm('Заменить текущие данные данными из копии?')) return;
    S = d; await save(); tab = 'home'; render();
  } catch { alert('Это не похоже на копию MOMENT. Данные не изменены.'); }
});
open().then(() => { render(); navigator.serviceWorker?.register('sw.js'); })
  .catch(() => { app.textContent = 'Не удалось открыть хранилище. Выйдите из частного режима и обновите страницу.'; });
