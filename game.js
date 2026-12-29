'use strict';
const canvas=document.getElementById('world');
const music=document.getElementById('music');
const status=document.getElementById('status');
const keys=new Set();
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const controls=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'];
// Seconds from boyhood to old age. Add ?life=20 to the address to playtest faster.
const LIFE=Math.max(1,Number(new URLSearchParams(location.search).get('life'))||180);
const REACH=20;      // how close the old man must get
const YOUTH=4.7;     // a boy's pace, where an old man's is 1
const TURN=6.4;      // seconds the change takes
const PASS=6.8;      // seconds a death takes
const DAWN=Math.min(25,LIFE*.2);
// ready -> young -> turning -> old -> passing -> old -> passing ... Only the first life has a youth.
let bounds,you,him,boy,drag,now=Date.now(),elapsed=0,since=0,dusk=0,state='ready',enabled=true;
let touch=matchMedia('(pointer: coarse)').matches;
const ramp=(lo,hi,v)=>clamp((v-lo)/(hi-lo),0,1);
const being=(x,y,elder)=>({x,y,elder,age:0,phase:0,dir:1,moving:false,dust:0,fall:0});

function reset(){
  const {W,H}=bounds;
  him=being(W*.22,H*.74,true);
  you=being(W*.75,H*.72,false);
  boy=null;
  status.textContent='Move to begin.';
}
function resize(){
  const previous=bounds;
  bounds=art.size(canvas,innerWidth,innerHeight);
  const {W,H,scale,left,right,top,bottom}=bounds;
  if(!previous)reset();
  else for(const p of [you,him,boy]){
    if(!p)continue;
    p.x=clamp(p.x*W/previous.W,left,right);
    p.y=clamp(p.y*H/previous.H,top,bottom);
    p.goal=p.dash=null;
  }
  const size=Math.min(45,18*scale);
  music.style.left=(innerWidth*.95-size/2-25)+'px';
  music.style.top=(innerHeight*.068+scale*7-25)+'px';
  music.firstElementChild.style.width=music.firstElementChild.style.height=size+'px';
}
function start(){
  if(state!=='ready')return;
  state='young';now=Date.now();
  if(enabled)synth(true);
}
function direction(){
  const has=(a,b)=>Number(keys.has(a)||keys.has(b));
  if(drag)return [drag.dx,drag.dy];
  return [has('ArrowRight','KeyD')-has('ArrowLeft','KeyA'),has('ArrowDown','KeyS')-has('ArrowUp','KeyW')];
}
const unit=()=>Math.min(bounds.W,bounds.H*1.55)*.08;
// A boy keeps his pace for a while, loses it slowly, and ends slower than the old man.
function pace(age){
  const t=ramp(.12,1,age);
  return YOUTH+(.7-YOUTH)*t*t*(3-2*t);
}
function walk(p,dx,dy,speed,step){
  const {left,right,top,bottom}=bounds,mag=Math.hypot(dx,dy);
  p.moving=false;
  if(!mag)return;
  const x=clamp(p.x+dx/mag*speed*unit()*step,left,right);
  const y=clamp(p.y+dy/mag*speed*unit()*step,top,bottom);
  p.moving=x!==p.x||y!==p.y;
  if(dx)p.dir=Math.sign(dx);
  if(p.moving)p.phase+=step*(p.elder?3.7:3+10*speed/YOUTH);
  p.x=x;p.y=y;
}
function young(step){
  you.age=ramp(0,LIFE,elapsed);
  walk(you,...direction(),pace(you.age),step);
  const vx=you.x-him.x,vy=you.y-him.y,d=Math.hypot(vx,vy);
  const travel=Math.min(step*unit(),Math.max(0,d-REACH)),spent=travel/unit();
  if(vx)him.dir=Math.sign(vx);
  him.moving=travel>0;
  if(d){him.x+=vx*travel/d;him.y+=vy*travel/d}
  him.phase+=spent*3.7;
  if(d-travel>REACH+1e-5){elapsed+=step;return step}
  elapsed+=spent;
  you.age=ramp(0,LIFE,elapsed);
  dusk=you.age;since=0;state='turning';
  him.moving=you.moving=false;
  if(vx)you.dir=-Math.sign(vx);
  you.from=you.age;
  synth.hush(TURN);
  status.textContent='He caught you.';
  return spent;
}
// Whatever youth was left goes by at once; then the old man is free to go.
function turning(step){
  since+=step;elapsed+=step;
  you.age=you.from+(1-you.from)*ramp(.4,3.5,since);
  him.dust=ramp(3.8,TURN,since);
  if(since<TURN)return;
  arrive();
  status.textContent='You are old now. There is a boy ahead of you.';
}
// The old man left standing is you. A new boy runs in from the far side.
function arrive(){
  you.elder=true;him=null;since=0;state='old';
  const {W,left,right,top,bottom}=bounds,fromLeft=you.x>W/2;
  boy=being(fromLeft?-20:W+20,(top+bottom)/2,false);
  boy.goal={x:fromLeft?left+W*.08:right-W*.08,y:boy.y};
  boy.nerve=60;boy.wait=0;
}
function clearance(a,b,p){
  const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
  return Math.hypot(a.x+x*t-p.x,a.y+y*t-p.y);
}
// Somewhere away from you, by a path that does not pass within your reach.
function escape(){
  const {left,right,top,bottom}=bounds;
  let best,most=-Infinity;
  for(let i=0;i<60;i++){
    const spot={
      x:left+(right-left)*Math.random(),
      y:i%3?top+(bottom-top)*Math.random():i%2?top:bottom
    };
    const far=Math.hypot(spot.x-you.x,spot.y-you.y);
    const score=Math.min(clearance(boy,spot,you),44)*20+Math.min(far,170)+Math.random()*60;
    if(score>most){most=score;best=spot}
  }
  boy.goal=best;boy.nerve=48+Math.random()*26;boy.wait=0;boy.near=false;
}
// However you cut him off, he slips around you.
function slip(){
  const {left,right,top,bottom}=bounds,room=32;
  const x=boy.x-you.x,y=boy.y-you.y;
  if(Math.hypot(x,y)>=24)return;
  const aim=boy.goal?Math.atan2(boy.goal.y-you.y,boy.goal.x-you.x):Math.atan2(y,x);
  const at=Math.atan2(y,x);
  const turn=Math.atan2(Math.sin(aim-at),Math.cos(aim-at));
  // Take the nearest open spot on the circle around you, leaning toward the goal.
  let best,most=Infinity;
  for(let i=-36;i<=36;i++){
    const off=i*Math.PI/36,px=you.x+room*Math.cos(at+off),py=you.y+room*Math.sin(at+off);
    if(px<left||px>right||py<top||py>bottom)continue;
    const cost=Math.abs(off)+(off*turn<0?.2:0);
    if(cost<most){most=cost;best=[px,py]}
  }
  if(best)boy.dash={x:best[0],y:best[1]};
}
function flee(step){
  // He slows as he ages, but never quite enough.
  const brisk=Math.max(1.6,pace(boy.age));
  if(boy.dash){
    const vx=boy.dash.x-boy.x,vy=boy.dash.y-boy.y,d=Math.hypot(vx,vy),run=brisk*1.6*unit()*step;
    boy.moving=true;boy.phase+=step*(3+13*brisk/YOUTH);
    if(Math.abs(vx)>1)boy.dir=Math.sign(vx);
    if(d<=run){boy.x=boy.dash.x;boy.y=boy.dash.y;boy.dash=null;escape()}
    else{boy.x+=vx/d*run;boy.y+=vy/d*run}
    return;
  }
  const gap=Math.hypot(boy.x-you.x,boy.y-you.y);
  if(boy.goal){
    const vx=boy.goal.x-boy.x,vy=boy.goal.y-boy.y,d=Math.hypot(vx,vy);
    const speed=boy.near?1.4:brisk;
    if(boy.near&&gap<76||d<=speed*unit()*step)boy.goal=null;
    else{
      const run=speed*unit()*step;
      boy.x+=vx/d*run;boy.y+=vy/d*run;
      boy.moving=true;boy.phase+=step*(3+10*speed/YOUTH);
      if(Math.abs(vx)>1)boy.dir=Math.sign(vx);
      return;
    }
  }
  boy.moving=false;
  boy.dir=Math.sign(you.x-boy.x)||boy.dir;
  if(gap<boy.nerve)return escape();
  // Stop trying, and he comes back to see why.
  boy.wait=you.moving?0:boy.wait+step;
  if(boy.wait>7&&gap>84){boy.goal={x:you.x,y:you.y};boy.near=true;boy.wait=0;boy.nerve=Math.min(boy.nerve,62)}
}
function aged(step){
  since+=step;elapsed+=step;
  boy.age=ramp(0,LIFE,since);
  if(boy.age===1)return pass();
  walk(you,...direction(),1,step);
  flee(step);
  if(!boy.dash&&boy.x>=bounds.left&&boy.x<=bounds.right)slip();
}
// He has become you, so your time is up. You fall, and he is who you are next.
function pass(){
  him=you;you=boy;you.elder=true;boy=null;since=0;state='passing';
  him.moving=you.moving=false;
  you.goal=you.dash=null;
  you.x=clamp(you.x,bounds.left,bounds.right);
  you.dir=Math.sign(him.x-you.x)||you.dir;
  const land=him.x+him.dir*44;
  if(land<0||land>bounds.W)him.dir*=-1;
  synth.hush(PASS);
  status.textContent='You fall.';
}
function passing(step){
  since+=step;elapsed+=step;
  him.fall=ramp(.9,1.7,since)**2;
  him.dust=ramp(3.4,PASS-.4,since);
  if(since<PASS)return;
  arrive();
  status.textContent='Now you are the old man. There is a new boy ahead of you.';
}
// 0 is the low sun the game opens on, 1 is deep night. After that, every boy's life is one day.
function hour(){
  if(state==='ready')return 0;
  if(state==='young')return you.age;
  if(state==='turning')return dusk+(1-dusk)*ramp(.4,3.4,since);
  if(state==='passing')return 1;
  return since<DAWN?1-since/DAWN:ramp(DAWN,LIFE,since);
}
function advance(){
  const time=Date.now();
  let remaining=Math.max(0,(time-now)/1000);
  now=time;
  if(state==='ready')return;
  while(remaining>1e-9){
    if(state==='young'){
      // Standing still needs only one step, even after hours away.
      const [dx,dy]=direction();
      remaining-=young(dx||dy?Math.min(remaining,1/90):remaining);
      continue;
    }
    // After hours away, whole generations have come and gone. One is much like another.
    const generation=LIFE+PASS;
    if(state==='old'&&remaining>generation){
      const skipped=Math.floor(remaining/generation)*generation;
      elapsed+=skipped;remaining-=skipped;
    }
    const step=Math.min(remaining,1/90);
    if(state==='turning')turning(step);else if(state==='passing')passing(step);else aged(step);
    remaining-=step;
  }
}
function toggle(){
  enabled=!enabled;
  music.setAttribute('aria-pressed',String(enabled));
  music.title='Music '+(enabled?'on':'off')+' (M)';
  synth(enabled);
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyM'&&!e.repeat){toggle();return}
  if(!controls.includes(e.code))return;
  e.preventDefault();
  if(e.repeat)return;
  advance();
  keys.add(e.code);start();
});
window.addEventListener('keyup',e=>{
  if(keys.has(e.code)){advance();keys.delete(e.code)}
});
canvas.addEventListener('pointerdown',e=>{
  if(drag||e.button!==0)return;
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
resize();
function frame(){
  advance();
  art.draw({
    people:[him,you,boy].filter(Boolean),t:elapsed,hour:hour(),on:enabled,
    hint:state==='ready'&&(touch?'DRAG TO MOVE':'WASD / ARROW KEYS TO MOVE')
  });
  requestAnimationFrame(frame);
}
frame();
