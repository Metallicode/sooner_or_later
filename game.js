'use strict';
const canvas=document.getElementById('world');
const music=document.getElementById('music');
const replay=document.getElementById('replay');
const status=document.getElementById('status');
const keys=new Set();
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const controls=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'];
let bounds,old,kid,drag,now=Date.now(),elapsed=0,state='ready',enabled=true;
let touch=matchMedia('(pointer: coarse)').matches;

function reset(){
  const {W,H}=bounds;
  old={x:W*.22,y:H*.74,phase:0,dir:1,moving:false};
  kid={x:W*.75,y:H*.72,phase:0,dir:1,moving:false};
  elapsed=0;state='ready';
  keys.clear();drag=null;
  replay.hidden=true;status.textContent='Move to begin.';
  now=Date.now();
}
function resize(){
  const previous=bounds;
  bounds=art.size(canvas,innerWidth,innerHeight);
  const {W,H,scale,left,right,top,bottom}=bounds;
  if(!previous)reset();
  else for(const p of [kid,old]){
    p.x=clamp(p.x*W/previous.W,left,right);
    p.y=clamp(p.y*H/previous.H,top,bottom);
  }
  const size=Math.min(45,18*scale);
  music.style.left=(innerWidth*.95-size/2-25)+'px';
  music.style.top=(innerHeight*.068+scale*7-25)+'px';
  music.firstElementChild.style.width=music.firstElementChild.style.height=size+'px';
  art.speaker(enabled);
}
function start(){
  if(state!=='ready')return;
  state='running';now=Date.now();
  if(enabled)synth(true);
}
function direction(){
  const has=(a,b)=>Number(keys.has(a)||keys.has(b));
  if(drag)return [drag.dx,drag.dy];
  return [has('ArrowRight','KeyD')-has('ArrowLeft','KeyA'),has('ArrowDown','KeyS')-has('ArrowUp','KeyW')];
}
function advance(){
  const time=Date.now();
  let remaining=Math.max(0,(time-now)/1000);
  now=time;
  if(state!=='running')return;
  const {left,right,top,bottom,W,H}=bounds;
  const speed=Math.min(W,H*1.55)*.08;
  const [dx,dy]=direction(),mag=Math.hypot(dx,dy);
  // A stationary player needs only one step, even after hours away.
  while(remaining>0){
    const step=mag?Math.min(remaining,1/90):remaining;
    if(mag){
      const run=speed*4.7*step;
      const x=clamp(kid.x+run*dx/mag,left,right);
      const y=clamp(kid.y+run*dy/mag,top,bottom);
      kid.moving=x!==kid.x||y!==kid.y;
      if(dx)kid.dir=Math.sign(dx);
      if(kid.moving)kid.phase+=step*13;
      kid.x=x;kid.y=y;
    }else kid.moving=false;
    const vx=kid.x-old.x,vy=kid.y-old.y,d=Math.hypot(vx,vy);
    const travel=Math.min(step*speed,Math.max(0,d-15));
    if(vx)old.dir=Math.sign(vx);
    old.moving=travel>0;
    if(d){
      old.x+=vx*travel/d;old.y+=vy*travel/d;
    }
    old.phase+=travel/speed*3.7;
    if(d-travel<=15.00001){
      elapsed+=travel/speed;
      state='caught';old.moving=kid.moving=false;
      replay.hidden=false;
      status.textContent='Old age caught up with you after '+Math.floor(elapsed)+' seconds.';
      return;
    }
    elapsed+=step;remaining-=step;
  }
}
function toggle(){
  enabled=!enabled;
  music.setAttribute('aria-pressed',String(enabled));
  music.title='Music '+(enabled?'on':'off')+' (M)';
  synth(enabled);art.speaker(enabled);
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyM'&&!e.repeat){toggle();return}
  if(!controls.includes(e.code))return;
  e.preventDefault();
  if(e.repeat)return;
  advance();
  if(state==='caught')return;
  keys.add(e.code);start();
});
window.addEventListener('keyup',e=>{
  if(keys.has(e.code)){advance();keys.delete(e.code)}
});
canvas.addEventListener('pointerdown',e=>{
  if(drag||state==='caught'||e.button!==0)return;
  touch=true;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  advance();
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  const moving=Math.hypot(dx,dy)>6;
  drag.dx=moving?dx:0;drag.dy=moving?dy:0;
  if(moving)start();
});
function lift(e){
  if(drag&&drag.id===e.pointerId){advance();drag=null}
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,lift);
function idle(){
  keys.clear();drag=null;advance();
}
window.addEventListener('blur',idle);
document.addEventListener('visibilitychange',idle);
window.addEventListener('pageshow',idle);
window.addEventListener('resize',resize);
music.addEventListener('click',toggle);
replay.addEventListener('click',reset);
resize();
function frame(){
  advance();art.draw(old,kid,elapsed,state,touch);
  requestAnimationFrame(frame);
}
frame();
