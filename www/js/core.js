/* Core: state, helpers, ikon, maskot, AI, persona, layer/back, XP & lencana */
(function(){
const Z=window.Z={};const K="zx2";
const $=Z.$=s=>document.querySelector(s);
const h=Z.h=(t,a={},...k)=>{const e=document.createElement(t);let val;
  for(const x in a){const v=a[x];if(v==null||v===false)continue;
    if(x==="c")e.className=v;else if(x==="value")val=v;else if(x.startsWith("on"))e[x]=v;else if(v===true)e.setAttribute(x,"");else e.setAttribute(x,v)}
  k.flat(9).forEach(c=>{if(c==null||c===false)return;e.append(c instanceof Node?c:document.createTextNode(c))});
  if(val!==undefined)e.value=val;return e};

/* ===== STATE ===== */
const FLAGS={study:1,asst:1,memory:1,remind:1,routine:1,tasks:1,weather:1,search:1,vision:1,clip:1,media:1,flight:1,code:1,remote:1,system:1,files:1,msg:1,apps:1};
const def=()=>({v:5,cfg:{name:"ZEROX AI (ANDROID)",ai:"Zerox",tag:"Asisten pribadi dan teman belajar",logo:"Z",otp:true,otpUrl:"",wake:"Hei Zerox",lang:"id",prompt:"",reg:true,ladder:true,remote:"",speak:true,voice:"",rate:1,pitch:1,quiet:{on:false,from:"22:00",to:"06:00"},flags:Object.assign({},FLAGS),
  limits:"",apps:[],setup:false},
  users:[],ais:[],sel:null,sess:null,th:{mode:"auto",color:"#0ea5e9"},notes:[],exams:[],log:{},badges:{},folders:[],goal:50,
  audio:{vfxOn:true,vfx:70,musOn:true,mus:35,hap:true},
  look:{center:"arc",backdrop:"grid",motion:"full",glow:70,glass:55,scan:true,boot:true,panels:"hud",mods:{sys:1,tasks:1,wx:1,focus:1,mis:1}},
  mem:[],chat:{},remind:[],routines:[],tasks:[],watch:[],agents:null,lock:{on:false,h:"",s:"",min:1},sessMem:null,briefed:""});
let S=def();
Z.S=S;Sfx.cfg=()=>S.audio;
const idb=()=>new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error("no idb"));const r=indexedDB.open("zxmark",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idbGet=async k=>{const d=await idb();return new Promise((res,rej)=>{const q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})};
const idbSet=async(k,v)=>{const d=await idb();return new Promise((res,rej)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})};
const hydrate=o=>{const d=def();Object.assign(S,o);
  S.audio=Object.assign(d.audio,o.audio||{});S.look=Object.assign(d.look,o.look||{});S.look.mods=Object.assign(d.look.mods,(o.look||{}).mods||{});
  S.cfg=Object.assign(d.cfg,o.cfg||{});S.cfg.flags=Object.assign({},FLAGS,(o.cfg||{}).flags||{});S.cfg.quiet=Object.assign(d.cfg.quiet,(o.cfg||{}).quiet||{});
  S.lock=Object.assign(d.lock,o.lock||{});
  if(!o.v||o.v<5){if(!o.cfg||!o.cfg.ai)S.cfg.ai="Zerox";if(S.cfg.name==="ZEROX AI (STUDY VER)")S.cfg.name="ZEROX AI (ANDROID)";S.v=5;if(o.v>=4)S.cfg.setup=true}};
Z.hydrate=hydrate;
Z.load=async()=>{let o=null;
  try{const t=await idbGet(K);if(t)o=JSON.parse(t)}catch(e){}
  if(!o){try{const t=localStorage.getItem(K);if(t){o=JSON.parse(t);Z._mig=true}}catch(e){}}
  if(o)hydrate(o);Z.loaded=true;if(Z._mig){Z.flush();try{localStorage.removeItem(K)}catch(e){}}};
let svT=0,warned=false;
Z.flush=async()=>{clearTimeout(svT);svT=0;const j=JSON.stringify(S);
  try{await idbSet(K,j)}catch(e){try{localStorage.setItem(K,j)}catch(e2){if(!warned){warned=true;Z.toast("Penyimpanan penuh. Hapus beberapa pelajaran lama atau ekspor cadangan.")}}}};
Z.save=()=>{if(!Z.loaded)return;clearTimeout(svT);svT=setTimeout(Z.flush,250)};
window.addEventListener("pagehide",()=>{if(svT)Z.flush()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&svT)Z.flush()});
Z.ai=()=>(S.cfg.ai||"Zerox").trim()||"Zerox";
Z.flag=k=>S.cfg.flags[k]!==0&&S.cfg.flags[k]!==false;
Z.FLAGS=FLAGS;
Z.LANG={id:["Indonesia","id-ID"],en:["English","en-US"],ms:["Melayu","ms-MY"],su:["Sunda","id-ID"],jv:["Jawa","id-ID"],ar:["Arab","ar-SA"],zh:["Mandarin","zh-CN"],ja:["Jepang","ja-JP"],ko:["Korea","ko-KR"],es:["Spanyol","es-ES"],fr:["Prancis","fr-FR"],de:["Jerman","de-DE"],hi:["Hindi","hi-IN"],tr:["Turki","tr-TR"]};
Z.langName=()=>(Z.LANG[S.cfg.lang]||Z.LANG.id)[0];Z.speechLang=()=>(Z.LANG[S.cfg.lang]||Z.LANG.id)[1];
Z.sha=async s=>{try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("zx|"+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return btoa("zx|"+s)}};
Z.me=()=>S.users.find(u=>u.u===S.sess);Z.N=()=>{const u=Z.me();return(u&&u.nick)||S.sess||""};Z.isAdmin=()=>Z.me()&&Z.me().role==="owner";
const dkey=Z.dkey=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
Z.lg=(k=dkey())=>S.log[k]||(S.log[k]={xp:0,min:0,q:0,ok:0});
Z.ago=t=>{if(!t)return"";const m=Math.round((Date.now()-t)/6e4);if(m<1)return"baru saja";if(m<60)return m+" menit lalu";const j=Math.round(m/60);if(j<24)return j+" jam lalu";const d=Math.round(j/24);return d<30?d+" hari lalu":Math.round(d/30)+" bulan lalu"};
Z.uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ===== IKON (garis, bersih) ===== */
const IC={
home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
exam:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
sliders:'<path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10M20 18h0"/><circle cx="15" cy="6" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="17" cy="18" r="2.2"/>',
mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
upload:'<path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
yt:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
paste:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>',
flame:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
check:'<path d="m5 12 5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
cl:'<path d="m15 5-7 7 7 7"/>',cr:'<path d="m9 5 7 7-7 7"/>',cd:'<path d="m5 9 7 7 7-7"/>',
send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
vol:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
cards:'<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/>',
map:'<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>',
chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.3A8 8 0 1 1 21 12z"/>',
phones:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
spark:'<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
folder:'<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 5v4h4M4 13a8 8 0 0 0 14 4l2-2M20 19v-4h-4"/>',
file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
plus:'<path d="M12 5v14M5 12h14"/>',play:'<path d="M7 4v16l13-8z"/>',pause:'<path d="M8 4v16M16 4v16"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a7 7 0 0 1 4 6"/>',
bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
zin:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>',zout:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>',
fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
swap:'<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
text:'<path d="M5 6h14M12 6v13M9 19h6"/>',
eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};
const ic=Z.ic=(n,s)=>{const t=document.createElement("template");t.innerHTML=`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:""} aria-hidden="true">${IC[n]||""}</svg>`;return t.content.firstChild};
Z.IC=IC;

/* ===== MASKOT (Saturnus) ===== */
Z.mas=(size=64,mood="idle")=>{
  const E={idle:'<circle cx="41" cy="47" r="3.6" fill="#0b1536"/><circle cx="59" cy="47" r="3.6" fill="#0b1536"/><circle cx="42.3" cy="45.7" r="1.2" fill="#fff"/><circle cx="60.3" cy="45.7" r="1.2" fill="#fff"/>',
   happy:'<path d="M36.5 48q4.5-6.5 9 0M54.5 48q4.5-6.5 9 0" fill="none" stroke="#0b1536" stroke-width="3" stroke-linecap="round"/>',
   think:'<circle cx="42" cy="46" r="3.6" fill="#0b1536"/><circle cx="60" cy="46" r="3.6" fill="#0b1536"/><circle cx="43.3" cy="44.6" r="1.2" fill="#fff"/><circle cx="61.3" cy="44.6" r="1.2" fill="#fff"/><path d="M35 38q6-3.5 11-.8" fill="none" stroke="#0b1536" stroke-width="2.4" stroke-linecap="round"/>',
   sad:'<circle cx="41" cy="49" r="3.6" fill="#0b1536"/><circle cx="59" cy="49" r="3.6" fill="#0b1536"/><path d="M35 40l10 3.5M65 40l-10 3.5" stroke="#0b1536" stroke-width="2.4" stroke-linecap="round"/>',
   cool:'<rect x="32" y="41" width="17" height="11" rx="5" fill="#0b1536"/><rect x="51" y="41" width="17" height="11" rx="5" fill="#0b1536"/><path d="M49 46h2" stroke="#0b1536" stroke-width="2.6"/>'}[mood]||"";
  const M=mood==="sad"?'<path d="M44 62q6-4.5 12 0" fill="none" stroke="#0b1536" stroke-width="2.6" stroke-linecap="round"/>':mood==="think"?'<path d="M46 61.5h8" stroke="#0b1536" stroke-width="2.6" stroke-linecap="round"/>':'<path d="M43.5 58.5q6.5 7.5 13 0" fill="none" stroke="#0b1536" stroke-width="2.6" stroke-linecap="round"/>';
  const w=h("span",{c:"mas",style:`width:${size}px;height:${size}px`});
  w.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="sg" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#050b24" stop-opacity=".38"/></radialGradient></defs>
  <g transform="rotate(-16 50 54)"><ellipse cx="50" cy="55" rx="46" ry="12.5" fill="none" stroke="#9ec5ff" stroke-width="6.5" opacity=".95"/><ellipse cx="50" cy="55" rx="46" ry="12.5" fill="none" stroke="#fff" stroke-width="1.4" opacity=".5"/></g>
  <circle cx="50" cy="50" r="29" fill="var(--ac)"/><path d="M22.5 41q27.5 9 55 0M21.5 60q28.5 9 57 0" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="5"/><circle cx="50" cy="50" r="29" fill="url(#sg)"/>
  <ellipse cx="36" cy="55" rx="4.4" ry="2.8" fill="#ff8fb1" opacity=".5"/><ellipse cx="64" cy="55" rx="4.4" ry="2.8" fill="#ff8fb1" opacity=".5"/>${E}${M}
  <g transform="rotate(-16 50 54)"><path d="M4 55A46 12.5 0 0 0 96 55" fill="none" stroke="#9ec5ff" stroke-width="6.5" stroke-linecap="round"/><path d="M4 55A46 12.5 0 0 0 96 55" fill="none" stroke="#fff" stroke-width="1.4" opacity=".5"/></g>
  <path d="M86 14l1.6 4 4 1.6-4 1.6L86 25l-1.6-3.8-4-1.6 4-1.6z" fill="#fde68a"/><circle cx="12" cy="22" r="1.8" fill="#fff" opacity=".8"/></svg>`;
  return w;
};
Z.logo=(sz)=>{const L=S.cfg.logo||"Z",d=h("div",{c:"lgo"},L.startsWith("data:")?h("img",{src:L,alt:""}):L==="Z"?"":L);if(L==="Z")d.innerHTML='<svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6.5h12L6 17.5h12"/></svg>';if(sz)d.style.cssText=`width:${sz}px;height:${sz}px;border-radius:${sz*.3}px`;return d};

/* ===== UI utils ===== */
Z.toast=(t,icon)=>{const e=h("div",{c:"tt"},icon?ic(icon):"",t);document.body.append(e);setTimeout(()=>{e.classList.add("out");setTimeout(()=>e.remove(),300)},2400)};
Z.confetti=()=>{const cl=["#1d4ed8","#60a5fa","#fbbf24","#22d3ee","#a78bfa","#34d399"];for(let i=0;i<34;i++){const e=h("i",{c:"cf",style:`left:${Math.random()*100}vw;background:${cl[i%6]};animation-delay:${Math.random()*.6}s;--x:${(Math.random()-.5)*240}px`});document.body.append(e);setTimeout(()=>e.remove(),3200)}};
Z.theme=()=>{const r=document.documentElement;r.style.setProperty("--ac",S.th.color);S.th.mode==="auto"?r.removeAttribute("data-theme"):r.setAttribute("data-theme",S.th.mode);document.title=S.cfg.name;
  const p=Z.me()&&Z.pf().lvl?Z.persona().kid:"";r.dataset.kid=p||"";const L=S.look;r.dataset.bd=L.backdrop;r.dataset.mo=L.motion;r.dataset.pn=L.panels;r.dataset.sc=L.scan?"1":"0";r.style.setProperty("--glow",L.glow/100);r.style.setProperty("--glass",L.glass/100);Sfx.vol()};

/* ===== LAYER / TOMBOL BACK ===== */
const L=[];let lid=0;
Z.layer=fn=>{const id=++lid;L.push({id,fn});return id};
Z.drop=id=>{const i=L.findIndex(x=>x.id===id);if(i<0)return;const[x]=L.splice(i,1);x.fn()};
Z.pop=()=>{const x=L.pop();if(x){Sfx.play("back");x.fn();return true}return false};
Z.layers=()=>L.length;
Z.sheet=(title,body,o={})=>{let id;const ov=h("div",{c:"ov"}),close=()=>Z.drop(id);
  ov.append(h("div",{c:"shx"},h("div",{c:"grab"}),h("div",{c:"hd"},h("h2",{},title),o.nox?"":h("button",{c:"g ic",onclick:()=>{Sfx.play("back");close()},"aria-label":"Tutup"},ic("x"))),typeof body==="function"?body(close):body));
  ov.onclick=e=>{if(e.target===ov&&!o.nox){Sfx.play("back");close()}};document.body.append(ov);id=Z.layer(()=>{ov.classList.add("out");setTimeout(()=>ov.remove(),240);o.onclose&&o.onclose()});Sfx.play("open");return close};
Z.full=(content,o={})=>{let id;const f=h("div",{c:"full"});f.append(...[].concat(content));document.body.append(f);id=Z.layer(()=>{f.classList.add("out");setTimeout(()=>f.remove(),220);o.onclose&&o.onclose()});return{el:f,close:()=>Z.drop(id)}};
Z.confirm=(msg,ok,label="Ya",dng=true)=>Z.sheet("Konfirmasi",c=>h("div",{},h("p",{},msg),h("div",{c:"row"},h("button",{c:dng?"dng grow":"grow",onclick:()=>{c();ok()}},label),h("button",{c:"g grow",onclick:c},"Batal"))));
document.addEventListener("keydown",e=>{if(e.key==="Escape")Z.pop()});

Z.swap=el=>{el.classList.remove("sl");void el.offsetWidth;el.classList.add("sl")};
Z.animBars=r=>{r.querySelectorAll(".bar>i").forEach(i=>{const w=i.style.width;if(!w)return;i.style.width="0";requestAnimationFrame(()=>requestAnimationFrame(()=>i.style.width=w))});
  r.querySelectorAll(".ring").forEach(g=>{const v=g.style.getPropertyValue("--p");g.style.setProperty("--p","0");setTimeout(()=>g.style.setProperty("--p",v),80)})};
/* ===== MISI, XP, STREAK, LENCANA ===== */
Z.MS=[["note","spark","Buat 1 pelajaran baru",10],["lesson","book","Selesaikan 1 bab",15],["quiz","target","Selesaikan 1 kuis",15],["focus","clock","Satu sesi fokus",20]];
Z.lv=()=>Math.floor((S.xp||0)/100)+1;
Z.md=()=>{const t=new Date().toDateString();if(!S.ms||S.ms.d!==t)S.ms={d:t,x:{}};return S.ms};
Z.xp=(n,quiet)=>{if(n<=0)return;const t=new Date().toDateString();
  if(S.day!==t){const y=new Date(Date.now()-864e5).toDateString();S.streak=S.day===y?(S.streak||0)+1:1;S.day=t;S.best=Math.max(S.best||0,S.streak);if([3,7,14,30,50,100].includes(S.streak)){setTimeout(()=>{Sfx.play("combo");Z.toast("Streak "+S.streak+" hari! Pertahankan.","flame")},900)}}
  const a=Z.lv();S.xp=(S.xp||0)+n;Z.lg().xp+=n;Z.save();
  if(Z.lv()>a){Sfx.play("lvl");Z.confetti();Z.toast("Naik ke Level "+Z.lv(),"star")}else if(!quiet){Sfx.play("xp");Z.toast("+"+n+" XP","zap")}
  Z.badge()};
Z.mis=k=>{const g=Z.md();if(g.x[k])return;g.x[k]=1;Z.save();const m=Z.MS.find(x=>x[0]===k);Z.xp(m[3],true);
  setTimeout(()=>Z.toast("Misi selesai: "+m[2],"check"),300);
  if(Z.MS.every(x=>g.x[x[0]]))setTimeout(()=>{Sfx.play("done");Z.confetti();Z.toast("Semua misi hari ini selesai, "+Z.N(),"trophy")},1400)};
const mine=()=>S.notes.filter(n=>n.o===S.sess);
Z.BD=[
 ["n1","spark","Langkah Pertama","Buat pelajaran pertama",()=>mine().length>=1],
 ["n5","folder","Kolektor","Punya 5 pelajaran",()=>mine().length>=5],
 ["q1","target","Penantang","Selesaikan kuis pertama",()=>(S.stat||{}).quiz>=1],
 ["q10","trophy","Jagoan Kuis","Selesaikan 10 kuis",()=>(S.stat||{}).quiz>=10],
 ["pf","star","Nilai Sempurna","Skor 100% di kuis",()=>(S.stat||{}).perfect>=1],
 ["s3","flame","Konsisten","Streak 3 hari",()=>(S.best||0)>=3],
 ["s7","flame","Seminggu Penuh","Streak 7 hari",()=>(S.best||0)>=7],
 ["s30","crown","Rajin Banget","Streak 30 hari",()=>(S.best||0)>=30],
 ["c50","cards","Si Pengingat","Review 50 flashcard",()=>(S.stat||{}).cards>=50],
 ["l5","zap","Level 5","Capai level 5",()=>Z.lv()>=5],
 ["l10","award","Level 10","Capai level 10",()=>Z.lv()>=10],
 ["ex","exam","Siap Ujian","Selesaikan 1 simulasi ujian",()=>(S.exams||[]).length>=1],
 ["fc","clock","Fokus!","3 sesi fokus",()=>(S.stat||{}).focus>=3],
 ["ch","book","Penuntas Bab","Selesaikan 5 bab",()=>(S.stat||{}).lesson>=5],
];
Z.stat=(k,n=1)=>{S.stat=S.stat||{};S.stat[k]=(S.stat[k]||0)+n;Z.save();Z.badge()};
Z.badge=()=>{if(!S.sess)return;const me=Z.me();if(!me)return;S.badges[S.sess]=S.badges[S.sess]||{};const B=S.badges[S.sess];
  Z.BD.forEach(([k,i,t,d,f])=>{if(!B[k]&&f()){B[k]=Date.now();Z.save();setTimeout(()=>{Sfx.play("star");Z.toast("Lencana baru: "+t,"award")},1800)}})};

/* ===== MARKDOWN RINGAN (aman: tanpa innerHTML) ===== */
const inl=t=>{const o=[];const re=/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;let l=0,m;while((m=re.exec(t))){if(m.index>l)o.push(t.slice(l,m.index));const s=m[0];o.push(s[0]==="`"?h("code",{},s.slice(1,-1)):s.startsWith("**")?h("b",{},s.slice(2,-2)):h("i",{},s.slice(1,-1)));l=m.index+s.length}if(l<t.length)o.push(t.slice(l));return o};
Z.mdEl=(src,cls="")=>{const r=h("div",{c:"md "+cls});let ul=null;
  String(src||"").split("\n").forEach(raw=>{const s=raw.trim();if(!s){ul=null;return}
    let m;if((m=s.match(/^[-*•]\s+(.*)/))){if(!ul){ul=h("ul");r.append(ul)}ul.append(h("li",{},inl(m[1])));return}
    if((m=s.match(/^\d+[.)]\s+(.*)/))){if(!ul){ul=h("ul",{style:"list-style:decimal"});r.append(ul)}ul.append(h("li",{},inl(m[1])));return}
    ul=null;if((m=s.match(/^#{1,4}\s+(.*)/))){r.append(h("h4",{},inl(m[1])));return}
    if((m=s.match(/^>\s*(.*)/))){r.append(h("blockquote",{},inl(m[1])));return}
    r.append(h("p",{},inl(s)))});return r};
Z.plain=s=>String(s||"").replace(/\*\*|`|^#+\s*/gm,"").replace(/^[-*•]\s+/gm,"");

/* ===== PROFIL BELAJAR → PERSONA AI ===== */
const PL={"PAUD / TK":"tk","SD kelas 1-3":"sd1","SD kelas 4-6":"sd2","SMP / MTs":"smp","Madrasah":"smp","Homeschooling":"smp","Paket A / B / C":"smp","SMA / MA":"sma","SMK":"sma","Pesantren":"sma","Bimbel / kursus":"sma","SMA kelas 12 (persiapan UTBK)":"utbk","Kuliah D3 / D4":"uni","Kuliah S1":"uni","S2 / S3":"adv","Peneliti / profesional":"adv","Bootcamp / pelatihan kerja":"pro","Kursus bahasa asing":"pro","Belajar mandiri":"self","Guru / dosen":"tch","Orang tua pendamping":"par","Lainnya":"self"};
const PD={
 tk:{n:"anak TK/PAUD (4-6 tahun)",g:"Pakai kalimat sangat pendek (maksimal 8 kata), kata paling sederhana, perumpamaan mainan/hewan/makanan, nada riang seperti mendongeng. Satu ide per paragraf, tanpa istilah teknis. Soal harus sangat mudah.",steps:6,diff:"mudah",kid:"2",tts:.8,hi:"Yuk main sambil belajar!"},
 sd1:{n:"siswa SD kelas 1-3 (7-9 tahun)",g:"Pakai kalimat pendek, kata sehari-hari, analogi dari benda dan hewan yang akrab, nada ceria dan sabar. Satu ide per langkah. Hindari istilah teknis; kalau perlu, jelaskan dengan contoh nyata. Soal sederhana.",steps:8,diff:"mudah",kid:"2",tts:.88,hi:"Yuk belajar sambil seru!"},
 sd2:{n:"siswa SD kelas 4-6 (10-12 tahun)",g:"Pakai bahasa sederhana dan akrab, contoh dari kehidupan sehari-hari, kalimat tidak panjang. Istilah baru langsung dijelaskan. Nada semangat.",steps:9,diff:"mudah",kid:"1",tts:.94,hi:"Siap naik level hari ini?"},
 smp:{n:"siswa SMP/MTs (12-15 tahun)",g:"Bahasa santai tapi rapi, jelaskan konsep dengan analogi dan contoh sehari-hari, lalu rumus/definisinya secara singkat. Hindari paragraf panjang.",steps:10,diff:"sedang",kid:"",tts:1,hi:"Siap belajar hari ini?"},
 sma:{n:"siswa SMA/SMK/MA (15-18 tahun)",g:"Bahasa jelas dan efisien. Berikan konsep inti, alasan di baliknya, contoh soal singkat, dan kaitan antar konsep. Boleh pakai istilah teknis dengan definisi singkat.",steps:11,diff:"sedang",kid:"",tts:1,hi:"Lanjut belajar?"},
 utbk:{n:"siswa kelas 12 yang menyiapkan UTBK",g:"Fokus pada konsep inti, jebakan umum, dan strategi cepat. Soal bergaya UTBK/HOTS: penalaran, analisis, bukan sekadar hafalan. Bahasa padat.",steps:12,diff:"sulit",kid:"",tts:1.05,hi:"Gas persiapan UTBK!"},
 uni:{n:"mahasiswa",g:"Bahasa akademik yang tetap mudah dicerna. Beri kerangka konseptual, definisi presisi, contoh penerapan, dan keterkaitan teori. Soal bernalar dan studi kasus.",steps:12,diff:"sedang",kid:"",tts:1.05,hi:"Mari lanjut belajar."},
 adv:{n:"mahasiswa pascasarjana/peneliti",g:"Bahasa akademik yang padat dan presisi, sebut asumsi, batasan, dan nuansa. Soal analitis dan kritis.",steps:12,diff:"sulit",kid:"",tts:1.1,hi:"Mari lanjut belajar."},
 pro:{n:"pembelajar keterampilan kerja/bahasa",g:"Praktis dan langsung ke penerapan: langkah, contoh nyata, kesalahan umum. Bahasa efisien.",steps:10,diff:"sedang",kid:"",tts:1.05,hi:"Siap asah skill hari ini?"},
 self:{n:"pembelajar mandiri",g:"Bahasa ramah dan jelas. Mulai dari gambaran besar, lalu rincian bertahap dengan contoh.",steps:10,diff:"sedang",kid:"",tts:1,hi:"Siap belajar hari ini?"},
 tch:{n:"guru/dosen",g:"Bahasa profesional. Selain isi materi, sisipkan ide cara mengajarkannya, miskonsepsi umum siswa, dan contoh soal evaluasi.",steps:10,diff:"sedang",kid:"",tts:1.05,hi:"Mari siapkan materi."},
 par:{n:"orang tua yang mendampingi anak",g:"Bahasa hangat dan sederhana. Jelaskan materi lalu beri cara menjelaskannya ke anak dengan analogi sederhana.",steps:9,diff:"mudah",kid:"",tts:1,hi:"Mari belajar bersama anak."},
};
Z.pf=()=>(Z.me()||{}).pf||{};
const ageMin=a=>{const s=(a&&a.l&&a.l[0])||"";if(/Di bawah 10/.test(s))return 8;const m=s.match(/\d+/);return m?+m[0]:null};
Z.persona=()=>{const p=Z.pf(),lv=p.lvl&&p.lvl.l&&p.lvl.l[0];let k=PL[lv]||"self";const am=ageMin(p.age);
  if(am&&am<10&&!["tk","sd1"].includes(k))k="sd1";else if(am&&am<13&&["sma","utbk","uni","adv","self","pro"].includes(k))k="sd2";
  const d=Object.assign({},PD[k]);d.k=k;const L=a=>(a&&a.l)||[];const dist=L(p.dist),why=L(p.why),sit=(p.sit&&p.sit.v)||25;
  d.sit=sit;if(sit<=10)d.steps=Math.max(6,d.steps-3);else if(sit>=45)d.steps+=3;
  const ex=[];
  if(dist.some(x=>/Susah paham/.test(x)))ex.push("Siswa sering sulit paham: tambahkan analogi dan contoh ekstra, pecah jadi langkah kecil.");
  if(dist.some(x=>/membosankan|Malas|menunda|HP|Game|Nonton/.test(x)))ex.push("Siswa mudah bosan/terdistraksi: buat penjelasan singkat, dinamis, dengan pertanyaan pemantik dan 'tantangan kecil'.");
  if(dist.some(x=>/cemas|Overthinking/.test(x)))ex.push("Siswa mudah cemas: nada menenangkan, beri semangat, jangan menakut-nakuti.");
  if(dist.some(x=>/Capek|Ngantuk/.test(x)))ex.push("Siswa mudah lelah: ringkas dan jelas.");
  if(why.some(x=>/UTBK|PTN|Olimpiade/.test(x)))ex.push("Tujuan: kompetisi/seleksi, sertakan soal bernalar tingkat lebih tinggi.");
  if(why.some(x=>/TOEFL|IELTS|asing/.test(x)))ex.push("Sertakan padanan istilah bahasa Inggris bila relevan.");
  if(why.some(x=>/Lulus ujian|nilai|Remedial/.test(x)))ex.push("Tujuan: lulus ujian, tonjolkan poin yang sering keluar di ujian.");
  const st=L(p.style)[0]||"";
  if(/Visual/.test(st))ex.push("Siswa visual: gunakan pola, perbandingan, dan deskripsi gambaran mental.");
  if(/Mendengar/.test(st))ex.push("Siswa auditori: tulis seperti penjelasan lisan yang enak dibacakan.");
  if(/Praktik/.test(st))ex.push("Siswa praktik: perbanyak contoh dan latihan.");
  d.ex=ex;d.kid=d.kid;
  d.text=`Kamu ${Z.ai()}, tutor AI yang ramah. Jawab dalam bahasa ${Z.langName()}. Murid kamu bernama ${Z.N()}, ${d.n}${am?`, usia sekitar ${am}`:""}. ${d.g} ${ex.join(" ")} Jangan memakai emoji. Gunakan teks biasa dengan **tebal** seperlunya.${S.cfg.prompt?" "+S.cfg.prompt:""}`;
  return d};
Z.SYS={toString(){return Z.persona().text+" Jawab hanya berdasarkan MATERI bila materi diberikan. "}};

/* ===== AI ===== */
Z.PROV={gemini:["Google Gemini","gemini-2.5-flash"],openai:["OpenAI / ChatGPT","gpt-4o-mini","https://api.openai.com/v1"],claude:["Anthropic Claude","claude-sonnet-5-5"],deepseek:["DeepSeek","deepseek-chat","https://api.deepseek.com/v1"],groq:["Groq","llama-3.3-70b-versatile","https://api.groq.com/openai/v1"],openrouter:["OpenRouter","openai/gpt-4o-mini","https://openrouter.ai/api/v1"],mistral:["Mistral","mistral-small-latest","https://api.mistral.ai/v1"],perplexity:["Perplexity","sonar","https://api.perplexity.ai"],xai:["xAI Grok","grok-3-mini","https://api.x.ai/v1"],ollama:["Ollama (lokal / jaringan)","llama3.2","http://192.168.1.10:11434/v1"],lmstudio:["LM Studio (lokal / jaringan)","local-model","http://192.168.1.10:1234/v1"],together:["Together AI","meta-llama/Llama-3.3-70B-Instruct-Turbo","https://api.together.xyz/v1"],custom:["Kustom (OpenAI-compatible)",""]};
Z.curAI=()=>S.ais.find(x=>x.id===S.sel)||S.ais[0];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
Z.callOne=async function(a,prompt,o={}){
  if(!a)throw new Error("Belum ada AI. Tambahkan API key dulu.");const parts=o.parts||[];
  if(a.prov==="demo"){const sm=window.claude&&await window.claude.use("sample");if(!sm)throw new Error("Mode demo tidak tersedia di sini.");if(parts.length)throw new Error("Mode demo belum bisa membaca berkas. Tulis topik atau tempel teks.");
    try{return(await sm(prompt,{cache:false})).text}catch(e){throw new Error(e&&e.code==="not_granted"?"Izin AI ditolak. Muat ulang halaman lalu izinkan.":(e&&e.message)||"Gagal memanggil AI demo")}}
  for(let t=0;t<2;t++){
    let r,j;
    try{
      if(a.prov==="gemini"){
        const pp=[{text:prompt}];parts.forEach(p=>pp.push(p.uri?{file_data:{file_uri:p.uri,mime_type:p.mime||"video/mp4"}}:{inline_data:{mime_type:p.mime,data:p.data}}));
        const body={contents:[{parts:pp}],generationConfig:{maxOutputTokens:o.max||8192}};if(o.json&&!o.search)body.generationConfig.responseMimeType="application/json";if(o.search)body.tools=[{google_search:{}}];if(o.sys)body.systemInstruction={parts:[{text:o.sys}]};
        r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${a.model}:generateContent?key=${encodeURIComponent(a.key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
        j=await r.json();if(!r.ok)throw{st:r.status,m:j.error&&j.error.message};
        const c=j.candidates&&j.candidates[0];if(o.cb)o.cb(c&&c.groundingMetadata);if(!c||!c.content)throw{m:"Jawaban kosong (mungkin diblokir filter)"};return c.content.parts.map(x=>x.text||"").join("")}
      if(a.prov==="claude"){
        const cc=parts.filter(p=>!p.uri).map(p=>p.mime==="application/pdf"?{type:"document",source:{type:"base64",media_type:p.mime,data:p.data}}:{type:"image",source:{type:"base64",media_type:p.mime,data:p.data}});
        if(parts.some(p=>p.uri||/^(audio|video)/.test(p.mime||"")))throw{m:"Audio/video/YouTube butuh AI Gemini. Pilih Gemini di Pengaturan atau tempel teksnya."};
        r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":a.key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify(Object.assign({model:a.model,max_tokens:o.max||4096,messages:[{role:"user",content:[...cc,{type:"text",text:prompt}]}]},o.sys?{system:o.sys}:{}))});
        j=await r.json();if(!r.ok)throw{st:r.status,m:j.error&&j.error.message};return j.content.map(c=>c.text||"").join("")}
      if(parts.some(p=>p.uri||!/^image\//.test(p.mime||"")))throw{m:"Provider ini belum bisa membaca PDF/audio/video. Pakai Gemini atau tempel teksnya."};
      const content=parts.length?[{type:"text",text:prompt},...parts.map(p=>({type:"image_url",image_url:{url:`data:${p.mime};base64,${p.data}`}}))]:prompt;
      r=await fetch((a.base||"https://api.openai.com/v1").replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:Object.assign({"Content-Type":"application/json"},a.key&&a.key!=="-"?{Authorization:"Bearer "+a.key}:{}),body:JSON.stringify({model:a.model,messages:(o.sys?[{role:"system",content:o.sys}]:[]).concat([{role:"user",content}])})});
      j=await r.json();if(!r.ok)throw{st:r.status,m:j.error&&(j.error.message||j.error)};return j.choices[0].message.content;
    }catch(e){
      if(t===0&&(e.st===429||e.st===503||e.st===500||e instanceof TypeError)){await sleep(2200);continue}
      const m=e&&e.m?String(e.m).slice(0,160):"";
      throw new Error(e instanceof TypeError?"Tidak ada koneksi internet atau key tidak bisa dipakai.":e.st===401||e.st===403?"API key ditolak. Periksa key di Pengaturan.":e.st===429?"Kuota AI habis atau terlalu cepat. Coba lagi sebentar.":m||"Gagal memanggil AI. Periksa key & koneksi.")}
  }};
Z.callAI=async function(prompt,o={}){
  const cur=Z.curAI();if(!cur)throw new Error("Belum ada AI. Tambahkan API key dulu.");
  const order=[cur].concat(S.cfg.ladder===false||o.ai?[]:S.ais.filter(x=>x!==cur&&x.prov!=="demo"));
  let err;
  for(let i=0;i<order.length;i++){
    try{const r=await Z.callOne(order[i],prompt,o);if(i>0)Z.ladderNote=order[i].name;return r}
    catch(e){err=e;if(/key ditolak|Audio\/video|belum bisa membaca/i.test(e.message)&&i===0&&order.length===1)break}
  }
  throw err};
Z.parseJ=t=>{t=String(t).replace(/```json|```/g,"");const i=t.search(/[\[{]/),j=Math.max(t.lastIndexOf("]"),t.lastIndexOf("}"));if(i<0||j<i)throw new Error("Format jawaban AI tidak terbaca. Coba lagi.");
  const s=t.slice(i,j+1);try{return JSON.parse(s)}catch(e){try{return JSON.parse(s.replace(/,\s*([}\]])/g,"$1"))}catch(e2){throw new Error("Jawaban AI terpotong. Coba lagi.")}}};
Z.askJ=async(p,o={})=>Z.parseJ(await Z.callAI(Z.SYS+p,Object.assign({json:true},o)));
Z.aiForm=done=>{const P=Z.PROV,
  p=h("select",{},Object.entries(P).map(([k,v])=>h("option",{value:k},v[0]))),n=h("input",{placeholder:"Nama (mis. Gemini utama)"}),k=h("input",{type:"password",placeholder:"Tempel API key di sini"}),m=h("input",{placeholder:"Model"}),b=h("input",{placeholder:"Base URL (otomatis terisi, bisa diubah)"}),er=h("div",{c:"er"});
  const HINT={gemini:"Dapatkan key gratis di aistudio.google.com/apikey",openai:"Buat key di platform.openai.com/api-keys",claude:"Buat key di console.anthropic.com",deepseek:"platform.deepseek.com",groq:"console.groq.com/keys",openrouter:"openrouter.ai/keys",mistral:"console.mistral.ai",perplexity:"perplexity.ai/settings/api",xai:"console.x.ai",custom:"Isi base URL yang kompatibel dengan OpenAI"},hi=h("div",{c:"mu"});
  const sync=()=>{hi.textContent=HINT[p.value]||"";m.value=P[p.value][1];b.value=P[p.value][2]||"";b.style.display=["gemini","claude"].includes(p.value)?"none":""};p.onchange=sync;sync();
  return h("div",{},p,hi,n,k,m,b,er,h("div",{c:"row"},h("button",{c:"blk",onclick:()=>{if(k.value.trim().length<8||(p.value==="custom"&&!b.value.trim())||!m.value.trim()){er.textContent="Lengkapi key (min. 8 karakter), model, dan base URL bila Kustom.";return}
    const a={id:"a"+Date.now(),prov:p.value,name:n.value.trim()||P[p.value][0],key:k.value.trim(),model:m.value.trim(),base:b.value.trim()};S.ais.push(a);S.sel=S.sel||a.id;Z.save();done(a)}},"Simpan AI")))};
})();
