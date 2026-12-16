
const fingers=new Map(),sheet=$('aside'),grip=$('#grip');
let glide=0;
function stopGlide(){cancelAnimationFrame(glide);glide=0}
function moveMap(x,y){
 const limitX=Math.max(W*.7,100*S),limitY=Math.max(H*.7,80*S);
 dx=clamp(x,-limitX,limitX);dy=clamp(y,-limitY,limitY);
 draw()
}
function coast({vx,vy,time}){
 if(reduce||performance.now()-time>70||!Number.isFinite(vx))return;
 const start=performance.now(),x=dx,y=dy;
 function step(now){
  const t=Math.min(1,(now-start)/320),d=95*(1-(1-t)**3);
  moveMap(x+d*vx,y+d*vy);
  if(t<1)glide=requestAnimationFrame(step)
 }
 glide=requestAnimationFrame(step)
}
let drag=null,span=0;
function locate(e){const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
function hit([x,y]){
 for(const [v,r] of targets){
  if(v.every(([l,t],i)=>{let [u,w]=v[(i+1)%4];return (u-l)*(y-t)-(w-t)*(x-l)>=0}))return r;
 }
}
function scaleBy(f,x=centerX,y=centerY){
 stopGlide();
 const old=zoom;zoom=clamp(zoom*f,focusRoute?.32:.65,6);
 const change=zoom/old;
 dx=(dx+centerX-x)*change+x-centerX;dy=(dy+centerY-y)*change+y-centerY;
 draw()
}
function distance(){const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 stopGlide();
 const [x,y]=locate(e);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[x,y]);
 drag={x,y,angle,dx,dy,moved:false,rotate:e.button===2||e.shiftKey,time:performance.now()};
 if(fingers.size===2){span=distance();drag.moved=true}
};
canvas.onpointermove=e=>{
 const [x,y]=locate(e);
 if(!drag||!fingers.has(e.pointerId)){
  const r=hit([x,y]);if(hover!==r){hover=r;canvas.style.cursor=r?'pointer':'grab';draw()}return
 }
 const [px,py]=fingers.get(e.pointerId);
 fingers.set(e.pointerId,[x,y]);
 if(fingers.size>1){
  const d=distance(),[u,v]=[...fingers.values()];if(span>1)scaleBy(d/span,(u[0]+v[0])/2,(u[1]+v[1])/2);span=d;return
 }
 const tx=x-drag.x,ty=y-drag.y;
 if(Math.hypot(tx,ty)>4)drag.moved=true;
 if(drag.moved){
  if(drag.rotate){angle=drag.angle+tx*.009;draw()}
  else{
   const now=performance.now(),dt=Math.max(8,now-drag.time);
   drag.vx=clamp((x-px)/dt,-1.8,1.8);drag.vy=clamp((y-py)/dt,-1.8,1.8);drag.time=now;
   moveMap(drag.dx+tx,drag.dy+ty)
  }
 }
};
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId);
 if(drag?.moved&&!fingers.size&&!drag.rotate)coast(drag);
 if(drag&&!drag.moved&&!drag.rotate){
  const r=hit(locate(e));
  if(r)pick(r.p.find(v=>v.type==='dept')||r.p[0]);
  else if(browse)closeBrowse();
  else if(mobile.matches&&document.body.classList.contains('expanded'))changeSheet(-1)
 }
 drag=null
};
canvas.onpointercancel=()=>{fingers.clear();drag=null};
canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0015),...locate(e))};
$('#plus').onclick=()=>scaleBy(1.3);$('#minus').onclick=()=>scaleBy(1/1.3);
$('#reset').onclick=()=>{angle=flat?0:.31;fit()};
$('#left').onclick=()=>{angle-=Math.PI/8;draw()};$('#right').onclick=()=>{angle+=Math.PI/8;draw()};
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
 flat=btn.dataset.mode==='2';angle=flat?0:.31;
 document.querySelectorAll('[data-mode]').forEach(e=>{e.classList.toggle('active',e===btn);e.setAttribute('aria-pressed',e===btn)});fit()
});
canvas.onkeydown=e=>{
 const key=e.key;if(['+','=','-','0','ArrowLeft','ArrowRight'].includes(key))e.preventDefault();
 if(key==='+'||key==='=')scaleBy(1.25);if(key==='-')scaleBy(.8);if(key==='0')fit();
 if(key==='ArrowLeft')$('#left').click();if(key==='ArrowRight')$('#right').click()
};
new ResizeObserver(draw).observe(canvas);
setFloor(1);

try{
 if(localStorage.getItem('viti-intro-2'))$('#intro').remove();
 else localStorage.setItem('viti-intro-2','1');
}catch{}
$('#intro')?.addEventListener('animationend',e=>e.currentTarget.remove());
Object.assign(icons,{
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 cafe:'M3 8h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
 hall:'M3 20h18M5 17V9m5 8V9m4 8V9m5 8V9M2 7l10-5 10 5Z',
 cross:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z'
});
$('#quick').innerHTML=[
 ['cafe','Буфет','cafe'],['hall','Актовый зал','hall'],['1-514','Читальный зал','book'],['1-204','Здравпункт','cross']
].map(([id,title,symbol])=>{
 const p=places.find(p=>p.id===id);
 return '<button class="row" data-key="'+p.key+'"><i>'+icon(symbol)+'</i><span>'+title+'<small>'+p.floor+' этаж'+(id.startsWith('1-')?' · '+id:'')+'</small></span>'+icon('next')+'</button>';
}).join('');
new ResizeObserver(()=>{
 if(!browse&&!document.body.classList.contains('expanded')){
  $('main').style.setProperty('--sheet',sheet.offsetHeight+'px');
 }
}).observe(sheet);
function changeSheet(direction){
 if(browse){closeBrowse();return}
 const body=document.body.classList;
 const previous=sheet.getBoundingClientRect().top;
 if(direction>0){
  if(body.contains('compact'))body.remove('compact');
  else if(!b)body.add('expanded');
 }else if(body.contains('expanded'))body.remove('expanded');
 else body.add('compact');
 const delta=previous-sheet.getBoundingClientRect().top;
 if(!reduce)sheet.animate([{transform:'translateY('+delta+'px)'},{transform:'none'}],{duration:260,easing:'ease-out'});
}
let sheetY=0,swiped=false;
grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);sheetY=e.clientY;swiped=false};
grip.onpointerup=e=>{
 const distance=sheetY-e.clientY;
 if(Math.abs(distance)>14){swiped=true;changeSheet(distance)}
};
grip.onclick=e=>{
 if(swiped&&e.detail)return;
 changeSheet(document.body.classList.contains('expanded')||b&&!document.body.classList.contains('compact')?-1:1)
};
