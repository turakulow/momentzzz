const W=[[2,'ещё нет эмбриона','Срок считают от менструации: идёт подготовка и зачатие.','Обычные ощущения цикла.'],[4,'меньше 1 мм','Зародыш прикрепляется в матке.','Задержка, чувствительность груди.'],[6,'около 5 мм','Формируются нервная трубка и сердце.','Тошнота, усталость, частое мочеиспускание.'],[8,'около 1,5 см','Растут зачатки рук и ног.','Тошнота и перепады настроения.'],[10,'около 3 см','Заложены основные органы.','Усталость, изжога.'],[13,'около 7 см','Органы созревают, формируются ногти.','Тошнота часто слабеет.'],[17,'около 12 см до копчика','Малыш двигается, крепнут кости.','Растёт живот.'],[22,'около 25 см, 400 г','Развивается слух, появляется режим сна.','Возможны первые шевеления, боли в спине.'],[27,'около 35 см, 900 г','Созревают лёгкие и мозг, открываются глаза.','Изжога, судороги в ногах.'],[31,'около 40 см, 1,5 кг','Набирается подкожный жир.','Одышка при нагрузке, тренировочные схватки.'],[36,'около 46 см, 2,5 кг','Малыш обычно поворачивается головой вниз.','Давление на таз, трудно найти позу для сна.'],[40,'около 50 см, 3,3 кг','Малыш готов к рождению.','Предвестники родов.']];
const BAG=['Паспорт','Полис ОМС и СНИЛС','Обменная карта','Родовой сертификат, если выдан','Телефон и зарядка','Моющиеся тапочки','Халат и сорочка','Послеродовые прокладки','Бельё для кормления','Средства гигиены','Вода','Одежда и подгузники для малыша'];
EXAMS.push(['Первый визит и анализы',4,11,'Постановка на учёт, анализы крови и мочи.','Какие анализы сдать и что принимать?'],['УЗИ III триместра',30,34,'Рост и положение малыша, плацента.','Как лежит малыш?'],['КТГ (с 33 недель)',33,40,'Запись сердцебиения малыша.','Как часто делать КТГ?']);
EXAMS.sort((a,b)=>a[1]-b[1]);
const go=(to,t,c='')=>btn('tab',t,c,to), back=go('health','Назад','alt');
const inp=(n,t,type='text',extra='')=>`<label>${t}<input name="${n}" type="${type}" ${extra}></label>`;
const red=t=>`<div class="card pink"><b>${t}</b></div>`;
let week=null;

const gcal=(title,from,to,place)=>`<a target="_blank" rel="noopener" style="display:block;text-align:center;padding:12px;margin-top:8px;border:2px solid var(--accent);border-radius:16px;color:var(--accent);font-weight:700;text-decoration:none" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${from}/${to}&location=${encodeURIComponent(place||'')}">Добавить в Google Календарь</a>`;
const HINT='<p class="muted">Если файл для Apple только скачался: отправьте его себе в «Почту», нажмите вложение и выберите «Добавить все».</p>';
const plain=d=>toISO(d).replace(/-/g,'');
function sendIcs(title,start,end,place){
  const day=start.length===8?';VALUE=DATE':'';
  share('moment.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MOMENT//RU','BEGIN:VEVENT',`UID:${Date.now()}@moment`,`DTSTAMP:${plain(now())}T000000Z`,`DTSTART${day}:${start}`,`DTEND${day}:${end}`,`SUMMARY:${title.replace(/[\\;,\n]/g,' ')}`,`LOCATION:${(place||'').replace(/[\\;,\n]/g,' ')}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Напоминание','TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar');
}
const examDates=i=>{const d=calc(S.profile,now()).start+EXAMS[i][1]*7;return [plain(d),plain(d+1)]};
ics=i=>sendIcs(EXAMS[i][0]+': записаться',...examDates(i));
const vDates=v=>{const d=toDay(v.date);if(!v.time)return[plain(d),plain(d+1)];const h=+v.time.slice(0,2),m=v.time.slice(3);return[`${plain(d)}T${v.time.slice(0,2)}${m}00`,`${plain(h<23?d:d+1)}T${String((h+1)%24).padStart(2,'0')}${m}00`]};
const upcoming=()=>(S.visits||[]).filter(v=>toDay(v.date)>=now());

const oldHome=views.home;
views.home=()=>{const v=upcoming()[0];return oldHome()+(S.paused?'':(v?card('Мой ближайший визит',`${esc(v.title)}\n${ru(toDay(v.date))} ${esc(v.time)}`,'green'):'')+go('visits','Мои визиты'))};
views.health=()=>{if(S.paused)return views.home();return `<h1>Здоровье</h1>`+[['visits','Мои визиты'],['exams','Обследования по срокам'],['log','Самочувствие и показатели'],['kicks','Шевеления'],['ctr','Счётчик схваток'],['food','Питание'],['move','Активность'],['support','Поддержка'],['birth','Роды и после'],['bag','Сумка в роддом']].map(x=>go(x[0],x[1],'alt')).join('')+go('urgent','Когда срочно к врачу')};
views.exams=()=>{const c=calc(S.profile,now());return `<h1>Обследования</h1>${HINT}<p class="muted">Ориентир, врачом приложения не проверен. Ваш план определяет ваш врач.</p>`+EXAMS.map((e,i)=>card(e[0],`${e[1]}–${e[2]} недель: с ${ru(c.start+e[1]*7)}\n${e[3]}\nСпросить: ${e[4]}${gcal(e[0],...examDates(i))}${btn('ics','Файл для Календаря Apple','alt',i)}`)).join('')+back};
views.visits=()=>`<h1>Мои визиты</h1>${HINT}<form id="v">${inp('title','Куда или к кому','text','required')}${inp('date','Дата','date','required')}${inp('time','Время','time')}${inp('place','Адрес')}${inp('q','Вопросы врачу')}<button>Добавить визит</button></form>`+(S.visits||[]).map((v,i)=>card(esc(v.title),`${ru(toDay(v.date))} ${esc(v.time)}\n${esc(v.place)}${v.q?'\nВопросы: '+esc(v.q):''}${gcal(v.title,...vDates(v),v.place)}${btn('vcal','Файл для Календаря Apple','alt',i)}${btn('vdel','Удалить','alt',i)}`,toDay(v.date)<now()?'':'green')).join('')+back;

views.log=()=>{const l=S.logs||{},d=l[now()]||{},ws=Object.keys(l).sort((a,b)=>a-b).map(k=>+l[k].weight).filter(x=>x>0),min=Math.min(...ws),r=Math.max(...ws)-min||1;
const sel=(n,t)=>`<label>${t}<select name="${n}">${['—','Хорошо','Средне','Плохо'].map(o=>`<option ${d[n]===o?'selected':''}>${o}</option>`).join('')}</select></label>`;
return `<h1>Самочувствие</h1><form id="w">${sel('sleep','Сон')}${sel('energy','Энергия')}${sel('appetite','Аппетит')}${inp('symptoms','Тошнота, боли, изжога, отёки, другое','text',`value="${esc(d.symptoms)}"`)}${inp('weight','Вес, кг','number',`step="0.1" min="30" max="250" value="${esc(d.weight)}"`)}${inp('sys','Давление: верхнее','number',`min="60" max="260" value="${esc(d.sys)}"`)}${inp('dia','Давление: нижнее','number',`min="30" max="180" value="${esc(d.dia)}"`)}${inp('temp','Температура','number',`step="0.1" min="34" max="43" value="${esc(d.temp)}"`)}${inp('result','Результаты обследований','text',`value="${esc(d.result)}"`)}<button>Сохранить за сегодня</button></form>`
+(+d.sys>=160||+d.dia>=110?red('Очень высокое давление. Звоните 103.'):+d.sys>=140||+d.dia>=90?red('Давление повышено. Свяжитесь с врачом сегодня.'):'')+(+d.temp>=38?red('Высокая температура. Свяжитесь с врачом или звоните 103.'):'')
+(ws.length>1?card('Вес',`<svg viewBox="-5 -5 310 90" width="100%"><polyline fill="none" stroke="currentColor" stroke-width="3" points="${ws.map((w,i)=>`${i*300/(ws.length-1)},${80-(w-min)/r*80}`).join(' ')}"/></svg>${ws[0]} → ${ws.at(-1)} кг`):'')
+Object.keys(l).sort((a,b)=>b-a).slice(0,14).map(k=>card(ru(+k),esc([l[k].symptoms,l[k].weight&&l[k].weight+' кг',l[k].sys&&`${l[k].sys}/${l[k].dia}`,l[k].temp&&l[k].temp+' °C',l[k].result].filter(Boolean).join(', ')))).join('')+back};
views.kicks=()=>`<h1>Шевеления</h1><p>Отмечайте, когда чувствуете движения, чтобы знать привычный ритм малыша.</p>${red('Шевелений меньше обычного или они изменились: сразу к врачу или 103. Не ждите и не полагайтесь на счётчик.')}<div class="card big">${S.kicks?.[now()]||0}</div>${btn('kick','+ шевеление')}${back}`;
views.ctr=()=>{const l=S.ctr||[],on=l[0]&&!l[0][1];return `<h1>Схватки</h1>${btn('ctr',on?'Схватка закончилась':'Схватка началась')}${red('До 37 недель регулярные схватки, а на любом сроке кровотечение или отошедшие воды: звоните 103.')}`+l.slice(0,10).map((x,i)=>card(new Date(x[0]).toLocaleTimeString('ru-RU'),`Длилась: ${x[1]?Math.round((x[1]-x[0])/1000)+' с':'идёт'}${l[i+1]?`\nОт начала прошлой: ${Math.round((x[0]-l[i+1][0])/60000)} мин`:''}`)).join('')+(l.length?btn('cclear','Очистить','alt'):'')+back};
views.bag=()=>`<h1>Сумка в роддом</h1><p class="muted">Список роддома может отличаться, уточните заранее.</p>`+BAG.map((t,i)=>btn('bag',(S.bag?.[i]?'✓ ':'○ ')+t,S.bag?.[i]?'':'alt',i)).join('')+back;
views.birth=()=>`<h1>Роды и после</h1><p class="muted">Краткий черновик, врачом не проверен.</p>`+card('Тренировочные или родовые','Тренировочные нерегулярны и часто стихают при смене позы. Родовые становятся чаще, дольше и сильнее.')+card('Когда ехать','Регулярные схватки примерно каждые 5 минут, отошли воды, кровотечение или тревога. Порог заранее согласуйте с врачом.')+card('Обезболивание','Дыхание, свободная поза, душ; медикаментозные методы, в том числе эпидуральная анестезия. Обсудите с врачом заранее.')+card('Грудное вскармливание','Раннее прикладывание, кормление по требованию. Ребёнок захватывает не только сосок, но и часть ареолы.')+card('После родов','Отдых и помощь близких. Сильное кровотечение, температура, боль в груди или мысли навредить себе или ребёнку: 112.')+back;
const oldFood=views.food;
views.food=()=>oldFood()+card('Пример дня','Завтрак: овсянка с ягодами и орехами\nПерекус: пастеризованный творог\nОбед: суп, курица, гречка, салат\nПолдник: фрукт и кефир\nУжин: хорошо приготовленная рыба с овощами');

views.baby=()=>{if(S.paused)return views.home();const c=calc(S.profile,now()),cur=Math.min(40,Math.max(1,c.weeks+1));week??=cur;const w=W.find(x=>week<=x[0]);
return `<h1>${week}-я неделя</h1><p>с ${ru(c.start+(week-1)*7)}</p><svg viewBox="0 0 120 120" width="160" style="display:block;margin:auto" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="var(--pink)"/><circle cx="60" cy="60" r="${6+week}" fill="var(--accent)"/></svg>`+card('Размер',w[1])+card('Развитие малыша',w[2],'green')+card('Что может чувствовать мама',w[3]+'\nОтсутствие симптомов тоже бывает.')+`<p class="muted">Приблизительно, у каждого малыша свой темп. Врачом не проверено.</p><div style="display:flex;gap:8px">${btn('week','Предыдущая','alt',-1)}${btn('week','Следующая','',1)}</div>`+go('urgent','Когда срочно к врачу','alt')};

views.diary=()=>`<h1>Дневник</h1><form id="n"><label>Что запомнить?<textarea name="text" rows="3" required></textarea></label>${inp('photo','Фото','file','accept="image/*"')}<button>Записать</button></form>`+S.notes.map((n,i)=>`<div class="card"><p class="muted">${ru(n.day)}</p>${String(n.photo).startsWith('data:image/jpeg;base64,')?`<img src="${esc(n.photo)}" alt="" style="width:100%;border-radius:12px">`:''}${esc(n.text)}${btn('del','Удалить запись','alt',i)}</div>`).join('');
async function shrink(f){const i=await createImageBitmap(f),k=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}

document.addEventListener('submit',async e=>{const id=e.target.id;if(!['v','w','n'].includes(id))return;e.preventDefault();e.stopPropagation();
  const fd=new FormData(e.target),d=Object.fromEntries(fd);
  if(id==='v'){(S.visits||=[]).push(d);S.visits.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))}
  if(id==='w')(S.logs||={})[now()]=d;
  if(id==='n'){let photo;if(d.photo?.size)try{photo=await shrink(d.photo)}catch{alert('Фото не удалось прочитать.')}S.notes.unshift({day:now(),text:d.text,photo})}
  await save();render()},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const{act,arg}=b.dataset,i=+arg;
  if(act==='tab'){week=null;render();return}
  if(act==='vcal'){const v=S.visits[i];return sendIcs(v.title,...vDates(v),v.place)}
  if(act==='week'){week=Math.min(40,Math.max(1,week+i));return render()}
  if(act==='vdel'){if(!confirm('Удалить визит?'))return;S.visits.splice(i,1)}
  else if(act==='kick')(S.kicks||={})[now()]=(S.kicks[now()]||0)+1;
  else if(act==='ctr'){const l=S.ctr||=[];if(l[0]&&!l[0][1])l[0][1]=Date.now();else l.unshift([Date.now()])}
  else if(act==='cclear'){if(!confirm('Очистить список?'))return;S.ctr=[]}
  else if(act==='bag')(S.bag||={})[i]=!S.bag[i];
  else return;
  render();await save()});
