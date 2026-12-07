/* Sound engine — semua suara disintesis (WebAudio), tanpa file audio. */
(function(){
const Sfx=window.Sfx={ctx:null,vfx:null,mus:null,on:false,tm:null,bar:0,next:0,cfg:()=>({vfxOn:true,vfx:70,musOn:true,mus:35,hap:true})};
const C=window.AudioContext||window.webkitAudioContext;
const cfg=()=>Sfx.cfg();
Sfx.init=function(){
  if(!C)return;
  if(!Sfx.ctx){const c=Sfx.ctx=new C();Sfx.vfx=c.createGain();Sfx.mus=c.createGain();
    const comp=c.createDynamicsCompressor();Sfx.vfx.connect(comp);Sfx.mus.connect(comp);comp.connect(c.destination);Sfx.vol()}
  if(Sfx.ctx.state==="suspended")Sfx.ctx.resume();
  Sfx.music();
};
Sfx.vol=function(){
  if(!Sfx.ctx)return;const s=cfg(),t=Sfx.ctx.currentTime;
  Sfx.vfx.gain.setTargetAtTime(s.vfxOn?Math.pow(s.vfx/100,1.4):0,t,.02);
  Sfx.mus.gain.setTargetAtTime(s.musOn?Math.pow(s.mus/100,1.5)*.6:0,t,.05);
};
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(f,d,type="sine",v=.3,at=0,to=null,dest){
  const c=Sfx.ctx;if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(dest||Sfx.vfx);o.start(t);o.stop(t+d+.05);
}
function noise(d,v,at,hp,dest){
  const c=Sfx.ctx;if(!c)return;const n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+at;
  s.buffer=b;f.type="highpass";f.frequency.value=hp||2000;g.gain.value=v;s.connect(f);f.connect(g);g.connect(dest||Sfx.vfx);s.start(t);
}
const SND={
  tap:()=>tone(620,.06,"sine",.22),
  nav:()=>{tone(520,.07,"sine",.2);tone(780,.09,"sine",.16,.05)},
  back:()=>tone(460,.12,"triangle",.22,0,300),
  open:()=>{tone(330,.12,"sine",.18,0,620)},
  sel:()=>tone(880,.05,"triangle",.2),
  flip:()=>{noise(.1,.25,0,3500);tone(300,.1,"triangle",.1,0,520)},
  ok:()=>{[523,659,784].forEach((f,i)=>tone(f,.16,"triangle",.28,i*.075))},
  no:()=>{tone(220,.3,"sawtooth",.16,0,110);tone(165,.3,"square",.08,.04,90)},
  xp:()=>{tone(988,.08,"sine",.22);tone(1319,.14,"sine",.22,.07)},
  combo:()=>{[659,784,988,1319].forEach((f,i)=>tone(f,.1,"triangle",.22,i*.05))},
  lvl:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.28,"triangle",.28,i*.1));tone(262,.8,"sine",.2,0)},
  done:()=>{[392,523,659,784].forEach((f,i)=>tone(f,.22,"triangle",.27,i*.12));tone(1047,.6,"triangle",.28,.5);tone(784,.6,"sine",.18,.5)},
  fail:()=>{[392,330,262].forEach((f,i)=>tone(f,.25,"triangle",.22,i*.16))},
  tick:()=>tone(1400,.025,"square",.07),
  alarm:()=>{for(let i=0;i<3;i++){tone(1046,.14,"square",.16,i*.22);tone(1318,.14,"square",.12,i*.22+.1)}},
  pop:()=>tone(500,.1,"sine",.25,0,900),
  send:()=>{tone(700,.07,"sine",.2);tone(1050,.1,"sine",.2,.06)},
  recv:()=>{tone(900,.07,"sine",.16);tone(640,.1,"sine",.16,.06)},
  del:()=>tone(300,.15,"triangle",.2,0,160),
  star:()=>[1047,1319,1568].forEach((f,i)=>tone(f,.15,"sine",.2,i*.06)),
};
Sfx.play=function(n){
  const s=cfg();if(s.hap&&navigator.vibrate&&(n==="no"||n==="lvl"||n==="done"||n==="ok"||n==="tap"||n==="sel")){try{navigator.vibrate(n==="no"?[25,40,25]:n==="lvl"||n==="done"?[30,50,60]:8)}catch(e){}}
  if(!Sfx.ctx||!s.vfxOn||s.vfx<=0)return;try{(SND[n]||SND.tap)()}catch(e){}
};
/* Musik latar lo-fi: pad + bass + pluck + hat, progresi akor sederhana. */
const PROG=[[57,60,64,67],[53,57,60,64],[50,53,57,60],[55,59,62,65]]; // Am7 Fmaj7 Dm7 G7
const BPM=76,BEAT=60/BPM;
Sfx.music=function(){
  if(!Sfx.ctx||Sfx.on)return;const s=cfg();if(!s.musOn)return;
  Sfx.on=true;Sfx.next=Sfx.ctx.currentTime+.1;
  const sched=()=>{
    const c=Sfx.ctx;if(!c||!Sfx.on)return;
    while(Sfx.next<c.currentTime+.6){const t=Sfx.next-c.currentTime,ch=PROG[Sfx.bar%4];
      ch.forEach((m,i)=>tone(hz(m+(i>1?0:12)),BEAT*3.8,"triangle",.045,t,null,Sfx.mus));
      tone(hz(ch[0]-24),BEAT*1.8,"sine",.16,t,null,Sfx.mus);tone(hz(ch[0]-24),BEAT*1.4,"sine",.12,t+BEAT*2,null,Sfx.mus);
      for(let b=0;b<8;b++){if(Math.random()<.68){const m=ch[Math.floor(Math.random()*4)]+12+(Math.random()<.3?12:0);tone(hz(m),BEAT*.9,"sine",.06,t+b*BEAT/2+(Math.random()*.02),null,Sfx.mus)}
        if(b%2===1)noise(.05,.05,t+b*BEAT/2,7000,Sfx.mus)}
      Sfx.next+=BEAT*4;Sfx.bar++}
    Sfx.tm=setTimeout(sched,200)};
  sched();
};
Sfx.stop=function(){Sfx.on=false;clearTimeout(Sfx.tm)};
Sfx.refresh=function(){const s=cfg();Sfx.vol();if(s.musOn&&!Sfx.on)Sfx.music();if(!s.musOn)Sfx.stop()};
document.addEventListener("visibilitychange",()=>{if(!Sfx.ctx)return;if(document.hidden){Sfx.stop();Sfx.ctx.suspend()}else{Sfx.ctx.resume();Sfx.music()}});
})();
