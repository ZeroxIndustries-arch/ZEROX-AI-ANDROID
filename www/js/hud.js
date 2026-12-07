/* HUD: inti animasi, navigasi, beranda, asisten (suara + chat), kunci PIN, setup awal */
(function(){
const{h,S,ic}=Z;
Z.speakOn=()=>{const u=Z.me();return S.cfg.speak!==false&&(!u||u.sp!==false)};
Z.navItems=()=>{const a=[["home","home","Beranda"]];if(Z.flag("asst"))a.push(["ai","bot","Asisten"]);if(Z.flag("study"))a.push(["learn","book","Belajar"]);a.push(["tools","grid","Alat"]);a.push(["prof","user","Profil"]);return a};

/* ===== INTI ANIMASI (Arc Core / Reaktor / Wajah) ===== */
const LBL={idle:"Siaga",listen:"Mendengarkan",think:"Berpikir",speak:"Berbicara",alert:"Pengingat"};
const SC={listen:"#34d399",think:"#a78bfa",speak:"#fbbf24",alert:"#f87171"};
let acc="#0ea5e9",accT=0;
const accent=()=>{const t=performance.now();if(t-accT>800){accT=t;acc=(getComputedStyle(document.documentElement).getPropertyValue("--ac")||"#0ea5e9").trim()||"#0ea5e9"}return acc};
const TAU=Math.PI*2;
function drawArc(g,S_,t,col,lev,sys){const c=S_/2,R=c-8,rot=t*.00018;g.clearRect(0,0,S_,S_);g.lineCap="round";
  const glow=(S.look.glow||0)/100*12;g.shadowColor=col;g.shadowBlur=glow;
  g.strokeStyle=col;g.globalAlpha=.55;g.lineWidth=1.2;for(let i=0;i<72;i++){const a=i/72*TAU+rot,l=i%6===0?9:4;g.beginPath();g.moveTo(c+Math.cos(a)*(R-l),c+Math.sin(a)*(R-l));g.lineTo(c+Math.cos(a)*R,c+Math.sin(a)*R);g.stroke()}
  g.globalAlpha=.8;g.lineWidth=5;for(let i=0;i<12;i++){const a=i/12*TAU-rot*1.6;g.beginPath();g.arc(c,c,R*.86,a,a+TAU/12*.62);g.stroke()}
  const bat=sys&&sys.bat&&sys.bat.batteryLevel!=null?sys.bat.batteryLevel:.8,dk=sys&&sys.disk&&sys.disk.total?1-sys.disk.free/sys.disk.total:.4;
  const track=(r,w,v,cl)=>{g.lineWidth=w;g.globalAlpha=.16;g.strokeStyle=col;g.beginPath();g.arc(c,c,r,-Math.PI*.75,Math.PI*.75);g.stroke();g.globalAlpha=1;g.strokeStyle=cl;g.beginPath();g.arc(c,c,r,-Math.PI*.75,-Math.PI*.75+Math.PI*1.5*Math.max(.02,Math.min(1,v)));g.stroke()};
  track(R*.72,9,bat,bat<.2?"#f87171":col);track(R*.58,7,dk,dk>.9?"#f59e0b":col);
  const sw=t*.0012;const gr=g.createConicGradient?g.createConicGradient(sw,c,c):null;if(gr){gr.addColorStop(0,col+"00");gr.addColorStop(.9,col+"00");gr.addColorStop(1,col+"55");g.globalAlpha=.9;g.fillStyle=gr;g.shadowBlur=0;g.beginPath();g.arc(c,c,R*.5,0,TAU);g.fill();g.shadowBlur=glow}
  g.globalAlpha=.9;g.strokeStyle=col;g.lineWidth=1.5;g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(sw)*R*.5,c+Math.sin(sw)*R*.5);g.stroke();
  g.lineWidth=2.4;g.globalAlpha=1;g.beginPath();const W=R*.8;for(let i=0;i<=64;i++){const x=c-W/2+i/64*W,e=Math.sin(i/64*Math.PI),a=(lev*R*.2+R*.012)*e,y=c+Math.sin(i*.7+t*.012)*a;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  g.shadowBlur=0;g.globalAlpha=.9;g.fillStyle=col;g.font="600 "+Math.round(R*.09)+"px system-ui,sans-serif";g.textAlign="center";g.fillText(Math.round(bat*100)+"%",c,c-R*.17);g.globalAlpha=.55;g.font="500 "+Math.round(R*.065)+"px system-ui,sans-serif";g.fillText("baterai",c,c-R*.1);g.globalAlpha=.9;g.font="500 "+Math.round(R*.065)+"px system-ui,sans-serif";g.fillText(Math.round(dk*100)+"% terpakai",c,c+R*.2);g.globalAlpha=1}
function drawReactor(g,S_,t,col,lev){const c=S_/2,R=c-16;g.clearRect(0,0,S_,S_);g.lineCap="round";const glow=(S.look.glow||0)/100*10;g.shadowColor=col;g.shadowBlur=glow;g.strokeStyle=col;g.lineWidth=1.2;
  const ry=t*.0007,rx=.45,pr=(x,y,z)=>{const cx=Math.cos(ry),sx=Math.sin(ry);let X=x*cx+z*sx,Z_=-x*sx+z*cx;const cy=Math.cos(rx),sy=Math.sin(rx);const Y=y*cy-Z_*sy;Z_=y*sy+Z_*cy;return[c+X*R*.62,c+Y*R*.62,Z_]};
  for(let la=-3;la<=3;la++){const y=la/4,r=Math.sqrt(1-y*y);let p=null;for(let i=0;i<=40;i++){const a=i/40*TAU,q=pr(Math.cos(a)*r,y,Math.sin(a)*r);if(p){g.globalAlpha=.18+.5*(q[2]+1)/2;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}p=q}}
  for(let lo=0;lo<8;lo++){const b=lo/8*Math.PI;let p=null;for(let i=0;i<=40;i++){const a=i/40*TAU,q=pr(Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b));if(p){g.globalAlpha=.18+.5*(q[2]+1)/2;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}p=q}}
  g.lineWidth=2;for(let k=0;k<3;k++){g.globalAlpha=.7;g.save();g.translate(c,c);g.rotate(t*.0004*(k+1)*(k%2?-1:1));g.scale(1,.28+k*.2);g.beginPath();g.arc(0,0,R*(.78+k*.07),0,TAU*.85);g.stroke();g.restore()}
  g.shadowBlur=glow*2;g.globalAlpha=.9;g.fillStyle=col;g.beginPath();g.arc(c,c,R*(.09+lev*.12+.012*Math.sin(t*.004)),0,TAU);g.fill();g.globalAlpha=1;g.shadowBlur=0}
function drawFace(g,S_,t,col,lev,st,mouth){const c=S_/2,R=c-14;g.clearRect(0,0,S_,S_);g.lineCap="round";g.lineJoin="round";g.shadowColor=col;g.shadowBlur=(S.look.glow||0)/100*10;g.strokeStyle=col;
  g.globalAlpha=.9;g.lineWidth=2.4;g.beginPath();g.roundRect?g.roundRect(c-R*.74,c-R*.8,R*1.48,R*1.6,R*.55):g.rect(c-R*.74,c-R*.8,R*1.48,R*1.6);g.stroke();
  g.globalAlpha=.25;g.lineWidth=1;g.beginPath();g.arc(c,c,R*.98,0,TAU);g.stroke();
  const bl=(Math.sin(t*.0011)>.985)?.12:1,gx=Math.sin(t*.0007)*R*.04,gy=st==="think"?-R*.05:Math.cos(t*.0009)*R*.02;g.fillStyle=col;g.globalAlpha=1;
  [-1,1].forEach(s=>{g.beginPath();g.ellipse(c+s*R*.3+gx,c-R*.18+gy,R*.1,R*.1*bl,0,0,TAU);g.fill();g.globalAlpha=.8;g.lineWidth=3;g.beginPath();const up=(st==="think"&&s>0)?R*.07:0;g.moveTo(c+s*R*.18,c-R*.4-up);g.lineTo(c+s*R*.42,c-R*.38-up*1.4);g.stroke();g.globalAlpha=1});
  const open=st==="speak"?Math.min(1,.25+mouth*.6+.25*Math.abs(Math.sin(t*.016))):st==="listen"?lev*.7:0.02;
  g.lineWidth=3;g.beginPath();const mw=R*.36;g.moveTo(c-mw,c+R*.36);g.quadraticCurveTo(c,c+R*(.36+.08+open*.5),c+mw,c+R*.36);g.stroke();if(open>.12){g.globalAlpha=.9;g.beginPath();g.moveTo(c-mw,c+R*.36);g.quadraticCurveTo(c,c+R*(.36-.04-open*.2),c+mw,c+R*.36);g.stroke()}
  g.globalAlpha=1;g.shadowBlur=0}
Z.coreEl=(size=280)=>{const wrap=h("div",{c:"corew"}),cv=document.createElement("canvas"),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=cv.height=Math.round(size*dpr);cv.style.cssText="width:"+size+"px;height:"+size+"px";cv.className="core";wrap.append(cv);
  const g=cv.getContext("2d");g.scale(dpr,dpr);let seen=false,lastD=0,lev=0;
  const loop=t=>{if(!cv.isConnected){if(seen)return;requestAnimationFrame(loop);return}seen=true;
    const mo=S.look.motion,iv=mo==="off"?900:mo==="calm"?42:0;if(t-lastD>=iv){lastD=t;const st=Z.core.state,col=SC[st]||accent();lev+=((Z.core.level||0)-lev)*.35;Z.core.mouth*=.88;
      const kind=S.look.center;if(kind==="reactor")drawReactor(g,size,t,col,Math.max(lev,st==="speak"?Z.core.mouth*.6:0));else if(kind==="face")drawFace(g,size,t,col,lev,st,Z.core.mouth);else drawArc(g,size,t,col,Math.max(lev,st==="speak"?.25+Z.core.mouth*.5:st==="think"?.12:0),Z.lastSys)}
    requestAnimationFrame(loop)};requestAnimationFrame(loop);return wrap};
Z.coreLabel=()=>LBL[Z.core.state]||"Siaga";

/* ===== GILIRAN SUARA / TEKS ===== */
const bus=new Set();Z.on=f=>{bus.add(f);return()=>bus.delete(f)};const emit=(t,p)=>bus.forEach(f=>{try{f(t,p)}catch(e){}});
Z.busy=false;
Z.turn=async(text,o={})=>{if(Z.busy)return null;Z.busy=true;Z.core.state="think";emit("user",{text,thumb:o.thumb});
  try{const r=await Z.ask(text,{parts:o.parts,onStep:t=>emit("step",t)});emit("reply",r);Z.core.state="idle";
    if(Z.speakOn()&&o.speak!==false){await Z.speak(r.text)}return r}
  catch(e){Z.core.state="idle";emit("error",e.message);return null}
  finally{Z.busy=false;if(Z.core.state==="think")Z.core.state="idle"}};
Z.stopListen=()=>{if(Z.listening){try{Z.listening.stop()}catch(e){}}};
Z.voiceTurn=async()=>{if(Z.listening){Z.stopListen();return}
  if(Z.busy)return;let r;try{Z.stopSpeak();Z.core.state="listen";r=await Z.rec();Z.listening=r;emit("listen",1)}catch(e){Z.core.state="idle";Z.toast("Izin mikrofon ditolak","mic");return}
  const out=await r.done;Z.listening=null;emit("listen",0);
  if(!out.heard||out.ms<700){Z.core.state="idle";Z.toast("Tidak ada ucapan yang terdengar");return}
  Z.core.state="think";let text;try{text=await Z.transcribe(out.blob)}catch(e){Z.core.state="idle";Z.toast(e.message);return}
  if(!text){Z.core.state="idle";Z.toast("Ucapan tidak terbaca, coba lagi");return}
  return Z.turn(text)};
/* mode siaga: dengarkan kata panggil (memakai panggilan API per ucapan; hanya saat aplikasi terbuka) */
const nrm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim();
const lev=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
Z.wakeMatch=text=>{const t=nrm(text).split(" "),ph=[nrm(S.cfg.wake||""),nrm(Z.ai())].filter(Boolean);for(const p of ph){const n=p.split(" ").length;for(let i=0;i+n<=t.length;i++){const w=t.slice(i,i+n).join(" ");if(lev(w,p)<=Math.max(1,Math.floor(p.length*.25)))return{rest:t.slice(i+n).join(" ")}}}return null};
Z.standby={on:false,async start(){if(this.on)return;if(!Z.geminiAI()){Z.toast("Mode siaga butuh AI Gemini");return}this.on=true;Z.toast("Mode siaga aktif: ucapkan \""+(S.cfg.wake||Z.ai())+"\"","mic");this.idle=Date.now();emit("standby",1);let awake=0;
  while(this.on){if(Z.busy||Z.speaking){await new Promise(r=>setTimeout(r,500));continue}
    if(Date.now()-this.idle>12e4){this.stop("Mode siaga mati otomatis setelah 2 menit sunyi.");break}
    let r;try{Z.core.state="listen";r=await Z.rec({silence:900,wait:15000,max:10000});Z.listening=r}catch(e){this.stop("Izin mikrofon ditolak");break}
    const out=await r.done;Z.listening=null;if(!this.on)break;Z.core.state="idle";if(!out.heard||out.ms<600)continue;
    let text;try{text=await Z.transcribe(out.blob)}catch(e){this.stop(e.message);break}if(!text)continue;this.idle=Date.now();
    const m=Z.wakeMatch(text);
    if(m){awake=Date.now()+15000;if(m.rest.length>2){await Z.turn(m.rest)}else{Sfx.play("ok");await Z.speak("Ya?")}}
    else if(Date.now()<awake){awake=Date.now()+15000;await Z.turn(text)}}
  Z.core.state="idle"},
  stop(msg){this.on=false;Z.stopListen();Z.core.state="idle";emit("standby",0);if(msg)Z.toast(msg)}};

/* ===== BERANDA ===== */
const gauge=(label,pct,txt,icon)=>{const v=Math.max(0,Math.min(100,Math.round(pct)));return h("div",{c:"gg"},h("div",{c:"ring",style:"--p:"+v+";width:58px;height:58px"},h("span",{style:"width:44px;height:44px;font-size:.78rem"},ic(icon,18))),h("b",{},txt),h("small",{c:"mu"},label))};
Z.homeView=m=>{
  m.classList.add("hm");const hr=new Date().getHours(),g=hr<11?"Selamat pagi":hr<15?"Selamat siang":hr<18?"Selamat sore":"Selamat malam";
  const sz=Math.min(310,Math.max(220,window.innerWidth-56));
  const st=h("div",{c:"cst"},Z.coreLabel());const iv=setInterval(()=>{if(!st.isConnected){clearInterval(iv);return}st.textContent=Z.coreLabel();st.dataset.s=Z.core.state},200);
  const rep=h("div",{c:"hrep hide"});
  const mic=h("button",{c:"micb",onclick:()=>Z.voiceTurn(),"aria-label":"Bicara"},ic("mic",26));
  const off=Z.on((t,p)=>{if(!mic.isConnected){off();return}if(t==="listen")mic.classList.toggle("rec",!!p);
    if(t==="user"){rep.classList.remove("hide");rep.textContent="";rep.append(h("div",{c:"mu"},"Kamu"),h("div",{},p.text))}
    if(t==="reply"){rep.append(h("div",{c:"mu",style:"margin-top:8px"},Z.ai()),Z.mdEl(p.text))}
    if(t==="error"){rep.classList.remove("hide");rep.textContent=p}});
  m.append(h("div",{c:"gt"},h("div",{},h("div",{c:"mu"},new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long"})),h("h1",{},g+", "+Z.N()))));
  if(Z.flag("asst")){
    m.append(h("div",{c:"card heroc"},Z.coreEl(sz),st,h("div",{c:"row",style:"justify-content:center;gap:14px"},mic,h("button",{c:"g ic stb",onclick:()=>{Z.standby.on?Z.standby.stop():Z.standby.start()},"aria-label":"Mode siaga"},ic("wave"))),h("p",{c:"mu cen",style:"margin:6px 0 0"},"Ketuk mikrofon untuk bicara. Ikon gelombang menyalakan mode siaga."),rep));
    const sb=m.querySelector(".stb");const off2=Z.on((t,p)=>{if(!sb.isConnected){off2();return}if(t==="standby")sb.classList.toggle("on",!!p)});sb.classList.toggle("on",Z.standby.on)}
  else m.append(h("div",{c:"card heroc"},Z.coreEl(sz),st));
  if(S.look.mods.sys&&Z.flag("system")){const box=h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0 0 8px"},h("h3",{},"Perangkat"),h("button",{c:"t sm",onclick:()=>draw(true)},ic("refresh",15),"Muat ulang")),h("div",{c:"gg3"}));
    const draw=async f=>{const o=f||!Z.lastSys?await Z.watchSys():Z.lastSys;const row=box.querySelector(".gg3");row.textContent="";const b=o.bat&&o.bat.batteryLevel!=null?o.bat.batteryLevel*100:null;
      row.append(gauge(o.bat&&o.bat.isCharging?"mengisi":"baterai",b==null?0:b,b==null?"-":Math.round(b)+"%","battery"),gauge("penyimpanan",o.disk&&o.disk.total?(1-o.disk.free/o.disk.total)*100:0,o.disk&&o.disk.total?((o.disk.total-o.disk.free)/1073741824).toFixed(0)+" GB":"-","cpu"),gauge(o.net?(o.net.type==="wifi"?"Wi-Fi":o.net.type==="cellular"?"seluler":o.net.on?"online":"offline"):"jaringan",o.net&&o.net.on?100:0,o.net&&o.net.on?"Online":"Offline","wifi"))};
    draw();m.append(box)}
  if(S.look.mods.wx&&Z.flag("weather")){const box=h("div",{c:"card wxc"});const show=async()=>{box.textContent="";box.append(h("div",{c:"mu"},"Memuat cuaca…"));try{const w=await Z.wx(S.wxPlace||"");S.wxOn=true;Z.save();box.textContent="";box.append(h("div",{c:"row sb nw",style:"margin:0"},h("div",{},h("div",{c:"mu"},w.place),h("div",{c:"big2"},w.c+"°C"),h("div",{},w.s)),h("div",{c:"mu",style:"text-align:right"},"Lembap "+w.hum+"%",h("br"),"Angin "+w.wind+" km/j")),w.hrs.length?h("div",{c:"hrs"},...w.hrs.slice(0,6).map(x=>h("div",{},h("small",{c:"mu"},x.t),h("b",{},x.c+"°")))):"")}catch(e){box.textContent="";box.append(h("div",{c:"row sb nw",style:"margin:0"},h("div",{c:"mu"},e.message),h("button",{c:"sm g",onclick:show},"Coba lagi")))}};
    if(S.wxOn)show();else box.append(h("div",{c:"row sb nw",style:"margin:0"},h("div",{},h("b",{},"Cuaca"),h("div",{c:"mu"},"Data nyata dari MET Norway. Perlu izin lokasi.")),h("button",{c:"sm",onclick:show},"Muat")));m.append(box)}
  if(Z.flag("asst")){const bc=h("div",{c:"card"},h("div",{c:"row sb nw",style:"margin:0"},h("div",{},h("b",{},"Briefing hari ini"),h("div",{c:"mu"},"Sapaan, cuaca, pengingat, dan kabar pantauan")),h("button",{c:"sm",onclick:async()=>{const b=bc.querySelector("button");b.disabled=true;try{const t=await Z.briefing();bc.querySelector(".bt")?.remove();bc.append(h("div",{c:"bt sp",style:"margin-top:10px"},t));if(Z.speakOn())Z.speak(t)}catch(e){Z.toast(e.message)}finally{b.disabled=false}}},ic("play",14),"Putar")));m.append(bc)}
  if(S.look.mods.tasks&&Z.flag("tasks")){const run=S.tasks.filter(t=>t.o===S.sess&&t.st==="run");if(run.length)m.append(h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0 0 6px"},h("h3",{},"Tugas berjalan"),h("button",{c:"t sm",onclick:()=>Z.toolOpen&&Z.toolOpen("tasks")},"Lihat")),...run.map(t=>h("div",{c:"ms"},h("span",{c:"spin",style:"width:16px;height:16px;border-width:2px"}),h("div",{c:"grow"},t.goal.slice(0,70)),h("span",{c:"mu"},(t.log[t.log.length-1]||{}).x?String(t.log[t.log.length-1].x).slice(0,24):"")))))}
  if(Z.flag("study")&&S.look.mods.focus!==0)Z.homeStudy(m)};

/* ===== ASISTEN (CHAT + SUARA) ===== */
const bubble=(m,tools)=>{const b=h("div",{c:"mb "+(m.r==="u"?"u":"a")});if(m.r==="u"){if(m.img)b.append(h("div",{c:"mimg"},ic("img",14),"Foto terlampir"));b.append(h("div",{c:"sp"},m.t))}else{b.append(Z.mdEl(m.t));if(tools&&tools.length)b.append(h("div",{c:"mts"},...[...new Set(tools)].map(x=>h("span",{c:"mt"},ic("zap",12),x))));
  b.append(h("button",{c:"t sm cp",onclick:()=>Z.clipWrite(m.t),"aria-label":"Salin"},ic("copy",14)),h("button",{c:"t sm cp",onclick:()=>Z.speak(m.t),"aria-label":"Bacakan"},ic("vol",14)))}return b};
Z.aiView=m=>{m.classList.add("one","cv");
  const log=Z.chatLog(),list=h("div",{c:"msgs"}),sz=64;
  const st=h("div",{c:"mu"},Z.coreLabel());const iv=setInterval(()=>{if(!st.isConnected){clearInterval(iv);return}st.textContent=Z.coreLabel()},250);
  const spk=h("button",{c:"g ic"+(Z.speakOn()?" on":""),onclick:()=>{const u=Z.me();u.sp=!Z.speakOn();Z.save();spk.classList.toggle("on",Z.speakOn());if(!Z.speakOn())Z.stopSpeak();Z.toast(Z.speakOn()?"Balasan dibacakan":"Balasan senyap")},"aria-label":"Suara balasan"},ic("vol"));
  m.append(h("div",{c:"ahd"},h("div",{c:"ahc"},Z.coreEl(sz)),h("div",{c:"grow"},h("h2",{},Z.ai()),st),spk,Z.flag("memory")?h("button",{c:"g ic",onclick:()=>Z.toolOpen("memory"),"aria-label":"Ingatan"},ic("brain")):"",h("button",{c:"g ic",onclick:async()=>{await Z.sessSummarize();Z.chat&&0;S.chat[S.sess]=[];Z.save();list.textContent="";empty();Z.toast("Sesi baru dimulai")},"aria-label":"Sesi baru"},ic("plus"))));
  const empty=()=>{if(Z.chatLog().length)return;const tips=["Cuaca hari ini bagaimana?","Ingatkan aku 30 menit lagi untuk istirahat","Cari berita teknologi terbaru","Ingat: aku suka kopi tanpa gula","Buat pelajaran tentang fotosintesis","Status baterai ponselku?"].filter((_,i)=>true);
    list.append(h("div",{c:"cen mempty"},Z.mas(78,"happy"),h("h3",{},"Halo "+Z.N()+", aku "+Z.ai()),h("p",{c:"mu"},"Tanya apa saja atau suruh aku bertindak: cuaca, pengingat, cari web, buka aplikasi, simpan ingatan."),h("div",{c:"chips",style:"justify-content:center"},...tips.map(t=>h("span",{c:"opt",onclick:()=>send(t)},t)))))};
  log.filter(x=>x.r!=="t").forEach(x=>list.append(bubble(x,x.tools)));empty();m.append(list);
  const ta=h("textarea",{rows:1,placeholder:"Tulis pesan…",enterkeyhint:"send"}),fi=h("input",{type:"file",accept:"image/*",c:"hide"}),fc=h("input",{type:"file",accept:"image/*",capture:"environment",c:"hide"});let att=null;
  const chip=h("div",{c:"attc hide"});
  const mic=h("button",{c:"ic micm",onclick:()=>Z.voiceTurn(),"aria-label":"Bicara"},ic("mic"));
  const sb=h("button",{c:"ic",onclick:()=>send(),"aria-label":"Kirim"},ic("send"));
  const sub=h("div",{c:"stp-line hide"});
  const send=async t=>{t=(t||ta.value).trim();if(!t&&!att)return;if(Z.busy)return;ta.value="";ta.style.height="";const a=att;att=null;chip.classList.add("hide");await Z.turn(t||"Jelaskan gambar ini.",a?{parts:a.parts,thumb:a.thumb}:{})};
  ta.oninput=()=>{ta.style.height="auto";ta.style.height=Math.min(120,ta.scrollHeight)+"px"};ta.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}};
  const pick=async f=>{if(!f)return;try{att=await Z.imgParts(f);chip.textContent="";chip.append(ic("img",14),"Foto siap dikirim",h("button",{c:"t sm",onclick:()=>{att=null;chip.classList.add("hide")}},ic("x",14)));chip.classList.remove("hide")}catch(e){Z.toast(e.message)}};
  fi.onchange=()=>{pick(fi.files[0]);fi.value=""};fc.onchange=()=>{pick(fc.files[0]);fc.value=""};
  const bar=h("div",{c:"comp"},chip,sub,h("div",{c:"cbar"},Z.flag("vision")?h("button",{c:"g ic",onclick:()=>fc.click(),"aria-label":"Kamera"},ic("camera")):"",Z.flag("vision")?h("button",{c:"g ic",onclick:()=>fi.click(),"aria-label":"Galeri"},ic("img")):"",ta,mic,sb),fi,fc);
  document.body.append(bar);const clean=()=>{if(!list.isConnected){bar.remove();off();clearInterval(ci);return true}return false};const ci=setInterval(clean,250);
  const typing=()=>h("div",{c:"mb a typ"},h("span"),h("span"),h("span"));let tp=null;
  const off=Z.on((t,p)=>{if(clean())return;
    if(t==="user"){list.querySelector(".mempty")?.remove();list.append(bubble({r:"u",t:p.text,img:!!p.thumb}));tp=typing();list.append(tp);scrollDown()}
    if(t==="step"){sub.classList.remove("hide");sub.textContent="Memakai alat: "+p}
    if(t==="reply"){tp&&tp.remove();sub.classList.add("hide");list.append(bubble({r:"a",t:p.text},p.steps));scrollDown()}
    if(t==="error"){tp&&tp.remove();sub.classList.add("hide");list.append(h("div",{c:"mb a err"},p,h("button",{c:"t sm",onclick:()=>{const l=Z.chatLog().filter(x=>x.r==="u").pop();l&&send(l.t)}},"Coba lagi")));scrollDown()}
    if(t==="listen")mic.classList.toggle("rec",!!p)});
  const scrollDown=()=>setTimeout(()=>window.scrollTo({top:document.body.scrollHeight,behavior:"smooth"}),30);
  setTimeout(()=>window.scrollTo(0,document.body.scrollHeight),50)};

/* ===== KUNCI PIN ===== */
const u8h=u=>[...u].map(x=>x.toString(16).padStart(2,"0")).join(""),hu8=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
const pbk=async(pin,salt)=>{const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);return u8h(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:hu8(salt),iterations:120000},k,256)))};
Z.pinSet=async pin=>{const salt=u8h(crypto.getRandomValues(new Uint8Array(16)));S.lock.s=salt;S.lock.h=await pbk(pin,salt);S.lock.on=true;Z.save();Z.unlocked=true};
Z.pinCheck=async pin=>!!S.lock.h&&await pbk(pin,S.lock.s)===S.lock.h;
Z.pinOff=()=>{S.lock.on=false;S.lock.h="";S.lock.s="";Z.save()};
Z.needLock=()=>(S.lock.on&&S.lock.h&&!Z.unlocked)||(S.cfg.pinReq&&!S.lock.h&&Z.me()&&Z.me().role!=="owner"&&false)||(S.cfg.pinReq&&!S.lock.h&&!!Z.me());
let hid=0;document.addEventListener("visibilitychange",()=>{if(document.hidden){hid=Date.now()}else if(S.lock.on&&S.lock.h&&hid&&Date.now()-hid>=(S.lock.min||0)*6e4&&Z.me()){Z.unlocked=false;Z.render()}});
Z.pinPad=(title,sub,onDone,opt={})=>{let v="";const dots=h("div",{c:"pdots"}),er=h("div",{c:"er cen"});const dr=()=>{dots.textContent="";for(let i=0;i<6;i++)dots.append(h("i",{c:i<v.length?"on":""}))};dr();
  const key=k=>{if(k==="<"){v=v.slice(0,-1)}else if(k==="ok"){if(v.length<4){er.textContent="Minimal 4 digit";return}const x=v;v="";dr();onDone(x,e=>er.textContent=e);return}else if(v.length<6){v+=k;Sfx.play("tap")}dr();er.textContent=""};
  return h("div",{c:"pin"},h("h2",{},title),h("p",{c:"mu"},sub),dots,er,h("div",{c:"pad"},...["1","2","3","4","5","6","7","8","9","<","0","ok"].map(k=>h("button",{c:"g",onclick:()=>key(k),"aria-label":k==="<"?"Hapus":k==="ok"?"OK":k},k==="<"?ic("cl"):k==="ok"?ic("check"):k))),opt.extra||"")};
let tries=0,until=0;
Z.lockUI=A=>{A.textContent="";const create=!S.lock.h;const wrap=h("div",{c:"lockw"});A.append(wrap);
  const forgot=h("button",{c:"t",onclick:()=>{const pw=h("input",{type:"password",placeholder:"Password akun"}),er=h("div",{c:"er"});Z.sheet("Lupa PIN",c=>h("div",{},h("p",{c:"mu"},"Masukkan password akunmu untuk menghapus PIN."),pw,er,h("div",{c:"row"},h("button",{c:"grow",onclick:async()=>{if(await Z.sha(pw.value)!==Z.me().h){er.textContent="Password salah";return}Z.pinOff();Z.unlocked=true;c();Z.render()}},"Hapus PIN"))))}},"Lupa PIN?");
  if(create){let first=null;const draw=()=>{wrap.textContent="";wrap.append(Z.logo(48),Z.pinPad(first?"Ulangi PIN":"Buat PIN",first?"Masukkan PIN yang sama sekali lagi.":"Kebijakan aplikasi mewajibkan PIN 4 sampai 6 digit.",async(p,err)=>{if(!first){first=p;draw();return}if(p!==first){first=null;draw();Z.toast("PIN tidak sama");return}await Z.pinSet(p);Z.render()}))};draw();return}
  wrap.append(Z.logo(48),Z.pinPad("Masukkan PIN","Aplikasi terkunci.",async(p,err)=>{if(Date.now()<until){err("Tunggu "+Math.ceil((until-Date.now())/1000)+" detik");return}if(await Z.pinCheck(p)){tries=0;Z.unlocked=true;Z.render()}else{tries++;Sfx.play("no");if(tries>=3)until=Date.now()+Math.min(300,Math.pow(2,tries-2)*5)*1000;err(tries>=3?"PIN salah. Tunggu sebelum mencoba lagi.":"PIN salah.")}},{extra:forgot}))};

/* ===== SETUP AWAL (menggantikan akun admin bawaan) ===== */
Z.setupUI=A=>{const wrap=h("div",{style:"max-width:440px;margin:5vh auto 0;padding:0 14px"});A.append(wrap);
  const f=(ph,t="text",v="")=>h("input",{type:t,placeholder:ph,value:v,autocapitalize:"none"});
  const sn=f("Nama sistem","text","ZEROX AI (ANDROID)"),an=f("Nama asisten AI","text","Zerox"),nk=f("Nama panggilanmu (admin)"),un=f("Username admin"),pw=f("Password admin (min. 8 karakter)","password"),er=h("div",{c:"er"}),fl=h("input",{type:"file",accept:"application/json",c:"hide"});
  fl.onchange=async()=>{try{const o=JSON.parse(await fl.files[0].text());Z.restore(o);Z.toast("Cadangan dipulihkan");Z.render()}catch(e){er.textContent="Berkas cadangan tidak valid."}};
  wrap.append(h("div",{c:"card",style:"padding:20px"},h("div",{c:"cen"},Z.mas(88,"happy"),h("h1",{style:"margin:6px 0 2px;font-size:1.4rem"},"Siapkan aplikasi"),h("p",{c:"mu"},"Kamu akan menjadi admin. Nama sistem dan nama AI bisa diubah lagi kapan saja di Panel Admin.")),sn,an,nk,un,pw,er,
    h("button",{c:"blk lg",style:"margin-top:8px",onclick:async()=>{er.textContent="";if(sn.value.trim().length<2||an.value.trim().length<2){er.textContent="Isi nama sistem dan nama AI.";return}if(nk.value.trim().length<2){er.textContent="Isi nama panggilan.";return}if(!/^[a-z0-9._@-]{3,}$/i.test(un.value.trim())){er.textContent="Username minimal 3 karakter (huruf, angka, titik, strip).";return}if(pw.value.length<8){er.textContent="Password minimal 8 karakter.";return}
      S.cfg.name=sn.value.trim().slice(0,40);S.cfg.ai=an.value.trim().slice(0,20);S.cfg.wake="Hei "+S.cfg.ai;const u=un.value.trim().toLowerCase();S.users.push({u,h:await Z.sha(pw.value),role:"owner",nick:nk.value.trim().slice(0,20),done:true});S.sess=u;S.cfg.setup=true;Z.save();Z.render()}},"Mulai"),
    h("div",{c:"row",style:"justify-content:center"},h("button",{c:"t",onclick:()=>fl.click()},ic("upload",16),"Pulihkan dari cadangan"),fl)))};
})();
