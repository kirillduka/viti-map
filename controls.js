const fingers=new Map();
let drag=null,span=0;
function locate(e){const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
function hit([x,y]){
 for(const [v,r] of targets){
  if(v.every(([l,t],i)=>{let [u,w]=v[(i+1)%4];return (u-l)*(y-t)-(w-t)*(x-l)>=0}))return r;
 }
}
function scaleBy(f,x=W/2,y=H/2){
 const old=zoom;zoom=clamp(zoom*f,.65,6);
 const change=zoom/old;
 dx=(dx+W/2-x)*change+x-W/2;dy=(dy+H/2-y)*change+y-H/2;
 draw()
}
function distance(){const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 const [x,y]=locate(e);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[x,y]);
 drag={x,y,angle,dx,dy,moved:false,rotate:e.button===2||e.shiftKey};
 if(fingers.size===2){span=distance();drag.moved=true}
};
canvas.onpointermove=e=>{
 const [x,y]=locate(e);
 if(!drag||!fingers.has(e.pointerId)){
  const r=hit([x,y]);if(hover!==r){hover=r;canvas.style.cursor=r?'pointer':'grab';draw()}return
 }
 fingers.set(e.pointerId,[x,y]);
 if(fingers.size>1){
  const d=distance(),[u,v]=[...fingers.values()];if(span>1)scaleBy(d/span,(u[0]+v[0])/2,(u[1]+v[1])/2);span=d;return
 }
 const tx=x-drag.x,ty=y-drag.y;
 if(Math.hypot(tx,ty)>4)drag.moved=true;
 if(drag.moved){
  if(drag.rotate)angle=drag.angle+tx*.009;
  else{dx=clamp(drag.dx+tx,-W*zoom*.8,W*zoom*.8);dy=clamp(drag.dy+ty,-H*zoom*.8,H*zoom*.8)}
  draw()
 }
};
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId);
 if(drag&&!drag.moved&&!drag.rotate){
  const r=hit(locate(e));
  if(r)pick(r.p.find(v=>v.type==='dept')||r.p[0]);else if(browse)closeBrowse()
 }
 drag=null
};
canvas.onpointercancel=()=>{fingers.clear();drag=null};
canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0015),...locate(e))};
$('#plus').onclick=()=>scaleBy(1.3);$('#minus').onclick=()=>scaleBy(1/1.3);
$('#reset').onclick=()=>{angle=flat?0:.36;fit()};
$('#left').onclick=()=>{angle-=Math.PI/8;draw()};$('#right').onclick=()=>{angle+=Math.PI/8;draw()};
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
 flat=btn.dataset.mode==='2';angle=flat?0:.36;
 document.querySelectorAll('[data-mode]').forEach(e=>{e.classList.toggle('active',e===btn);e.setAttribute('aria-pressed',e===btn)});fit()
});
canvas.onkeydown=e=>{
 const key=e.key;if(['+','=','-','0','ArrowLeft','ArrowRight'].includes(key))e.preventDefault();
 if(key==='+'||key==='=')scaleBy(1.25);if(key==='-')scaleBy(.8);if(key==='0')fit();
 if(key==='ArrowLeft')$('#left').click();if(key==='ArrowRight')$('#right').click()
};
new ResizeObserver(draw).observe(canvas);
setFloor(1);
