const $=s=>document.querySelector(s);
const icons={
 wc:'M2 7l2 10 2.5-7L9 17l2-10m11 2c-2-4-8-2-8 3s6 7 8 3',
 building:'M3 21h18M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M10 7h.5M14 7h.5M10 11h.5M14 11h.5M10 15h.5M14 15h.5M11 21v-2h2v2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 16v-5m0-4v.2',
 search:'M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16.5 16.5 22 22',
 x:'m6 6 12 12M6 18 18 6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 layers:'M12 3 1.5 8 12 13 22.5 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
 focus:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 left:'M3 4v6h6M3 10a9 9 0 1 1 2 8',right:'M21 4v6h-6m6 0a9 9 0 1 0-2 8',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 swap:'M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4',
 route:'M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M7 6h11a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h11M22 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 walk:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M5 12l2-3 5-2 3 5 4 1m-7-6-2 8 5 2 1 5m-6-7-1 3-4 4',
 room:'M3 21h18M6 21V3h12v18m-4-9h.2',dept:'M2 9 12 4l10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v7',
 services:'M3 7h18v14H3zM9 7V3h6v4m-12 6h18m-9-1v3',next:'m9 6 6 6-6 6',
 stairs:'M2 20h5v-5h5v-5h5V5h5',list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
 entry:'M4 5v14h16V5H4m8 5v9',sport:'M4 7v10M2 10v4M7 5v14m10-14v14m3-12v10m2-7v4M7 12h10'
};
function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[n]||icons.building)+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const panel=$('#panel'),search=$('#search'),mobile=matchMedia('(max-width:760px)');
let a=entry,b=null,floor=1,browse='',editing='to',timer;
const short=p=>p.id==='pe-dept'?'Кафедра ФК':p.type==='wc'?'WC · '+p.floor+' этаж':p===entry?p.name:p.id.startsWith('1-')?p.id:p.name.replace('Аудитория ','');
const display=p=>p.type==='wc'?'Туалет':p.type==='room'?'Аудитория '+short(p):p.name;
const groups={dept:'Кафедры',room:'Аудитории',services:'Службы и залы'};
function toast(t){$('#notice').textContent=t;$('#notice').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('#notice').classList.remove('on'),2500)}
function head(t){return '<div class="bar"><h2>'+t+'</h2><button data-act="close" aria-label="Закрыть">'+icon('x')+'</button></div>'}
function item(p){return '<button class="row" data-key="'+p.key+'"><i class="'+p.type+'">'+icon(p.type)+'</i><span>'+display(p)+'<small>'+(p.type!=='room'&&p.id.startsWith('1-')?p.id+' · ':'')+p.floor+' этаж'+(p.type==='wc'?' · '+p.order+'-й от лестницы':'')+(!door(p)?' · нет на плане':'')+'</small></span>'+icon('next')+'</button>'}
function selection(){
 const q=search.value.trim();
 if(browse==='all'&&!q)return [];
 return lookup(q,browse).filter(p=>editing!=='from'||door(p));
}
function panelView(){
 panel.className=browse?'browsing':'';
 $('#clear').innerHTML=browse?icon('x'):'<kbd>/</kbd>';
 search.placeholder=editing==='from'?'Откуда идём?':'Найти аудиторию, кафедру…';
 if(browse){
  const list=selection(),empty=browse==='all'&&!search.value.trim();
  panel.innerHTML=head(groups[browse]||(empty?(editing==='from'?'Откуда идём?':'Куда идём?'):'Результаты'))+(empty?Object.keys(groups).map(k=>'<button class="row" data-group="'+k+'"><i class="'+k+'">'+icon(k)+'</i>'+groups[k]+icon('next')+'</button>').join('')+item(entry):list.map(item).join('')||'<p class="muted">Ничего не найдено. Попробуйте номер без префикса или часть названия.</p>');
 }else if(!b){
  panel.innerHTML='';
 }else{
  const can=route(a,b).length;
  panel.innerHTML=head('Маршрут')+'<div class="fields"><div class="points"><button class="locator" data-act="from" aria-label="Откуда, '+short(a)+'"><b class="origin"></b><span>'+short(a)+'</span></button><button class="locator" data-act="to" aria-label="Куда, '+short(b)+'">'+icon('pin')+'<span>'+short(b)+'</span></button></div><button class="swap" data-act="swap" aria-label="Поменять местами">'+icon('swap')+'</button></div>'+
   (b.type!=='room'&&b!==entry&&(b.id.startsWith('1-')||b.id==='pe-dept')?'<h3 style="margin-top:15px">'+b.name+'</h3>':'')+
   '<div class="meta">'+icon('walk')+(can?(a.floor===b.floor?b.floor+' этаж<em></em>Без лестниц':a.floor+' → '+b.floor+' этаж<em></em>По лестнице'):'Кабинет не отмечен на плане')+'</div>'+
   (can&&a.floor!==b.floor?'<div class="segments"><button data-floor="'+a.floor+'">'+a.floor+' этаж</button>'+icon('next')+'<button data-floor="'+b.floor+'">'+b.floor+' этаж</button></div>':'')+
   (can?'':'<a class="source" href="https://viti-mephi.ru/sveden/struct" target="_blank" rel="noopener">Справочник ВИТИ</a>')+(b.id==='1-316а'?'<div class="room-note"><p>Заведующий принимает в 316а. На плане отмечен только кабинет преподавателей этой кафедры.</p><button data-key="'+places.find(v=>v.id==='1-316').key+'">'+icon('route')+'Маршрут к 1-316</button></div>':'');
 }
 panel.hidden=!b&&!browse;
 $('#home').hidden=!panel.hidden;
 document.body.classList.toggle('busy',!panel.hidden);
 document.body.classList.toggle('searching',!!browse);
 document.body.classList.remove('compact','expanded');
 panel.scrollTop=0;
 panel.querySelectorAll('[data-floor]').forEach(el=>el.classList.toggle('active',Number(el.dataset.floor)===floor));
}
function closeBrowse(){browse='';editing='to';search.value='';search.blur();panelView()}
function pick(p){
 if(!p)return;
 if(editing==='from'&&b){if(p.id===b.id){toast('Выберите другую точку отправления');return}a=p}
 else {if(p.id===a.id){if(b&&b.id!==p.id)a=b;else{toast('Вы уже здесь');return}}b=p}
 closeBrowse();setFloor(p.floor);
}
function setFloor(f,reset=true){
 if(f!==floor)transitionFloor(f-floor);
 $('#level').textContent=f+' этаж';
 routeStart=performance.now();
 floor=f;document.querySelectorAll('button[data-floor]').forEach(e=>{e.classList.toggle('active',+e.dataset.floor===floor);e.setAttribute('aria-pressed',+e.dataset.floor===floor)});
 if(reset)fit(!!b);else draw();
}
function startEdit(which){editing=which;browse='all';search.value='';panelView();search.focus()}
search.onfocus=()=>{if(!browse){browse='all';panelView()}};
search.oninput=()=>{browse='all';panelView()};
$('#clear').onclick=()=>browse?closeBrowse():startEdit('to');
$('#about').onclick=()=>$('#info').showModal();
document.addEventListener('keydown',e=>{
 if($('#info').open)return;
 if(e.key==='/'&&document.activeElement!==search){e.preventDefault();startEdit('to')}
 if(e.key==='Escape')closeBrowse();
 if(document.activeElement===search&&e.key==='Enter')pick(selection()[0]);
 if(document.activeElement===search&&e.key==='ArrowDown'){e.preventDefault();panel.querySelector('.row')?.focus()}
 else if(e.target.closest('.row')&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();e.target.closest('.row')[e.key==='ArrowDown'?'nextElementSibling':'previousElementSibling']?.focus()}
});
for(let f=5;f>0;f--)$('#floors').insertAdjacentHTML('beforeend','<button data-floor="'+f+'" aria-label="'+f+' этаж">'+f+'</button>');
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.floor){if(browse)closeBrowse();return setFloor(+d.floor)}
 if(d.key)return pick(places[+d.key]);
 if(d.group){search.value='';browse=d.group;return panelView()}
 switch(d.act){
  case 'close':if(browse)return closeBrowse();b=null;a=entry;panelView();fit();return;
  case 'from':case 'to':return startEdit(d.act);
  case 'swap':[a,b]=[b,a];setFloor(b.floor);break;
  default:return;
 }
 panelView();
});

panelView();
