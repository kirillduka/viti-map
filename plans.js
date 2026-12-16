// Схемы ВИТИ /corpus1, файлы 101, 201, 301, 401, 501.
// Ширина фасада = 100. Глубина комнат увеличена для читаемости.
// Положение дверей и линия прохода внутри каждого коридора приблизительные.
add(316,'Преподаватели строительных производств','office','СП строительство');
const plans=[[],[],[],[],[],[]], stairs=[28,72];
const specials={cloak:'Гардероб',cafe:'Буфет',hall:'Актовый зал',banquet:'Главный банкетный зал',turn:'Токарная мастерская',chief:'Заведующий лабораторией',mechanic:'Механический участок'};
function rect(f,code,a,b,y,z,access=null){
 let id=/^\d/.test(code)?'1-'+code:code;
 if(code.startsWith('wc')){
  const order=Number(code.slice(2));
  id='wc-'+f+'-'+order;
  places.push({id,type:'wc',name:'Туалет · '+f+' этаж',floor:f,order,tags:'туалеты санузел уборная wc'});
 }
 let p=places.filter(v=>v.id===id);
 if(!p.length&&code!=='_'&&code!=='stairs'&&code!=='lobby'){
  p=[{id,name:specials[code]||'Аудитория '+id,type:specials[code]?'office':'room',tags:'',floor:f}];places.push(...p);
 }
 const type=code==='stairs'?'stairs':p.some(v=>v.type==='sport')?'sport':p.some(v=>v.type==='dept')||id==='1-316'?'dept':p[0]?.type||'empty';
 const x=(a+b)/2,cy=(y+z)/2;
 const path=access||[[x,y],[x,0]];
 plans[f].push({a,b,y,bound:z,x,cy,id,type,p,path,door:path[0]});
}
function row(f,back,s){
 let a=0;
 for(const part of s.split(' ')){
  const [code,to]=part.split(':');if(code!=='-')rect(f,code,a,+to,back?-2:2,back?-8.6:8.6);
  a=+to;
 }
}
row(1,true,'109:10 108:12.5 107:22.5 105:25 stairs:30 -:35 _:65 -:70 stairs:75 wc1:77.5 wc2:80 121:82.5 120:100');
row(1,false,'110:10 106а:12.5 106:22.5 104:25 103:33 102:35 101:37.5 cloak:45 -:52.5 cafe:65 _:67.5 116:70 117:72.5 118:85 119:100');
row(2,true,'236:10 235:12.5 234:15 233:17.5 232:22.5 231:25 stairs:35 229:37.5 228:40 227:42.5 226:45 225:47.5 224:52.5 223:55 222:57.5 221:65 stairs:75 _:80 220:82.5 220а:85 219:92.5 218:100');
row(2,false,'201:10 202:12.5 203:22.5 204:25 _:27.5 205:30 _:32.5 206:35 207:37.5 _:40 208:42.5 209:45 -:55 210:57.5 211:60 212:62.5 213:65 214:72.5 215:85 216:90 216а:92.5 217:100');
row(3,true,'320:10 319:12.5 318:22.5 317а:25 stairs:35 317:37.5 316:45 315а:47.5 315:55 314:62.5 314а:65 stairs:75 wc1:77.5 wc2:80 313:87.5 312а:90 312:100');
row(3,false,'301:10 302:12.5 303:22.5 304а:25 304:35 305:45 306б:52.5 306а:55 306:65 307:67.5 307а:72.5 308:80 309:87.5 310:90 311:100');
row(4,true,'426:12.5 425:15 424:25 stairs:35 423:37.5 422:40 421:42.5 420:50 419:57.5 418:65 stairs:75 wc1:80 wc2:85 wc3:90 417:92.5 416:100');
row(4,false,'401:5 402:12.5 403:15 404:25 405:35 406:37.5 407:45 408:47.5 409:55 410:62.5 411:65 412:72.5 413:80 414:85 415:100');
row(5,true,'522:10 521:12.5 520:22.5 _:25 stairs:35 _:37.5 _:40 519:50 518:60 517:65 stairs:75 wc1:77.5 wc2:80 wc3:82.5 516:87.5 -:90');
row(5,false,'501:10 502:12.5 503:17.5 503а:20 504а:25 504:30 505:32.5 505а:35 506:40 507:45 508:50 509:55 510:60 511:65 512а:67.5 512:70 513:75 513а:80 514:85 514а:87.5 -:90');
rect(5,'515',90,100,-8.6,8.6,[[90,0]]);
// Спортивное крыло, актовый зал и проход в лабораторный блок.
const wing=(x,y)=>[[x,y],[31.5,y],[31.5,0]];
rect(1,'124',6,30,-36,-21,wing(30,-29));
rect(1,'_',6,25,-50,-36);
rect(1,'_',25,30,-50,-36);
rect(1,'pe-dept',25,30,-21,-8.6,wing(30,-15));
rect(1,'hall',64,79,-37,-18,[[66,-18],[66,-12],[66,0]]);
rect(1,'banquet',67.4,75,-18,-8.6,[[67.4,-12],[66,-12],[66,0]]);
for(const [i,n] of ['ТЭО2','ТЭО1','ЛСП2','mechanic','ЛСП3','ЛСП4','МПМ2','МПМ3','МПМ5','МПМ6','_'].entries()){
 const a=5.7+5*i,b=i===10?65.7:a+5;
 rect(1,n,a,b,-55,n==='mechanic'?-60:-65,[[(a+b)/2,-55],[(a+b)/2,-53],[31.5,-53],[31.5,0]]);
}
for(const [n,a,b] of [['turn',20.7,23.2],['chief',23.2,25.7]]){
 rect(1,n,a,b,-60,-65,[[23.2,-55],[23.2,-53],[31.5,-53],[31.5,0]]);
}
for(const [n,a,b] of [['_',5.7,20.7],['МПМ1',20.7,24],['_',24,27],['_',36,46],['МПМ4',46,49],['_',49,51],['МПМ9',51,53],['МПМ8',53,60],['МПМ7',60,65.7]]){
 rect(1,n,a,b,-51.5,-48,[[(a+b)/2,-51.5],[(a+b)/2,-53],[31.5,-53],[31.5,0]]);
}
places.forEach((p,i)=>p.key=i);
function room(p){return p&&plans[p.floor].find(r=>r.id===p.id)}
function access(p){return p===entry?[[49,10],[49,0]]:room(p)?.path}
function door(p){return access(p)?.[0]}
function route(a,b){
 if(!a||!b||!access(a)||!access(b)||a.id===b.id)return [];
 const s=access(a),t=access(b);
 if(a.floor===b.floor){
  let i=s.length-1,j=t.length-1;
  while(i>0&&j>0&&s[i].join()===t[j].join()){i--;j--}
  let path=[...s.slice(0,i+1),...t.slice(0,j+1).reverse()];
  if(path[i][0]!==path[i+1][0]&&path[i][1]!==path[i+1][1])path.splice(i+1,0,s[i+1]);
  return [{floor:a.floor,path}];
 }
 const cost=x=>Math.abs(s.at(-1)[0]-x)+Math.abs(t.at(-1)[0]-x);
 const x=cost(28)<=cost(72)?28:72;
 return [{floor:a.floor,path:[...s,[x,0],[x,-4]],stair:x},{floor:b.floor,path:[[x,-4],[x,0],...t.slice().reverse()],stair:x}];
}
function official(p){
 const n={'1-124':'sportzal',cloak:'garderob',cafe:'bufet',hall:'actzal',banquet:'banketzal'}[p.id]||p.id.replace('1-','').replace('а','a').replace('б','b');
 return room(p)&&/^[a-z0-9]+$/.test(n)?'https://viti-mephi.ru/sites/default/files/viti/corp1/'+p.floor+'/'+n+'.png':'https://viti-mephi.ru/corpus1';
}



