'use strict';
const synth=(()=>{
  let ac,master,playing=false,next=0,index=0,timer;
  const chords=[
    [38,45,53,64],[34,41,50,57],[33,45,52,60],[31,43,50,58],
    [38,45,53,60],[34,46,53,57],[36,43,52,55],[33,45,52,58]
  ];
  function voice(midi,t,volume,detune){
    const osc=ac.createOscillator(),env=ac.createGain();
    osc.type='sine';
    osc.frequency.value=440*2**((midi-69)/12);
    osc.detune.value=detune;
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(volume,t+4.8);
    env.gain.setValueAtTime(volume,t+15.5);
    env.gain.linearRampToValueAtTime(0,t+22);
    osc.connect(env).connect(master);
    osc.start(t);osc.stop(t+22.1);
  }
  function schedule(){
    if(!playing)return;
    if(next<ac.currentTime-.2)next=ac.currentTime;
    if(next<ac.currentTime+1.5){
      chords[index++%chords.length].forEach((v,i)=>{
        const t=next+i*.65,volume=[.105,.058,.046,.035][i];
        voice(v,t,volume,0);
        voice(v,t,volume*.45,3.7);
      });
      next+=15;
    }
  }
  function play(on){
    if(on===playing)return;
    if(!ac){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      ac=new Context();
      master=ac.createGain();master.gain.value=0;
      master.connect(ac.destination);
    }
    playing=on;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(on?.8:0,ac.currentTime,on?.1:.065);
    clearInterval(timer);
    if(on){
      ac.resume().catch(()=>{});
      schedule();timer=setInterval(schedule,650);
    }
  }
  // Lets the music fall away for a moment, then slowly return.
  play.hush=seconds=>{
    if(!playing)return;
    master.gain.setTargetAtTime(.06,ac.currentTime,.5);
    master.gain.setTargetAtTime(.8,ac.currentTime+seconds,2.5);
  };
  return play;
})();
