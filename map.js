// Ортографическая камера. Геометрия пола и стен задана координатами x, y, z.
const canvas=$('#map'),ctx=canvas.getContext('2d');
let W,H,S,ox,oy,c,s,k,h,zoom=1,dx=0,dy=0,angle=.31,flat=false,hover=null,targets=[],raf;
const clamp=(x,l,u)=>Math.max(l,Math.min(u,x));
const proj=(x,y,z=0)=>[ox+(x*c-y*s)*S,oy+((x*s+y*c)*k-z*h)*S];
const colors={wc:'#bce7ef',room:'#cce4ff',dept:'#daceff',office:'#e3ddf9',sport:'#c0ebdb',stairs:'#d1dbe6',empty:'#e2e9f1'};
let focusRoute=false, centerX=0, centerY=0;
function fit(focus=false){stopGlide();zoom=1;dx=dy=0;hover=null;focusRoute=focus;draw()}
function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}
function poly(points,fill,stroke,width=1,closed=true){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(closed)ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function rectPts(l,t,r,b,z=0){return [proj(l,t,z),proj(r,t,z),proj(r,b,z),proj(l,b,z)]}
function tile(l,t,r,b,fill,z=0,stroke,width){poly(rectPts(l,t,r,b,z),fill,stroke,width)}
function shade(blur,y,color){ctx.shadowColor=color;ctx.shadowOffsetY=y;ctx.shadowBlur=blur}
function cleanShadow(){shade(0,0,'transparent')}
function side(p,q,z,base,fill){
 const v=[proj(...p,base),proj(...q,base),proj(...q,z),proj(...p,z)];
 poly(v,fill,fill,.55);
}
function prism(l,t,r,b,z,top,base=0,front='#c1cddc',end='#96a9c0'){
 if(!flat){
  const Y=c>=0?b:t,X=s>=0?r:l;
  side([l,Y],[r,Y],z,base,front);side([X,t],[X,b],z,base,end);
 }
 tile(l,t,r,b,top,z,'#8194ac55',.65)
}
function dot(x,y,r,col,edge,w=1){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()}
}
function textAt(t,x,y,size,col='#263c5b',weight=600){
 ctx.fillStyle=col;ctx.font=(weight===700?"bold":"600")+' '+size+'px "Segoe UI",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)
}
function tag(t,x,y,blue=false){
 const size=mobile.matches?12:14;
 ctx.font='bold '+size+'px "Segoe UI",Arial,sans-serif';
 const w=ctx.measureText(t).width+24,hh=size+16;
 shade(10,3,'#1c38662b');ctx.beginPath();ctx.roundRect(x-w/2,y-hh/2,w,hh,9);ctx.fillStyle=blue?'#125cf0':'#fff';ctx.fill();cleanShadow();textAt(t,x,y,size,blue?'#fff':'#1d314f',700);
}
const trees=[
 [36,-39,1.6],[38.8,-41,1.3],[36.4,-43.2,1.1],[59,-24,1.85],[56,-22.4,1.25],[61,-21.2,.98],[19,-14,1.6],[16,-13,1.1],[84,-15,1.6],[86.5,-16.7,1.05],
 [60,-43,1.5],[57,-43,1],[39,-15,1.5],[41,-17,1.1],[90,-24,1.6],[87,-25,1.2],[88,-22,1],[11,-16,1.5],[6,13,1.1],[10,13,1.25],[29,13,1.3],[33,13,1.15],[72,13,1.2],[76,13,1.1],[91,13,1.35]
];
function tree(x,y,r){
 const [u,v]=proj(x,y,-1.5),size=S*r;
 if(u<-size||u>W+size||v<-size||v>H+3*size)return;
 const variant=Math.sin(x*31+y*17);
 ctx.save();ctx.translate(u,v);ctx.scale(size,size);
 ctx.beginPath();ctx.ellipse(.2,.02,.82,.37,-.12,0,Math.PI*2);
 ctx.fillStyle='#376d6127';ctx.fill();
 ctx.scale(1,1+variant*.09);
 poly([[-.105,0],[-.055,-1.35],[.06,-1.35],[.1,0]],'#806e59');
 ctx.save();ctx.scale(variant<0?-1:1,1);
 ctx.beginPath();ctx.moveTo(-.04,-.49);
 ctx.bezierCurveTo(-.63,-.41,-1.02,-.77,-.83,-1.29);
 ctx.bezierCurveTo(-.94,-1.57,-.74,-1.94,-.5,-1.98);
 ctx.bezierCurveTo(-.29,-2.56,.48,-2.47,.55,-1.87);
 ctx.bezierCurveTo(.82,-1.83,.94,-1.54,.83,-1.27);
 ctx.bezierCurveTo(1.04,-.86,.68,-.45,-.04,-.49);
 ctx.closePath();ctx.restore();
 const g=ctx.createLinearGradient(-.45,-2.23,.45,-.53);
 g.addColorStop(0,variant>.2?'#b4dfad':'#aadfbd');
 g.addColorStop(.57,variant>.2?'#85c59a':'#78c3a0');
 g.addColorStop(1,'#519b80');ctx.fillStyle=g;ctx.fill();
 if(size>6){
  ctx.strokeStyle='#346e59a3';ctx.lineWidth=.078;
  ctx.beginPath();ctx.moveTo(0,-.47);ctx.lineTo(0,-1.54);
  ctx.moveTo(0,-.81);ctx.lineTo(.36,-1.16);
  ctx.moveTo(0,-1.05);ctx.lineTo(-.31,-1.34);ctx.stroke();
 }
 ctx.restore();
}
function render(){
 W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
 const dpr=Math.max(1.5,Math.min(2.5,devicePixelRatio||1));
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round';
 const small=mobile.matches,ground=floor===1;
 const slabs=[[0,-8.6,100,8.6]];
 if(ground)slabs.push([5.7,-65,65.7,-48],[6,-48,33,-21],[25,-21,33,-8.6],[64,-37,79,-18],[65,-18,75,-8.6],[46,8.6,52,12]);
 const tilt=angle+(small&&!flat&&H>W?(ground?.23:.54):0);
 c=Math.cos(tilt);s=Math.sin(tilt);k=flat?1:small?.79:ground?.695:.78;h=Math.sqrt(1-k*k);
 let extent=slabs.flatMap(([l,t,r,b])=>[[l,t],[l,b],[r,t],[r,b]]);
 const X=extent.map(([x,y])=>c*x-s*y),Y=extent.map(([x,y])=>(s*x+c*y)*k);
 const minX=Math.min(...X),maxX=Math.max(...X),minY=Math.min(...Y),maxY=Math.max(...Y);
 const top=small?Math.min(64,H*.18):62,bot=small?Math.min(67,H*.18):82,margin=small?10:sheet.offsetLeft+sheet.offsetWidth+16,right=small?10:79;
 const spaceX=W-margin-right,spaceY=Math.max(60,H-top-bot);
 const seg=route(a,b).find(i=>i.floor===floor);
 let scale=Math.min(spaceX/(maxX-minX+2),spaceY/(maxY-minY+6));
 let cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 centerX=margin+spaceX/2;centerY=top+spaceY/2;
 if(focusRoute&&seg){
  const pts=seg.path.slice();
  for(const p of [a,b]){
   const r=room(p);
   if(r&&p.floor===floor)pts.push([r.x,r.cy]);
  }
  const xs=pts.map(([x,y])=>x*c-y*s),ys=pts.map(([x,y])=>(x*s+y*c)*k);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),bt=Math.max(...ys);
  const focus=Math.min(small?12:22,(spaceX-118)/(r-l+3),(spaceY-100)/(bt-t+3));
  const phase=reduce?1:1-(1-clamp((performance.now()-routeStart)/480,0,1))**3;
  if(focus>scale){
   scale+=(focus-scale)*phase;
   cx+=((l+r)/2-cx)*phase;
   cy+=((t+bt)/2-cy)*phase;
   centerY+=14*phase;
  }
 }
 S=scale*zoom;
 ox=centerX-cx*S+dx;oy=centerY-cy*S+dy;
 landscape(ground);
 const rooms=plans[floor],walls=[],th=flat?.28:.48;
 targets=[];
 function wall(l,t,r,bt,z=2.1,outer=false){walls.push({l,t,r,bt,z,outer,d:(l+r)*s/2+(t+bt)*c/2})}
 function across(l,r,y,z=2.1,outer=false){wall(l-th/2,y-th/2,r+th/2,y+th/2,z,outer)}
 function down(x,t,bt,z=2.1){wall(x-th/2,t-th/2,x+th/2,bt+th/2,z)}
 for(const box of slabs){shade(clamp(S*2.3,7,30),S*1.45,'#213a6240');tile(...box,'#8496ab',-1.2);cleanShadow()}
 for(const box of slabs)prism(...box,0,'#f9fbfe',-1.4,'#9baec2','#768ba5');
 for(const box of slabs)tile(...box,'#f9fbfe');
 if(ground){
  for(let i=0;i<5;i++)prism(46,11.8-i*.59,52,12.42-i*.59,-1.15+i*.22,'#f4f8ff',-1.4);
  down(30,-48,-36);down(33,-48,-8.6);down(65,-18,-8.6);down(67.4,-18,-13);down(67.4,-11,-8.6);
  across(0,30,-8.6,2.7);across(33,65,-8.6,2.7);across(67.4,100,-8.6,2.7);
  across(0,46,8.6,2.6,true);across(52,100,8.6,2.6,true);
  down(5.7,-65,-48);down(65.7,-65,-48);across(5.7,65.7,-65,2.6);across(5.7,30,-48);across(33,65.7,-48);
  down(6,-48,-21);across(6,30,-21);across(6,30,-36);across(64,79,-37);across(64,65,-18);across(67.4,79,-18);
 }else{across(0,100,-8.6,2.6);across(0,100,8.6,2.6,true)}
 down(0,-8.6,8.6,2.6);down(100,-8.6,8.6,2.6);
 for(const r of rooms){
  const {a:l,b:right,y,bound,x,cy,id,type}=r,t=Math.min(y,bound),bt=Math.max(y,bound);
  const sel=id===b?.id||id===a?.id&&b,fill=sel?'#76b2ff':hover===r?'#9dcaff':colors[type];
  const v=rectPts(l,t,right,bt);if(r.p.length)targets.push([v,r]);
  tile(l,t,right,bt,fill);
  const gradient=ctx.createLinearGradient(...proj(x,t),...proj(x,bt));gradient.addColorStop(0,'#38587c30');gradient.addColorStop(.35,'#3d588500');gradient.addColorStop(1,'#ffffff18');
  tile(l,t,right,bt,gradient);
  if(sel)tile(l+.16,t+.16,right-.16,bt-.16,null,0,'#2875fc',Math.max(1.5,S*.3));
  if(type==='stairs'){
   for(let j=0;j<9;j++){
    const ty=t+.35+j*.65;
    prism(l+.35,ty,x-.12,ty+.63,(9-j)*.18,'#f8fbff',0,'#9daec3');
    prism(x+.12,ty,right-.35,ty+.63,j*.18,'#f8fbff',0,'#a7b7ca');
   }
  }
  if(id==='1-124'){
   const line=(pts,closed=false)=>poly(pts.map(p=>proj(...p)),null,'#fff9e9',Math.max(1,S*.15),closed);
   tile(7,-34.8,29,-22.2,null,0,'#fff9e9',S*.16);line([[18,-34.8],[18,-22.2]]);
   line(Array.from({length:48},(_,i)=>[18+2*Math.cos(i*Math.PI/24),-28.5+2*Math.sin(i*Math.PI/24)]),true);
   for(const x of [7,29]){const step=x===7?1:-1;line([[x,-31],[x+step*4,-31],[x+step*4,-26],[x,-26]])}
  }
  if(id==='hall'){
   tile(65.4,-36,77.6,-32,'#ac99dc');
   for(let j=0;j<7;j++)for(let i=0;i<10;i++)tile(65.7+i*1.18,-30.5+j*1.5,66.4+i*1.18,-29.9+j*1.5,'#b8a7e4');
  }
  const gap=Math.min(1.05,(right-l)*.27);
  if(y===-2||y===2||y===-55||y===-51.5||y===-60){
   down(l,t,bt);down(right,t,bt);
   if(type!=='stairs'){across(l,x-gap,y,1.65);across(x+gap,right,y,1.65)}
  }else if(id==='1-124'){down(right,t,-30);down(right,-28,bt)}
  else if(id==='pe-dept'){down(l,t,bt);down(right,t,r.door[1]-1);down(right,r.door[1]+1,bt)}
  else if(id==='banquet'){down(right,t,bt);down(l,t,-13);down(l,-11,bt)}else if(id==='1-515'){down(l,t,-1.4);down(l,1.4,bt)}
  else{down(l,t,bt);down(right,t,bt)}
 }
 for(const w of walls){const {l,t,r,bt}=w;tile(l-.07,t-.07,r+.35,bt+.4,'#5064821c')}
 walls.sort((i,j)=>i.d-j.d);
 for(const {l,t,r,bt,z,outer} of walls){
  prism(l,t,r,bt,z,'#fff',0,'#c5d1e0','#a5b8cc');
  if(outer&&!flat&&c>0)for(let i=l+.52;i<r-1.5;i+=2.5){
   side([i,bt],[i+1.55,bt],1.93,.45,'#87a5c3');
   side([i+.12,bt],[i+1.43,bt],1.78,.52,'#b2d3ea');
  }
 }
 const used=[]; if(b&&room(b)&&b.floor===floor){const r=room(b),[u,v]=proj(r.x,r.cy,1);used.push([u,v-(small?48:60),68],[u,v-(small?23:28),32])}
 function label(t,x,y,size,ink){
  const w=t.length*size*.59+6;
  if(used.some(([u,v,ww])=>Math.abs(x-u)<(ww+w)*.5&&Math.abs(y-v)<size+4))return;
  used.push([x,y,w]);textAt(t,x,y,size,ink)
 }
 // На общем плане у соседних санузлов один знак, при приближении — отдельные.
 const toilets=rooms.filter(r=>r.type==='wc');
 if(toilets.length){
  const grouped=(toilets[0].b-toilets[0].a)*S*k<31;
  const markers=grouped?[toilets.at(-1)]:toilets;
  for(const r of markers){
   if(b&&[a,b].some(p=>p.floor===floor&&(grouped?p.type==='wc':p.id===r.id)))continue;
   const [x,y]=proj(grouped?(toilets[0].a+r.b)/2:r.x,r.cy,grouped?1.7:.9);
   const size=clamp(S*1.2,10,14),w=size*2.35;
   used.push([x,y,w+3]);
   const half=w/2,dy=size*.83;
   targets.push([[[x-half,y-dy],[x+half,y-dy],[x+half,y+dy],[x-half,y+dy]],grouped?toilets[0]:r]);
   ctx.beginPath();ctx.roundRect(x-w/2,y-size*.83,w,size*1.66,size*.51);
   ctx.fillStyle='#14778c';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.2;ctx.stroke();
   textAt('WC',x,y,size,'white',700);
  }
 }
 for(const r of [...rooms].sort((i,j)=>(j.b-j.a)-(i.b-i.a))){
  let [x,y]=proj(r.x,r.cy,.7);
  if(r.type==='stairs'){
   if(S>4){let m=clamp(S*1.55,9,15);dot(x,y,m,'#617794');poly([[-.6,.4],[-.2,.4],[-.2,0],[.18,0],[.18,-.4],[.6,-.4]].map(([u,v])=>[x+u*m,y+v*m]),null,'white',1.7,false)}
   continue;
  }
  if(r.type==='wc'||!r.p.length||r.id===b?.id||r.id===a.id&&b)continue;
  const name=({'pe-dept':'ФК','1-124':'Спортзал',hall:'Актовый зал',banquet:'Зал',cloak:'Гардероб',cafe:'Буфет',mechanic:'Мех.',chief:'Лаб.',turn:'Маст.'})[r.id]||r.id.replace('1-','');
  const size=clamp(S*(name.length>=4?1.34:1.56),10,16);
  if(Math.abs(r.y-r.bound)*S*k<size+(flat?5:11))continue;
  if((r.b-r.a)*S<name.length*size*.52+3&&zoom<1.9)continue;
  label(name,x,y,size,({dept:'#584294',sport:'#157560',office:'#594582'})[r.type]||'#2c5079')
 }
 if(seg){
  const path=seg.path.map(([x,y])=>proj(x,y,.35)),width=clamp(S*.78,4,10);
  const progress=drawRoute(path,width);
  for(let i=1;progress===1&&i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i],d=Math.hypot(x-u,y-v);
   for(let j=25;j<d-15;j+=36){ctx.save();ctx.translate(x+(u-x)*j/d,y+(v-y)*j/d);ctx.rotate(Math.atan2(v-y,u-x));poly([[-1.5,-2.1],[1,0],[-1.5,2.1]],null,'#fff',1.5,false);ctx.restore()}
  }
  if(seg.stair){
   const [x,y]=proj(seg.stair,-4,1.3);
   const from=floor===a.floor;
   const dest=room(from?a:b);
   const [u,v]=dest?proj(dest.x,dest.cy,1):proj(49,10);
   const offset=Math.abs(x-u)<105&&Math.abs(y-v)<95?(x<u?-76:76):0;
   const tx=clamp(x+offset,margin+52,W-right-52),ty=y-35;
   if(offset)poly([[x,y],[tx,ty]],null,'#42649a',1.5,false);
   tag(from?'На '+b.floor+' этаж':'С '+a.floor+' этажа',tx,ty);
  }
 }
 for(const p of [a,b]){
  if(!p||p.floor!==floor||!door(p)||(!b&&p!==entry))continue;
  const [x,y]=proj(...door(p),.45),isEnd=p===b,smallPin=small?.8:1;
  if(!isEnd){
   dot(x,y,16*smallPin,'#266ef42b');dot(x,y,9*smallPin,'white','#1f6bfa',2);dot(x,y,5.5*smallPin,'#2466f2');
   if(p===entry)tag('Главный вход',x,y+32*smallPin,true);
   else tag(short(p),x,y+28);
  }else{
   const r=room(p),[u,v]=r?proj(r.x,r.cy,1):[x,y];
   dot(x,y,6.5,'#1c64ff','#fff',2.5);
   ctx.save();ctx.translate(u,v);ctx.scale(smallPin,smallPin);shade(8,3,'#1455bf44');ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-5,-7,-17,-17,-17,-27);ctx.arc(0,-27,17,Math.PI,2*Math.PI);ctx.bezierCurveTo(17,-17,5,-7,0,0);ctx.fillStyle='#1764f8';ctx.fill();cleanShadow();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();dot(0,-27,6,'white');ctx.restore();
   const text=short(p);
   const half=Math.min(W/2-5,text.length*4.2+16);
   tag(text,clamp(u,margin+half,W-right-half),v-62*smallPin,true);
  }
 }
}




const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let routeStart=0;
function transitionFloor(delta){
 if(reduce || !canvas.width)return;
 const prev=document.createElement('canvas');
 prev.width=canvas.width;prev.height=canvas.height;
 prev.getContext('2d').drawImage(canvas,0,0);
 prev.style.cssText='position:absolute;inset:0;pointer-events:none';
 canvas.after(prev);
 const y=Math.sign(delta)*75;
 prev.animate([{opacity:1},{transform:'translateY('+y+'px) scale(.93)',opacity:0}],{duration:280,easing:'ease-out'}).onfinish=()=>prev.remove();
 canvas.animate([{transform:'translateY('+(-y)+'px) scale(1.05)',opacity:0},{transform:'none',opacity:1}],{duration:385,easing:'cubic-bezier(.23,.8,.24,1)'});
}
function drawRoute(path,width){
 const progress=reduce?1:clamp((performance.now()-routeStart)/680,0,1);
 const len=path.slice(1).reduce((d,[x,y],i)=>d+Math.hypot(x-path[i][0],y-path[i][1]),0);
 ctx.save();ctx.beginPath();ctx.moveTo(...path[0]);
 for(let i=1;i<path.length-1;i++){
  const [x,y]=path[i],p=path[i-1],q=path[i+1];
  ctx.arcTo(x,y,...q,Math.min(width,Math.hypot(x-p[0],y-p[1])/3,Math.hypot(x-q[0],y-q[1])/3));
 }
 ctx.lineTo(...path.at(-1));
 if(progress<1)ctx.setLineDash([len*progress,len+1]);
 ctx.lineWidth=width+4;ctx.strokeStyle='white';shade(7,2,'#17498e48');ctx.stroke();
 cleanShadow();ctx.lineWidth=width;ctx.strokeStyle='#0066ff';ctx.stroke();ctx.restore();
 if(progress<1)draw();
 return progress;
}
// Декоративное озеленение двора. Оно не участвует в расчёте маршрутов.
function landscape(ground){
 if(!ground||flat)return;
 ctx.save();
 const [u,v]=proj(0,0,-1.5);
 ctx.transform(c*S,s*S*k,-s*S,c*S*k,u,v);
 for(const [x,y,w,d] of [[34,-47,29,37],[7,-20,17,10],[80,-29,12,19],[2,10,42,5],[54,10,42,5]]){
  ctx.beginPath();ctx.roundRect(x,y,w,d,2);ctx.fillStyle='#dfebe9';ctx.fill();
  ctx.lineWidth=.23;ctx.strokeStyle='#fff';ctx.stroke();
 }
 ctx.restore();
 trees.slice().sort((a,b)=>s*(a[0]-b[0])+c*(a[1]-b[1])).forEach(t=>tree(...t));
}
