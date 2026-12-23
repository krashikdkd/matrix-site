const $ = selector => document.querySelector(selector);
const days = ['','Понедельник','Вторник','Среда','Четверг','Пятница'];
const groups = [
  {id:'start', title:'Начинающая группа', days:[2,4], time:'18:30 – 20:30', length:120},
  {id:'junior', title:'Младшая группа', days:[2,4], time:'17:30 – 18:30', length:60},
  {id:'middle', title:'Средняя группа', days:[1,3], time:'17:00 – 18:30', length:90},
  {id:'senior', title:'Старшая группа', days:[1,3,5], time:'18:30 – 20:30', length:120},
  {id:'gym', title:'Гимнастика', days:[2], time:'19:00 – 20:30', length:90},
  {id:'gymFr', title:'Гимнастика', days:[5], time:'17:00 – 18:20', length:80}
];
const dialog = $('#book'), group = $('#group'), slot = $('#slot'), draft = $('#message'), menu = $('.burger');
let chosenDay = 0;
const time = g => g.time.replaceAll(' ', '');
const abbr = ['','Пн','Вт','Ср','Чт','Пт'];
function schedule(day) {
  chosenDay = day;
  document.querySelectorAll('[data-day]').forEach(el => el.setAttribute('aria-pressed', Number(el.dataset.day) === day));
  const shown = groups.filter(g=> !day || g.days.includes(day));
  if(day) shown.sort((a,b)=>a.time.localeCompare(b.time));
  $('.table').innerHTML = shown.map(g => `<article class="row"><h3>${g.title}</h3>
    <div class="days">${g.days.map(d=>'<span'+(day===d?' class="active"':'')+'>'+abbr[d]+'</span>').join('')}</div>
    <div class="hours">${g.time}</div><span class="length">${g.length} мин</span>
    <button class="btn outline" data-book="${g.id}" aria-label="Записаться — ${g.title}, ${g.time}">Записаться<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 19 5M5 5h14v14"/></svg></button></article>`).join('');
}
schedule(0);
const editor = $('#editor');
const copy = $('#copyText');
const savedDrafts = new Map();
const inquiries = {
  price: 'Сколько стоят первое занятие и абонемент в MATRIX? Сколько тренировок входит в абонемент и какой у него срок действия?',
  parent: 'Можно ли родителю остаться на первой тренировке? Где можно подождать ребёнка?',
  hall: 'Подскажите, пожалуйста, по какому адресу пройдёт первое занятие нашей группы и где вход в зал?',
  level: 'Ребёнок уже занимался танцами. Подскажите, как выбрать группу в MATRIX и когда можно прийти на первое занятие?',
  other: ''
};
let holiday = false, picked = 0, inquiry;

const draftKey = () => group.value + '/' + picked;

for(const g of groups) {
  const title = g.title+' · '+g.days.map(d=>abbr[d]).join(', ')+' · '+time(g);
  group.add(new Option(title,g.id));
}
const current = () => groups.find(g=>g.id === group.value);
function defaultText() {
  if(holiday) return 'Здравствуйте! В какие дни на зимних каникулах можно прийти на первое занятие в MATRIX?';
  if(inquiry) return inquiry==='other' ? '' : 'Здравствуйте! ' + inquiries[inquiry];
  const g=current();
  if(!g) return 'Здравствуйте! Помогите подобрать группу для ребёнка в MATRIX. Когда можно прийти на первое занятие и сколько оно стоит?';
  const day=picked ? days[picked] : g.days.map(d=>days[d].toLowerCase()).join(' или ');
  return 'Здравствуйте! Хочу записать ребёнка на первое занятие в MATRIX. Интересует '+g.title.toLowerCase()+' ('+day.toLowerCase()+', '+time(g)+'). Есть ли места и сколько стоит занятие?';
}
function links() {
  const text=encodeURIComponent(draft.value.trim());
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&& navigator.maxTouchPoints>1);
  $('#telegram').href='https://t.me/vazhen1999';
  $('#sms').href='sms:+79339325920'+(ios?'&':'?')+'body='+text;
  $('#copyText span').textContent='Скопировать';
  $('#resetText').hidden=draft.value===defaultText();
  copy.disabled=!text;
  for(const a of [$('#telegram'),$('#sms')]) {
    a.setAttribute('aria-disabled', String(!text));
    if(!text) a.removeAttribute('href');
  }
  if(inquiry) {
    $('#sendHint').textContent=text ? 'Отправьте вопрос в выбранном приложении.' : 'Напишите вопрос, чтобы перейти в Telegram или СМС.';
    return;
  }
  $('#sendHint').textContent=!text?'Введите сообщение или верните исходный текст.':holiday?
    'Отправьте вопрос в приложении, чтобы получить расписание.':
    'Отправьте сообщение в приложении. Студия подтвердит время и адрес в ответе.';
}
function compose(){
  draft.value=savedDrafts.get(draftKey()) ?? defaultText();
  links();
}
function selectDay(day){
  picked=day;
  for(const btn of slot.children)btn.setAttribute('aria-pressed', Number(btn.value)===day);
  compose();
}
function updateGroup(day) {
  const g = current();
  $('#groupName').textContent = g ? g.title : 'Помогите подобрать';
  $('#classTime').textContent = g ? time(g) : '';
  $('#times').hidden=!g;
  $('#dayLabel').textContent=g?.days.length===1?'День занятия':'Удобный день';
  slot.replaceChildren();
  if (g) {
    const choices = g.days.length>1 ? [0,...g.days] : g.days;
    for (const d of choices) {
      const btn=document.createElement('button');
      btn.type='button';
      btn.value=d;
      btn.textContent= d ? (choices.length===1 ? days[d] : abbr[d]) : 'Любой';
      btn.setAttribute('aria-label',d?days[d]:'Любой день группы');
      slot.append(btn);
    }
    selectDay(choices.includes(day)?day:choices[0]);
  } else selectDay(0);
}
group.onchange=()=>updateGroup(chosenDay);
slot.onclick=e=>{const btn=e.target.closest('button');if(btn)selectDay(Number(btn.value))};
draft.oninput=()=>{
  savedDrafts.set(draftKey(),draft.value);
  links();
};
$('#resetText').onclick=()=>{savedDrafts.delete(draftKey());compose()};
for(const link of [$('#telegram'),$('#sms')])link.addEventListener('click',e=>{
  if(draft.value.trim())return;
  e.preventDefault();
  editor.open=true;
  draft.focus();
});
copy.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(draft.value);
    $('#copyText span').textContent='Скопировано';
  }catch{
    draft.focus();draft.select();
    $('#copyText span').textContent=document.execCommand('copy')?'Скопировано':'Выделено';
  }
};
function openBooking(el){
  savedDrafts.clear();
  holiday=el.hasAttribute('data-holidays');
  inquiry=el.dataset.inquiry;
  group.value=el.dataset.book;
  editor.open=!!inquiry;
  $('#classChoice').hidden=holiday || !!inquiry;
  draft.placeholder='Что хотите узнать о занятиях в MATRIX?';
  $('#holidayQuestion').hidden=!holiday;
  $('#modalHeading').textContent=inquiry?'Вопрос студии':holiday?'На каникулах':'Запись на занятие';
  $('#editor summary span').textContent=inquiry?'Ваш вопрос':holiday?'Посмотреть и изменить вопрос':'Посмотреть и изменить заявку';
  updateGroup(chosenDay);
  dialog.showModal();
  dialog.scrollTop=0;
}
function showMenu(open) {
  menu.setAttribute('aria-expanded',open);
  $('#menu').classList.toggle('open',open);
}
document.addEventListener('click',e=>{
  if(e.target.closest('.burger')){showMenu(menu.getAttribute('aria-expanded')!=='true');return}
  showMenu(false);
  const el=e.target.closest('[data-book]');
  if(el) openBooking(el);
  if(e.target===dialog||e.target.closest('.x'))dialog.close();
  const filter=e.target.closest('[data-day]');
  if(filter)schedule(+filter.dataset.day);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)});

const photo = $('#photo');
$('.team-shot').addEventListener('click', () => photo.showModal());
photo.querySelector('button').addEventListener('click', () => photo.close());
photo.addEventListener('click', event => {
  if (event.target === photo) photo.close();
});

$('#thisYear').textContent = Math.max(2026, new Date().getFullYear());
const bar = $('header');
const shade = () => bar.classList.toggle('solid', scrollY > 26);
shade();
addEventListener('scroll', shade, {passive:true});

function winter() {
  const panel = $('#weather'), button = $('#snow');
  const ctx = panel.getContext('2d',{alpha:true});
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let onscreen=true, enabled = !motion.matches;
  try {
    const saved = localStorage.getItem('matrix.winter');
    if(saved!==null) enabled = saved === 'on' && !motion.matches;
  }catch{}
  const rand = (a,b) => a + (b-a)*Math.random();
  const sprites = [0,.28,.66,1].map(blur=>{
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = 48;
    const c = stamp.getContext('2d');
    const g = c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'rgba(255,255,255,1)');
    g.addColorStop(.48-blur*.3,'rgba(255,253,248,.94)');
    g.addColorStop(.59+blur*.04,'rgba(255,250,242,'+(.06+blur*.25)+')');
    g.addColorStop(1,'rgba(255,245,230,0)');
    c.fillStyle=g;
    c.translate(24,24);c.rotate(rand(-.55,.55));c.scale(.79+.21*blur,1);c.translate(-24,-24);
    c.fillRect(0,0,48,48);
    return stamp;
  });
  let particles=[], width=0, height=0, prev=0, clock=0, request=0, heroEnd=0, crewEnd=0, scheduleEnd=0, footerStart=0;
  function size(){
    const w=panel.clientWidth, h=panel.clientHeight;
    heroEnd = $('#about').getBoundingClientRect().top+scrollY;
    crewEnd = $('#about').getBoundingClientRect().bottom+scrollY;
    scheduleEnd = $('#schedule').getBoundingClientRect().bottom+scrollY;
    footerStart = $('#contacts').getBoundingClientRect().top+scrollY;
    if(w===width && h===height) return;
    const ratio = Math.min(devicePixelRatio||1,1.65,Math.sqrt(2350000/(w*h)));
    width=w;height=h;
    panel.width=Math.round(w*ratio);panel.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const count=Math.min(440,Math.round(w*h/3700)+36);
    particles = Array.from({length:count},()=>{
      const z = Math.random()**1.8;
      const near = z>.91;
      return {x:rand(0,w),y:rand(-10,h+10),s:(near?rand(13,25):rand(1.7,3.8)+z*5)*(w<700?.82:1),
        z,v:(28+z*98)*rand(.74,1.25),phase:rand(0,6.283),rate:rand(.8,2),
        opacity:near?rand(.24,.48):rand(.42,.93),sprite:sprites[near?3:z>.73?2:z<.22?1:0]};
    });
  }
  function fall(now){
    request=requestAnimationFrame(fall);
    if(now-prev<15) return;
    const dt=Math.min(.05,(now-prev)/1000);
    prev=now; clock+=dt;
    const gust=13 + 19*Math.sin(.53*clock) + 10*Math.sin(1.14*clock);
    const offset=scrollY;
    ctx.clearRect(0,0,width,height);
    for(const f of particles){
      const a=clock*f.rate+f.phase, sway=Math.sin(a);
      f.x+=dt*((gust+11*sway+7*Math.cos(a*.57))*(.53+f.z)+5*Math.sin(f.y*.009+clock));
      f.y+=dt*f.v*(1+.11*Math.cos(a));
      if(f.x>width+16) f.x=-16;
      if(f.x<-16) f.x=width+16;
      if(f.y>height+16){f.y=-16;f.x=rand(-15,width+15)}
      const y=f.y+offset;
      if(y>scheduleEnd && y<footerStart) continue;
      const fade=Math.min(1,Math.max(0,Math.max(scheduleEnd-y,y-footerStart)/95));
      const onSchedule = y>=crewEnd && y<=scheduleEnd;
      const edge = Math.abs(f.x/width-.5)*2;
      const strength = onSchedule ? .12 + .76 * edge**5 : (y<heroEnd ? 1 : .42);
      const d=f.s*(.94+.10*sway);
      ctx.globalAlpha=fade*f.opacity*(.85+.14*Math.sin(a*1.6))*strength;
      ctx.drawImage(f.sprite,f.x-d*.5,f.y-d*.53,d,d*1.06);
    }
  }
  function refresh(){
    cancelAnimationFrame(request);
    button.setAttribute('aria-pressed',String(enabled));
    button.title=enabled?'Выключить снег':'Включить снег';
    const active=enabled&&onscreen&&!document.hidden&&!dialog.open&&!photo.open;
    panel.style.visibility=active?'visible':'hidden';
    if(active) {
      size();
      prev=performance.now();
      request=requestAnimationFrame(fall);
    }
  }
  button.hidden=false;
  button.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem('matrix.winter',enabled?'on':'off')}catch{}
    refresh();
  });
  motion.addEventListener('change',e=>{if(e.matches){enabled=false;refresh()}});
  document.addEventListener('visibilitychange',refresh);
  // No rendering work while the teacher section and FAQ fill the screen.
  const visible = new Set();
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting)visible.add(entry.target);
      else visible.delete(entry.target);
    }
    const next=visible.size>0;
    if(next!==onscreen){onscreen=next;refresh()}
  });
  for(const area of document.querySelectorAll('.hero, #about, #schedule, footer'))observer.observe(area);
  const dialogs = new MutationObserver(refresh);
  for(const node of [dialog,photo]) dialogs.observe(node,{attributeFilter:['open']});
  const layout=new ResizeObserver(size);
  layout.observe(document.body); layout.observe(panel);
  addEventListener('pageshow',refresh);
  refresh();
}
winter();

// Подвеска качается вокруг колечка, сама фотография открывается отдельно.
{
  const charm = document.querySelector('.crew-charm');
  const pair = charm.querySelector('img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let motion;
  function swing(force) {
    if (!reduced.matches && motion?.playState !== 'running') {
      const turns = [0, 15, -12, 8, -5, 3, -1.6, .7, 0];
      motion = pair.animate(turns.map((angle, i) => ({
        transform: 'rotate(' + angle * force + 'deg)',
        easing: i ? 'ease-in-out' : 'ease-out',
        offset: i ? (i - .5) / 7.5 : 0
      })), {duration:1850});
    }
    charm.querySelectorAll('i').forEach((spark, i) => {
      spark.getAnimations().forEach(animation => animation.cancel());
      spark.animate({opacity:[0,1,0], ...(!reduced.matches && {
        transform:['scale(.25)','scale(1.2)','scale(.1)']
      })}, {duration:470,delay:i*165,easing:'ease-in-out'});
    });
  }
  charm.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') swing(.55);
  });
  charm.addEventListener('click', () => swing(1));
}

// Сохраняем на устройстве только отметки, без текста сообщений.
{
  const sheet = $('.notebook');
  const checklist = [...sheet.querySelectorAll('input')];
  const storageKey = 'matrix.bag.v1';
  const reset = $('#unpack');
  function updatePacking(save) {
    const packed = checklist.filter(box => box.checked).map(box => box.value);
    const ready = packed.length === checklist.length;
    sheet.classList.toggle('packed', ready);
    $('#pack-count').textContent = ready ? 'Всё собрано!' : 'Собрано ' + packed.length + ' из ' + checklist.length;
    reset.disabled = !packed.length;
    if (save) {
      try { localStorage.setItem(storageKey,JSON.stringify(packed)); } catch {}
    }
  }
  try {
    const items = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(items)) checklist.forEach(box => box.checked=items.includes(box.value));
  } catch {}
  updatePacking(false);
  sheet.addEventListener('change',()=>updatePacking(true));
  reset.addEventListener('click',()=>{
    for (const box of checklist) box.checked = false;
    updatePacking(true);
    checklist[0].focus({preventScroll:true});
  });
}

{
  const topics = [...document.querySelectorAll('.topic-nav button')];
  function switchTopic(selected) {
    for(const button of topics) {
      button.setAttribute('aria-pressed',String(selected===button));
      document.getElementById(button.getAttribute('aria-controls')).hidden=button!==selected;
    }
  }
  for(const button of topics) button.addEventListener('click',()=>switchTopic(button));
  switchTopic(topics[0]);
}
