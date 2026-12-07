/* Shell: login, onboarding, beranda, pelajaran, profil, pengaturan, admin */
(function(){
const{h,S,ic,$}=Z;
let view="home",curNote=null,tab="note";
Z.V={get view(){return view},set view(v){view=v},get note(){return curNote},set note(n){curNote=n},get tab(){return tab},set tab(t){tab=t}};
Z.openNote=(n,t="note")=>{Z.fix(n);n.t1=Date.now();Z.save();curNote=n;tab=t;Z.render();window.scrollTo(0,0)};

/* ===== RENDER ROOT ===== */
Z.render=function(){
  Z.theme();const A=$("#app");Z._sy=window.scrollY;
  const plain=()=>{Z._sh=null;Z._key=null;A.textContent=""};
  if(!S.cfg.setup&&!S.users.length){plain();Z.setupUI(A);return}
  if(!S.ais.length&&Z.me()&&Z.me().role!=="owner"){plain();A.append(h("div",{c:"card",style:"max-width:460px;width:calc(100% - 28px);margin:8vh auto 0"},h("div",{c:"cen"},Z.mas(84,"sad"),h("h2",{style:"margin-top:8px"},"AI belum disiapkan"),h("p",{c:"mu"},"Minta admin menambahkan API key AI lebih dulu."),h("button",{c:"g",onclick:()=>{S.sess=null;Z.save();Z.render()}},"Keluar"))));return}
  if(!S.ais.length){plain();A.append(h("div",{c:"card",style:"max-width:460px;width:calc(100% - 28px);margin:8vh auto 0;animation:up .6s var(--ease) both"},h("div",{c:"cen"},Z.mas(84,"idle"),h("h2",{style:"margin-top:8px"},"Masukkan API Key AI"),h("p",{c:"mu"},"Wajib diisi sebelum masuk. Pilih Gemini, ChatGPT, Claude, atau AI lain. Key disimpan hanya di perangkat ini.")),Z.aiForm(()=>Z.render())));return}
  if(!Z.me()){plain();auth(A);return}
  if(Z.me().off){S.sess=null;Z.save();Z.render();return}
  if(Z.needLock&&Z.needLock()){plain();Z.lockUI(A);return}
  if(Z.me().role!=="owner"&&!Z.me().done){plain();onboard(A);return}
  Z.badge();shell(A);
  if(Z._al!==S.sess){Z._al=S.sess;Z.afterLogin&&Z.afterLogin()}
};
/* ===== LOGIN: email / nomor HP + OTP ===== */
const isMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const normPhone=v=>{let d=v.replace(/[^\d+]/g,"");if(d.startsWith("+"))d=d.slice(1);if(d.startsWith("0"))d="62"+d.slice(1);else if(d.startsWith("8"))d="62"+d;return d.length>=10&&d.length<=15?"+"+d:null};
Z.contact=v=>{v=(v||"").trim();if(isMail(v))return{type:"email",val:v.toLowerCase()};if(/^[+\d][\d\s\-+()]{7,}$/.test(v)){const p=normPhone(v);if(p)return{type:"phone",val:p}}return null};
Z.mask=c=>{if(!c)return"";if(c.type==="email"){const[u,d]=c.val.split("@");return u.slice(0,2)+"•••@"+d}return c.val.slice(0,3)+"••••••"+c.val.slice(-3)};
Z.sendOtp=async(c,code)=>{
  if(S.cfg.otpUrl){try{const r=await fetch(S.cfg.otpUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({to:c.val,type:c.type,code,app:S.cfg.name,message:`Kode OTP ${S.cfg.name} kamu: ${code}. Berlaku 5 menit. Jangan bagikan ke siapa pun.`})});if(!r.ok)throw 0;return{sent:true}}catch(e){throw new Error("Gagal mengirim OTP. Periksa URL pengirim di Panel Admin.")}}
  return{sent:false,demo:code}};
const rnd6=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return String(a[0]%1e6).padStart(6,"0")};
function auth(A){
  let mode="login",pend=null;const wrap=h("div",{style:"max-width:420px;margin:6vh auto 0;padding:0 14px"});A.append(wrap);
  const eye=inp=>{const b=h("button",{type:"button",c:"ic","aria-label":"Lihat password",onclick:()=>{inp.type=inp.type==="password"?"text":"password";Sfx.play("tap")}},Z.ic("eye"));return h("div",{c:"pw"},inp,b)};
  const head=(t,sub,mood)=>h("div",{c:"cen"},h("div",{style:"display:flex;justify-content:center;margin-bottom:6px"},Z.logo(46)),Z.mas(92,mood||"idle"),h("h1",{style:"margin:6px 0 2px;font-size:1.5rem"},t),h("p",{c:"mu",style:"margin:0 0 6px"},sub));
  const draw=()=>{wrap.textContent="";const box=h("div",{c:"card sl",style:"padding:20px"});wrap.append(box);
    if(mode==="otp")return otp(box);
    const reg=mode==="reg",nk=h("input",{placeholder:"Nama panggilan",autocomplete:"nickname"}),id=h("input",{placeholder:reg?"Email atau nomor HP":"Email, nomor HP, atau username",autocapitalize:"none",autocomplete:"username",inputmode:"email"}),pw=h("input",{type:"password",placeholder:"Password (min. 6 karakter)",autocomplete:reg?"new-password":"current-password"}),er=h("div",{c:"er"}),go=h("button",{c:"blk lg",style:"margin-top:6px"},reg?"Daftar & kirim kode OTP":"Masuk");
    const submit=async()=>{er.textContent="";const raw=id.value.trim();if(pw.value.length<6){er.textContent="Password minimal 6 karakter.";return}
      go.disabled=true;const hh=await Z.sha(pw.value);
      try{
        if(reg){const c=Z.contact(raw);if(!c){er.textContent="Masukkan email atau nomor HP yang valid.";return}if(nk.value.trim().length<2){er.textContent="Isi nama panggilan dulu.";return}if(S.users.some(x=>x.u===c.val)){er.textContent="Akun dengan kontak ini sudah ada. Silakan masuk.";return}
          await start({kind:"reg",c,data:{u:c.val,h:hh,role:"user",nick:nk.value.trim().slice(0,20),done:false,c}})}
        else{const c=Z.contact(raw),key=c?c.val:raw.toLowerCase(),u=S.users.find(x=>x.u===key);if(!u||u.h!==hh){Sfx.play("no");er.textContent="Akun atau password salah.";return}if(u.off){er.textContent="Akun dinonaktifkan oleh admin.";return}
          if(u.c&&S.cfg.otp!==false)await start({kind:"login",c:u.c,u});else{Sfx.play("ok");S.sess=u.u;Z.save();Z.render()}}
      }catch(e){er.textContent=e.message;Sfx.play("no")}finally{go.disabled=false}};
    go.onclick=submit;[id,pw,nk].forEach(i=>i.onkeydown=e=>e.key==="Enter"&&submit());
    box.append(head(S.cfg.name.replace(/\s*\(.*\)/,""),reg?"Buat akun baru, gratis":"Masuk untuk lanjut belajar",reg?"happy":"idle"),reg?nk:"",id,eye(pw),er,go,h("div",{c:"row",style:"justify-content:center;margin-bottom:0"},(!reg&&S.cfg.reg===false)?"":h("button",{c:"t",onclick:()=>{mode=reg?"login":"reg";Sfx.play("nav");draw()}},reg?"Sudah punya akun? Masuk":"Belum punya akun? Daftar")))};
  async function start(p){const code=rnd6();const r=await Z.sendOtp(p.c,code);pend=Object.assign(p,{code,exp:Date.now()+3e5,tries:0,next:Date.now()+30000,demo:r.demo});mode="otp";Sfx.play("send");draw()}
  function otp(box){const P=pend,ins=[...Array(6)].map((_,i)=>h("input",{inputmode:"numeric",maxlength:i?1:6,autocomplete:i?"off":"one-time-code","aria-label":"Digit "+(i+1)})),row=h("div",{c:"otp"},...ins),er=h("div",{c:"er cen"}),rs=h("button",{c:"t",disabled:true},"Kirim ulang");
    const val=()=>ins.map(x=>x.value).join(""),verify=async()=>{const v=val();if(v.length<6)return;
      if(Date.now()>P.exp){er.textContent="Kode kedaluwarsa. Kirim ulang kode.";return}
      if(v!==P.code){P.tries++;Sfx.play("no");row.classList.remove("bad");void row.offsetWidth;row.classList.add("bad");ins.forEach(x=>x.value="");ins[0].focus();if(P.tries>=5){er.textContent="Terlalu banyak percobaan. Ulangi dari awal.";setTimeout(()=>{mode="login";pend=null;draw()},1400)}else er.textContent="Kode salah. Sisa percobaan "+(5-P.tries)+".";return}
      Sfx.play("ok");if(P.kind==="reg"){S.users.push(P.data);S.sess=P.data.u}else S.sess=P.u.u;Z.save();Z.render()};
    ins.forEach((x,i)=>{x.oninput=()=>{x.value=x.value.replace(/\D/g,"");if(i===0&&x.value.length>1){const d=x.value.slice(0,6);ins.forEach((y,k)=>y.value=d[k]||"");(ins[Math.min(d.length,5)]).focus();verify();return}if(x.value&&i<5)ins[i+1].focus();Sfx.play("sel");verify()};x.onkeydown=e=>{if(e.key==="Backspace"&&!x.value&&i>0){ins[i-1].focus();ins[i-1].value=""}};x.onpaste=e=>{const d=(e.clipboardData.getData("text")||"").replace(/\D/g,"").slice(0,6);if(d.length>1){e.preventDefault();ins.forEach((y,k)=>y.value=d[k]||"");ins[Math.min(d.length,5)].focus();verify()}}});
    const tk=setInterval(()=>{if(!rs.isConnected){clearInterval(tk);return}const l=Math.ceil((P.next-Date.now())/1000);rs.disabled=l>0;rs.textContent=l>0?"Kirim ulang ("+l+")":"Kirim ulang"},500);
    rs.onclick=async()=>{rs.disabled=true;try{const code=rnd6(),r=await Z.sendOtp(P.c,code);P.code=code;P.exp=Date.now()+3e5;P.tries=0;P.next=Date.now()+30000;P.demo=r.demo;Sfx.play("send");mode="otp";draw()}catch(e){er.textContent=e.message}};
    box.append(head("Masukkan kode OTP","Kode 6 digit dikirim ke "+Z.mask(P.c),"think"),
      P.demo?h("div",{c:"demo"},h("div",{c:"mu"},"Mode demo: server pengirim OTP belum diatur, jadi kode ditampilkan di sini."),h("b",{},P.demo)):"",row,er,h("div",{c:"row",style:"justify-content:center"},rs,h("button",{c:"t",onclick:()=>{mode="login";pend=null;Sfx.play("back");draw()}},"Ganti kontak")));
    setTimeout(()=>ins[0].focus(),350)}
  draw();
}

/* ===== ONBOARDING (profil belajar) ===== */
const Q=[
{k:"lvl",t:"{n}, sekarang di tingkat apa?",b:"Halo {n}! Aku Zerox. Kenalan dulu yuk, biar materinya pas buat {n}.",o:["SD kelas 1-3","SD kelas 4-6","SMP / MTs","SMA / MA","SMK","Pesantren","Kuliah D3 / D4","Kuliah S1","S2 / S3","Bimbel / kursus","Belajar mandiri","PAUD / TK","SMA kelas 12 (persiapan UTBK)","Madrasah","Homeschooling","Paket A / B / C","Bootcamp / pelatihan kerja","Kursus bahasa asing","Guru / dosen","Orang tua pendamping","Peneliti / profesional","Lainnya"]},
{k:"age",t:"Umur {n} berapa?",b:"Biar bahasa penjelasannya enak dibaca.",o:["Di bawah 10","10-12","13-15","16-18","19-22","23-30","31-45","46-59","60 ke atas","Rahasia"]},
{k:"why",mu:1,t:"Apa tujuan belajar {n}?",b:"Boleh pilih lebih dari satu, {n}!",o:["Naikin nilai","Lulus ujian / UTS / UAS","Tembus PTN / beasiswa","Benar-benar paham materi","Olimpiade / lomba","Karier / kerja","Skill baru","Tugas / skripsi","Penasaran / hobi","Lancar bahasa asing","Sertifikasi / TOEFL / IELTS","CPNS / tes kerja","Remedial / mengulang materi","Mengajar / ngasih les","Pengembangan diri","Mengisi waktu luang","Disuruh orang tua / guru","Lainnya"]},
{k:"style",mu:1,t:"Cara belajar yang paling pas buat {n}?",b:"Biar penjelasanku sesuai gaya {n}.",o:["Visual (diagram & gambaran)","Mendengar (penjelasan & podcast)","Membaca & menulis","Praktik & latihan soal","Dikasih contoh dulu","Campuran"]},
{k:"src",t:"{n} tahu Zerox AI dari mana?",b:"Penasaran nih, {n} nemu aku di mana ya?",o:["TikTok","Instagram","YouTube","Teman","Guru / dosen","Google / Play Store","Grup WhatsApp / Telegram","X / Twitter","Facebook","Reels / Shorts","Iklan","Artikel / blog","Podcast","LinkedIn","Threads","Discord / Reddit","Sekolah / kampus","Keluarga","Lainnya"]},
{k:"dist",mu:1,t:"Apa yang bikin fokus {n} hilang?",b:"Jujur aja, {n}. Semua orang pernah kok!",o:["HP / media sosial","Ngantuk","Malas","Capek","Berisik","Game","Notifikasi chat","Lapar","Susah paham materi","Overthinking / cemas","Nonton video","Materi membosankan","Kasur menggoda","Suka menunda","Terlalu banyak tugas","Lagu / musik","Diajak ngobrol orang lain","Suhu tidak nyaman","Pencahayaan kurang","Mood / cuaca buruk","Masalah pribadi","Haus / ingin ke toilet","Kelamaan di layar","Lainnya"]},
{k:"sit",v:[8,12,20,35,50,60,90,25],t:"Berapa lama {n} bisa duduk fokus tanpa gerak?",b:"Ini jadi patokan timer fokus {n}.",o:["Kurang dari 10 menit","10-15 menit","15-25 menit","25-45 menit","45-60 menit","Lebih dari 1 jam","Lebih dari 2 jam","Tidak tahu"]},
{k:"dur",t:"Biasanya {n} belajar berapa lama per hari?",b:"Tenang, tidak ada jawaban salah.",o:["Kurang dari 30 menit","30-60 menit","1-2 jam","2-4 jam","Lebih dari 4 jam","Tidak tentu","Lebih dari 6 jam","Hanya menjelang ujian","Hanya akhir pekan"]},
{k:"time",mu:1,t:"Kapan waktu belajar favorit {n}?",b:"Tiap orang punya jam emasnya.",o:["Pagi","Siang","Sore","Malam","Tengah malam","Tidak tentu","Subuh","Sepulang sekolah / kuliah","Akhir pekan"]},
{k:"who",mu:1,t:"Biasanya {n} belajar dengan siapa?",b:"Sendiri atau ramai-ramai?",o:["Sendiri","Teman","Keluarga","Guru privat / bimbel","Grup belajar online","Ditemani musik / podcast","Teman sekelas","Komunitas","Les privat","Pasangan","Ditemani AI","Hewan peliharaan","Lainnya"]},
{k:"where",mu:1,t:"Biasanya {n} belajar di mana?",b:"Pertanyaan terakhir, {n}!",o:["Kamar","Ruang kelas","Perpustakaan","Cafe","Ruang tamu","Taman / luar ruangan","Kos / asrama","Masjid / mushola","Di perjalanan","Co-working space","Teras / balkon","Warung / kantin","Mall","Stasiun / halte","Di mobil","Rumah guru / bimbel","Tempat sepi / alam","Lainnya"]}];
const TIP={"HP / media sosial":"Taruh HP di luar jangkauan atau nyalakan mode pesawat saat sesi fokus.","Ngantuk":"Cuci muka, minum air, dan pilih jam belajar saat paling segar.","Malas":"Mulai 5 menit saja. Biasanya setelah jalan jadi lanjut sendiri.","Capek":"Selipkan istirahat singkat dan cukupkan tidur.","Berisik":"Pakai earphone dengan musik instrumental.","Game":"Jadikan game sebagai hadiah setelah target selesai.","Notifikasi chat":"Matikan notifikasi selama sesi fokus.","Lapar":"Ngemil ringan dan minum dulu sebelum mulai.","Susah paham materi":"Pakai mode Simpel, Mindmap, dan Tanya AI.","Overthinking / cemas":"Tulis dulu isi kepala, lalu pecah jadi langkah kecil.","Nonton video":"Tutup aplikasi video sebelum mulai.",x:"Coba sesi pendek, lalu beri hadiah kecil di akhir."};
function onboard(A){
  const u=Z.me(),ans={};let i=0;const T=t=>t.replace(/\{n\}/g,Z.N()).replace(/\bZerox\b/g,Z.ai()),L=a=>a.l.map(x=>x==="Lainnya"&&a.x?a.x:x).join(", ");
  const W=h("div",{style:"max-width:560px;margin:0 auto;padding:calc(18px + var(--sat)) 18px 30px"});A.append(W);
  const step=()=>{W.textContent="";if(i>=Q.length)return fin();
    const q=Q[i],sel=[],oth=h("input",{placeholder:"Tulis sendiri…",c:"hide"}),ch=h("div",{c:"chips"}),bi=h("i",{style:`width:${i/Q.length*100}%`});
    const nx=h("button",{c:"grow lg",disabled:true,onclick:()=>{ans[q.k]={l:sel.map(x=>x.t),x:oth.value.trim(),v:q.v?q.v[sel[0].i]:undefined};i++;Sfx.play("nav");step()}},i===Q.length-1?"Selesai":"Lanjut");
    q.o.forEach((t,k)=>{const c=h("span",{c:"opt",onclick:()=>{Sfx.play("sel");const at=sel.findIndex(x=>x.i===k);if(at>=0){sel.splice(at,1);c.classList.remove("on")}else{if(!q.mu){sel.forEach(x=>x.c.classList.remove("on"));sel.length=0}sel.push({i:k,t,c});c.classList.add("on")}
      oth.classList.toggle("hide",!sel.some(x=>x.t==="Lainnya"));nx.disabled=!sel.length}},t);ch.append(c)});
    setTimeout(()=>bi.style.width=(i+1)/Q.length*100+"%",40);
    W.append(h("div",{c:"row nw",style:"margin:0 0 6px"},i?h("button",{c:"g ic",onclick:()=>{i--;Sfx.play("back");step()},"aria-label":"Kembali"},ic("cl")):"",h("div",{c:"bar grow"},bi)),h("p",{c:"mu"},`Pertanyaan ${i+1} dari ${Q.length}`),
      h("div",{c:"row nw",style:"gap:12px;align-items:flex-end;margin:6px 0 4px"},Z.mas(78,i%3===2?"happy":"idle"),h("div",{c:"bub"},T(q.b))),
      h("h2",{style:"margin:16px 0 2px"},T(q.t)),h("div",{c:"mu"},q.mu?"Boleh pilih lebih dari satu":"Pilih satu"),ch,oth,h("div",{c:"row",style:"margin-top:22px"},nx))};
  const fin=()=>{W.textContent="";W.append(h("div",{c:"cen",style:"margin-top:14vh"},Z.mas(100,"think"),h("h2",{style:"margin:14px 0"},"Menyusun rencana belajar untuk "+Z.N()+"…"),h("div",{c:"skl"}),h("div",{c:"skl",style:"width:60%;margin:12px auto"})));
    setTimeout(()=>{const sit=ans.sit.v||25,ds=ans.dist.l.slice(0,3);u.pf=ans;u.done=true;Z.save();Z.theme();W.textContent="";const P=Z.persona();
      W.append(h("div",{c:"card"},h("div",{c:"cen"},Z.mas(92,"happy"),h("h2",{style:"margin:6px 0"},"Rencana belajar "+Z.N())),
        h("div",{c:"ms"},ic("book"),h("div",{},h("b",{},"Tingkat"),h("div",{c:"mu"},L(ans.lvl)))),
        h("div",{c:"ms"},ic("clock"),h("div",{},h("b",{},"Sesi fokus "+sit+" menit"),h("div",{c:"mu"},"Lalu istirahat "+(sit<=15?3:5)+" menit"))),
        h("div",{c:"ms"},ic("bulb"),h("div",{},h("b",{},"Gaya penjelasan"),h("div",{c:"mu"},Z.ai()+" akan menjelaskan dengan gaya untuk "+P.n+"."))),
        h("div",{c:"ms"},ic("folder"),h("div",{},h("b",{},"Tempat belajar"),h("div",{c:"mu"},L(ans.where)))),
        h("b",{style:"display:block;margin:12px 0 4px"},"Tips buat "+Z.N()),...ds.map(d=>h("div",{c:"tile",style:"margin:8px 0;cursor:default"},h("b",{},d),h("div",{c:"mu"},TIP[d]||TIP.x))),
        h("button",{c:"blk lg",style:"margin-top:12px",onclick:()=>{Sfx.init();Z.xp(50);Z.confetti();Z.render()}},"Mulai petualangan")))},1800)};
  step();
}

/* ===== SHELL ===== */
const brand=()=>{const m=S.cfg.name.match(/^(.*?)\s*\((.*)\)\s*$/);return h("div",{c:"nm brand"},h("b",{},m?m[1]:S.cfg.name),m?h("small",{},m[2].toUpperCase()):"")};
function shell(A){
  const NV=Z.navItems();if(!NV.some(x=>x[0]===view))view="home";const inNote=!!curNote,key=view+"|"+(curNote?curNote.id:"")+"|"+S.sess,fresh=Z._key!==key;Z._key=key;
  let sh=Z._sh;const sig=NV.map(x=>x[0]).join(),live=sh&&sh.uid===S.sess&&sh.sig===sig&&A.contains(sh.main);
  if(!live){A.textContent="";const top=h("div",{c:"top"}),main=h("main",{}),nv=h("nav",{},...Z.navItems().map(([k,i,t])=>h("button",{"data-k":k,onclick:()=>{if(view===k&&!curNote)return;Sfx.play("nav");view=k;curNote=null;Z.render();window.scrollTo(0,0)}},ic(i),t)));
    A.append(top,main,nv);window.onscroll=()=>top.classList.toggle("sc",scrollY>6);sh=Z._sh={top,main,nv,uid:S.sess,sig}}
  const{top,main,nv}=sh;
  top.textContent="";top.append(inNote?h("button",{c:"g ic",onclick:()=>{Sfx.play("back");Z.stopTTS&&Z.stopTTS();curNote=null;Z.render()},"aria-label":"Kembali"},ic("cl")):Z.logo(),inNote?h("div",{c:"nm"}):brand(),
    h("span",{c:"chip fl"},ic("flame",15),S.streak||0),h("span",{c:"chip lv"},ic("zap",15),"Lv "+Z.lv()),h("button",{c:"g ic",onclick:settings,"aria-label":"Pengaturan"},ic("sliders")));
  [...nv.children].forEach(b=>b.classList.toggle("on",!inNote&&b.dataset.k===view));
  main.textContent="";main.className="";void main.offsetWidth;if(fresh)main.classList.add("enter");
  if(inNote)Z.noteView(main);else({home:Z.homeView||home,ai:Z.aiView,learn,tools:Z.toolsView,prof})[view](main);
  if(fresh)Z.animBars(main);else window.scrollTo(0,Z._sy||0);
}

/* ===== PEMBUAT PELAJARAN (input) ===== */
const FILES=".pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,image/*,audio/*,video/*";
const MAXF=15,OKX=/\.(pdf|docx|pptx|xlsx|txt|md|csv|png|jpe?g|webp|gif|heic|mp3|wav|m4a|aac|ogg|flac|mp4|mov|webm)$/i;
const fsz=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
function pickFiles(){const files=[];
  Z.sheet("Unggah materi",c=>{
    const list=h("div"),cnt=h("span",{c:"chip"}),go=h("button",{c:"blk lg",disabled:true},"Buat pelajaran"),inp=h("input",{type:"file",accept:FILES,multiple:true,c:"hide"}),add=h("button",{c:"g blk"},ic("plus"),"Pilih file"),er=h("div",{c:"er"});
    const draw=()=>{list.textContent="";files.forEach((f,i)=>{const ex=f.name.split(".").pop().toLowerCase(),K=Z.KIND[Z.kindOf(ex)]||Z.KIND.text;list.append(h("div",{c:"li",style:"cursor:default;animation:pop .35s var(--spr) both"},h("div",{c:"ico"},ic(K[0])),h("div",{c:"grow"},h("div",{c:"tt"},f.name),h("div",{c:"mu"},K[1]+" · "+fsz(f.size))),h("button",{c:"t ic",onclick:()=>{files.splice(i,1);Sfx.play("del");draw()},"aria-label":"Hapus"},ic("x"))))});
      cnt.textContent=files.length+" / "+MAXF+" file";go.disabled=!files.length;add.disabled=files.length>=MAXF;add.lastChild.textContent=files.length?"Tambah file lagi":"Pilih file"};
    const take=fl=>{er.textContent="";const bad=[];[...fl].forEach(f=>{if(/\.(ppt|doc|xls)$/i.test(f.name)){bad.push(f.name+": format lama, simpan ulang sebagai .pptx/.docx/.xlsx");return}
      if(files.length>=MAXF){bad.push("Maksimal "+MAXF+" file");return}
      if(!OKX.test(f.name)){bad.push(f.name+": format belum didukung");return}
      if(files.some(x=>x.name===f.name&&x.size===f.size))return;
      if(f.size>19*1048576&&!/\.(txt|md|csv|docx|pptx|xlsx)$/i.test(f.name)){bad.push(f.name+": lebih dari 19 MB");return}
      files.push(f);Sfx.play("pop")});
      if(bad.length){er.textContent=[...new Set(bad)].slice(0,3).join(" · ");Sfx.play("no")}draw()};
    inp.onchange=()=>{take(inp.files);inp.value=""};add.onclick=()=>inp.click();
    const dz=h("div",{c:"drop",onclick:()=>files.length<MAXF&&inp.click()},ic("upload",26),h("div",{style:"margin-top:6px;font-weight:650;color:var(--tx)"},"Ketuk untuk memilih file"),h("div",{c:"mu"},"PPTX, PDF, DOCX, XLSX, gambar, audio, video, TXT. Maks. "+MAXF+" file."));
    ["dragover","dragenter"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("hv")}));["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("hv")}));dz.addEventListener("drop",e=>take(e.dataTransfer.files));
    go.onclick=()=>{if(!files.length)return;c();Z.build(files.map(file=>({file})))};
    draw();
    return h("div",{},inp,dz,h("div",{c:"row sb",style:"margin:12px 0 6px"},cnt,h("span",{c:"mu"},"PDF & gambar dibaca AI Gemini/Claude")),list,er,add,h("div",{style:"height:10px"}),go)})}
Z.pickFiles=pickFiles;
function pasteSheet(){Z.sheet("Tempel materi",c=>{const t=h("input",{placeholder:"Judul (boleh dikosongkan)"}),s=h("textarea",{placeholder:"Tempel catatan, artikel, atau soal di sini…"});
  return h("div",{},t,s,h("div",{c:"row"},h("button",{c:"grow lg",onclick:()=>{if(s.value.trim().length<30){Z.toast("Materi terlalu pendek");return}c();Z.build([{text:s.value.slice(0,40000),title:t.value.trim()}],{title:t.value.trim()})}},"Buat pelajaran")))})}
function ytSheet(){Z.sheet("Dari YouTube",c=>{const u=h("input",{placeholder:"https://www.youtube.com/watch?v=…",inputmode:"url"}),er=h("div",{c:"er"}),g=Z.curAI()&&Z.curAI().prov==="gemini";
  return h("div",{},u,er,g?h("p",{c:"mu"},Z.ai()+" akan menonton videonya lalu membuat pelajaran."):h("p",{c:"mu"},"Fitur ini butuh AI Gemini. Pilih/tambahkan Gemini di Pengaturan."),h("div",{c:"row"},h("button",{c:"grow lg",onclick:()=>{const v=u.value.trim();if(!/^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(v)){er.textContent="Tempel tautan YouTube yang valid.";return}if(!g){er.textContent="Ganti ke AI Gemini dulu.";return}c();Z.build([{yt:v}])}},"Buat pelajaran")))})}
function recSheet(){let stream,ctx,proc,src,chunks=[],t0=0,tmr,on=false,rate=44100;
  const clock=h("div",{c:"big"},"00:00"),btn=h("button",{c:"lg",style:"min-width:70%"},ic("mic"),"Mulai merekam"),msg=h("p",{c:"mu cen"},"Rekam penjelasan guru atau dosen, lalu "+Z.ai()+" ubah jadi pelajaran. Maks. 8 menit.");
  const cleanup=()=>{clearInterval(tmr);try{proc&&proc.disconnect();src&&src.disconnect();ctx&&ctx.close();stream&&stream.getTracks().forEach(x=>x.stop())}catch(e){}};
  const finish=close=>{cleanup();if(!chunks.length){return}
    let n=0;chunks.forEach(c=>n+=c.length);const all=new Float32Array(n);let o=0;chunks.forEach(c=>{all.set(c,o);o+=c.length});chunks=[];
    const r=16000,ratio=rate/r,len=Math.floor(all.length/ratio),pcm=new Int16Array(len);for(let i=0;i<len;i++){const v=Math.max(-1,Math.min(1,all[Math.floor(i*ratio)]));pcm[i]=v<0?v*32768:v*32767}
    const buf=new ArrayBuffer(44+len*2),dv=new DataView(buf),w=(p,s)=>[...s].forEach((c,i)=>dv.setUint8(p+i,c.charCodeAt(0)));
    w(0,"RIFF");dv.setUint32(4,36+len*2,true);w(8,"WAVEfmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,r,true);dv.setUint32(28,r*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,"data");dv.setUint32(40,len*2,true);new Int16Array(buf,44).set(pcm);
    const f=new File([buf],"rekaman.wav",{type:"audio/wav"});close();Z.build([{blob:f}])};
  Z.sheet("Rekam suara",close=>{
    btn.onclick=async()=>{
      if(!on){try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){Z.toast("Izin mikrofon ditolak","mic");return}
        ctx=new(window.AudioContext||window.webkitAudioContext)();rate=ctx.sampleRate;src=ctx.createMediaStreamSource(stream);proc=ctx.createScriptProcessor(4096,1,1);
        proc.onaudioprocess=e=>chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));src.connect(proc);proc.connect(ctx.destination);
        on=true;t0=Date.now();Sfx.play("pop");btn.textContent="";btn.append(ic("stop"),"Selesai & buat pelajaran");msg.textContent="Sedang merekam…";
        tmr=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);clock.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");if(s>=480){btn.click()}},500)}
      else{if(Date.now()-t0<3000){Z.toast("Rekaman terlalu pendek");return}on=false;finish(close)}};
    return h("div",{c:"cen"},Z.mas(80,"idle"),clock,msg,h("div",{c:"row",style:"justify-content:center"},btn))},{onclose:()=>{on=false;cleanup();chunks=[]}});
}
Z.inputs={pickFiles,pasteSheet,ytSheet,recSheet};
const isTopic=v=>v.length>=3;

/* ===== HOME ===== */
let tm={left:0,tot:0,run:false,id:null};
const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
function noteRow(n){Z.fix(n);const done=n.ch.filter(c=>c.done).length,pc=Math.round(done/n.ch.length*100),K=Z.KIND[n.kind]||Z.KIND.text;
  return h("div",{c:"li",onclick:()=>{Sfx.play("nav");Z.openNote(n)}},h("div",{c:"ico"},ic(K[0])),h("div",{c:"grow"},h("div",{c:"tt"},n.title),h("div",{c:"mu"},(pc>=100?"Selesai":pc+"%")+" · "+K[1]+" · "+Z.ago(n.t1)),h("div",{c:"bar"+(pc>=100?" ok":"")},h("i",{style:`width:${pc}%`}))),
    h("button",{c:"t ic",onclick:e=>{e.stopPropagation();noteMenu(n)},"aria-label":"Menu"},ic("more")))}
function noteMenu(n){Z.sheet(n.title,c=>h("div",{},
  h("div",{c:"li",onclick:()=>{c();const i=h("input",{value:n.title});Z.sheet("Ganti nama",c2=>h("div",{},i,h("div",{c:"row"},h("button",{c:"grow",onclick:()=>{n.title=i.value.trim()||n.title;Z.save();c2();Z.render()}},"Simpan"))))}},ic("edit"),h("b",{},"Ganti nama")),
  h("div",{c:"li",onclick:()=>{c();folderSheet(n)}},ic("folder"),h("b",{},"Pindahkan ke folder")),
  h("div",{c:"li",onclick:()=>{c();Z.confirm("Hapus pelajaran ini? Tidak bisa dibatalkan.",()=>{S.notes=S.notes.filter(x=>x!==n);Z.save();Sfx.play("del");Z.render()},"Hapus")}},ic("trash"),h("b",{style:"color:var(--no)"},"Hapus"))))}
function folderSheet(n){Z.sheet("Pindahkan ke folder",c=>{const nf=h("input",{placeholder:"Folder baru…"});
  const mv=f=>{n.folder=f;Z.save();c();Z.render()};
  return h("div",{},h("div",{c:"li",onclick:()=>mv("")},ic("folder"),"Tanpa folder"),...S.folders.map(f=>h("div",{c:"li",onclick:()=>mv(f)},ic("folder"),f)),nf,h("div",{c:"row"},h("button",{c:"grow",onclick:()=>{const v=nf.value.trim().slice(0,24);if(!v)return;if(!S.folders.includes(v))S.folders.push(v);mv(v)}},"Buat & pindahkan")))})}
Z.homeStudy=home;
function home(m){
  const u=Z.me(),P=Z.persona(),sit=(Z.pf().sit&&Z.pf().sit.v)||25,hr=new Date().getHours(),g=hr<11?"Selamat pagi":hr<15?"Selamat siang":hr<18?"Selamat sore":"Selamat malam";
  if(!tm.tot||(!tm.run&&tm.tot!==sit*60)){tm.tot=sit*60;tm.left=tm.tot}
  const msg=(S.streak||0)>=3?`Streak ${S.streak} hari, mantap!`:P.hi;
  const q=h("input",{placeholder:"Tanya apa saja atau tulis topik…",enterkeyhint:"go"}),go=()=>{const v=q.value.trim();if(!isTopic(v)){Z.toast("Tulis topik atau tempel materi dulu");return}q.value="";Z.build([{text:v}],{topic:v.length<90})};
  q.onkeydown=e=>e.key==="Enter"&&go();
  m.append(h("div",{c:"card span"},h("h2",{style:"margin-bottom:10px"},"Mau belajar apa hari ini?"),h("div",{c:"ask"},q,h("button",{c:"ic",onclick:go,"aria-label":"Kirim"},ic("send"))),
    h("div",{c:"act"},...[["mic","Rekam",recSheet],["upload","Unggah",pickFiles],["yt","YouTube",ytSheet],["paste","Tempel",pasteSheet]].map(([i,t,f])=>h("button",{onclick:f},ic(i),t)))));
  const lg=Z.lg(),pc=Math.min(100,Math.round(lg.xp/S.goal*100));
  m.append(h("div",{c:"card"},h("div",{c:"row nw",style:"margin:0;gap:14px"},h("div",{c:"ring",style:`--p:${pc}`},h("span",{},pc+"%")),h("div",{c:"grow"},h("b",{},"Target harian"),h("div",{c:"mu"},lg.xp+" dari "+S.goal+" XP hari ini"),h("div",{c:"bar",style:"margin-top:8px"},h("i",{style:`width:${(S.xp||0)%100}%`})),h("div",{c:"mu",style:"font-size:.75rem;margin-top:3px"},"Level "+Z.lv()+" · "+(100-(S.xp||0)%100)+" XP lagi ke level berikutnya")))));
  const gm=Z.md().x;
  m.append(h("div",{c:"card"},h("h3",{},"Misi harian"),...Z.MS.map(([k,i,t,x])=>h("div",{c:"ms"},h("div",{c:"ck"+(gm[k]?" d":"")},ic("check")),h("div",{c:"grow"},t),h("span",{c:"mu"},"+"+x+" XP")))));
  const mine=S.notes.filter(n=>n.o===S.sess);
  const rec=h("div",{c:"card span",style:"box-shadow:none;background:transparent;border:0;padding:0"},h("div",{c:"row sb",style:"margin:0 0 8px"},h("h3",{},"Pelajaranmu"),mine.length>3?h("button",{c:"t",onclick:()=>{view="lib";Z.render()}},"Lihat semua"):""));
  if(!mine.length)rec.append(h("div",{c:"card cen"},Z.mas(70,"happy"),h("p",{c:"mu"},"Belum ada pelajaran. Unggah materi atau tulis topik di atas, "+Z.ai()+" siap bantu.")));
  else mine.sort((a,b)=>(b.t1||0)-(a.t1||0)).slice(0,3).forEach(n=>rec.append(noteRow(n)));
  m.append(rec);
  /* fokus */
  const t=h("div",{c:"big"},fmt(tm.left)),bar=h("i",{style:`width:${(1-tm.left/tm.tot)*100}%`});
  const tick=()=>{if(!t.isConnected)return;t.textContent=fmt(tm.left);bar.style.width=(1-tm.left/tm.tot)*100+"%"};
  const goB=h("button",{c:"grow",onclick:()=>{if(tm.run){clearInterval(tm.id);tm.run=false;goB.textContent="Lanjut"}else{tm.run=true;goB.textContent="Jeda";Sfx.play("pop");
    tm.id=setInterval(()=>{tm.left--;if(tm.left<=5&&tm.left>0)Sfx.play("tick");if(tm.left<=0){clearInterval(tm.id);tm.run=false;const mn=Math.round(tm.tot/60);tm.left=tm.tot;Sfx.play("alarm");Z.toast("Sesi fokus selesai, "+Z.N(),"check");Z.lg().min+=mn;Z.stat("focus");Z.mis("focus");goB.textContent="Mulai"}tick()},1000)}}},tm.run?"Jeda":"Mulai");
  m.append(h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0"},h("h3",{},"Mode fokus"),h("span",{c:"mu"},Math.round(tm.tot/60)+" menit")),t,h("div",{c:"bar"},bar),h("div",{c:"row"},goB,h("button",{c:"g",onclick:()=>{clearInterval(tm.id);tm.run=false;tm.left=tm.tot;tick();goB.textContent="Mulai"}},"Reset"))));
}

/* ===== BELAJAR (pelajaran + ujian) ===== */
let lsub="lib";
function learn(m){
  const sg=h("div",{c:"seg",style:"margin:6px 0 4px"},...[["lib","Pelajaran"],["exam","Ujian"]].map(([k,t])=>h("button",{c:lsub===k?"on":"",onclick:()=>{if(lsub===k)return;lsub=k;Sfx.play("nav");Z.render()}},t)));
  m.append(sg);if(lsub==="exam")Z.examView(m);else lib(m)}
/* ===== PERPUSTAKAAN ===== */
let fFolder="",fKind="",fQ="";
function lib(m){
  const mine=S.notes.filter(n=>n.o===S.sess);m.classList.add("one");
  const fs=h("select",{onchange:e=>{fFolder=e.target.value;Z.render()}},h("option",{value:""},"Semua folder"),...S.folders.map(f=>h("option",{value:f,...(f===fFolder?{selected:""}:{})},f)));
  const ks=h("select",{onchange:e=>{fKind=e.target.value;Z.render()}},h("option",{value:""},"Semua jenis"),...Object.entries(Z.KIND).filter(([k])=>["text","pdf","img","audio","yt","doc","topic"].includes(k)).map(([k,v])=>h("option",{value:k,...(k===fKind?{selected:""}:{})},v[1])));
  fs.value=fFolder;ks.value=fKind;
  const sq=h("input",{placeholder:"Cari pelajaran…",value:fQ,oninput:e=>{fQ=e.target.value;draw()}});
  const L=h("div",{});
  const draw=()=>{L.textContent="";const a=mine.filter(n=>(!fFolder||n.folder===fFolder)&&(!fKind||n.kind===fKind)&&(!fQ||n.title.toLowerCase().includes(fQ.toLowerCase()))).sort((a,b)=>(b.t1||0)-(a.t1||0));
    if(!a.length)L.append(h("div",{c:"card cen"},Z.mas(70,"think"),h("p",{c:"mu"},mine.length?"Tidak ada yang cocok.":"Belum ada pelajaran. Mulai dari Beranda.")));else a.forEach(n=>L.append(noteRow(n)))};
  draw();
  m.append(h("div",{c:"row sb",style:"margin:6px 0 4px"},h("h1",{},"Pelajaran"),h("button",{c:"sm",onclick:()=>{view="home";Z.render()}},ic("plus"),"Baru")),sq,h("div",{c:"grid"},fs,ks),L);
}

/* ===== PROFIL ===== */
function prof(m){m.classList.add("one");
  const u=Z.me(),pf=Z.pf(),P=Z.persona(),mine=S.notes.filter(n=>n.o===S.sess),st=S.stat||{},B=S.badges[S.sess]||{};
  const lg=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return{k:Z.dkey(d),d:["Min","Sen","Sel","Rab","Kam","Jum","Sab"][d.getDay()],i}});
  const mx=Math.max(20,...lg.map(x=>(S.log[x.k]||{}).xp||0));
  const acc=(S.qa||0)?Math.round((S.qc||0)/S.qa*100):0;
  m.append(h("div",{c:"card cen"},h("div",{c:"lgo",style:"width:72px;height:72px;border-radius:50%;margin:0 auto 8px;font-size:1.9rem"},(Z.N()[0]||"Z").toUpperCase()),h("h2",{},Z.N()),h("div",{c:"mu"},(u.c?Z.mask(u.c):"@"+u.u)+" · "+P.n),h("div",{c:"bar",style:"margin:12px 0 4px"},h("i",{style:`width:${(S.xp||0)%100}%`})),h("div",{c:"mu"},"Level "+Z.lv()+" · "+(S.xp||0)+" XP")));
  m.append(h("div",{c:"grid3",style:"margin-bottom:14px"},...[["flame",S.streak||0,"Streak"],["trophy",S.best||0,"Streak terbaik"],["book",mine.length,"Pelajaran"],["target",st.quiz||0,"Kuis"],["check",acc+"%","Akurasi"],["clock",Math.round(Object.values(S.log).reduce((a,x)=>a+(x.min||0),0))+"m","Fokus"]].map(([i,v,t])=>h("div",{c:"tile st"},ic(i),h("b",{},v),h("div",{c:"mu",style:"font-size:.75rem"},t)))));
  m.append(h("div",{c:"card"},h("h3",{},"XP 7 hari terakhir"),h("div",{c:"wk"},...lg.map(x=>{const v=(S.log[x.k]||{}).xp||0;return h("div",{c:x.i===6?"td":""},h("span",{},v||""),h("i",{style:`height:${Math.max(4,v/mx*80)}px`}),x.d)}))));
  m.append(h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0 0 8px"},h("h3",{},"Lencana"),h("span",{c:"mu"},Object.keys(B).length+"/"+Z.BD.length)),h("div",{c:"grid4"},...Z.BD.map(([k,i,t,d])=>h("div",{c:"bdg"+(B[k]?"":" lk"),onclick:()=>Z.toast(d)},h("div",{c:"ico"},ic(i)),h("small",{},t))))));
  const sm=(k,t)=>pf[k]?h("div",{c:"ms"},h("div",{c:"grow"},h("div",{c:"mu"},t),h("b",{},pf[k].l.map(x=>x==="Lainnya"&&pf[k].x?pf[k].x:x).join(", ")))):"";
  m.append(h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0 0 6px"},h("h3",{},"Profil belajar"),h("button",{c:"sm g",onclick:()=>{u.done=false;Z.save();Z.render()}},ic("edit"),"Ubah")),h("p",{c:"mu"},"Semua penjelasan, soal, dan tampilan disesuaikan otomatis dengan profil ini."),sm("lvl","Tingkat"),sm("age","Umur"),sm("why","Tujuan"),sm("style","Gaya belajar"),sm("sit","Fokus"),sm("dist","Pengganggu")));
  m.append(h("div",{c:"card"},h("div",{c:"row nw",style:"margin:0"},h("div",{c:"ico"},ic("crown")),h("div",{c:"grow"},h("b",{},Z.ai()+" Pro"),h("div",{c:"mu"},"Segera hadir")),h("button",{c:"sm g",onclick:proSheet},"Lihat"))));
  m.append(h("div",{c:"row"},h("button",{c:"g grow",onclick:settings},ic("sliders"),"Pengaturan"),h("button",{c:"g grow",onclick:()=>{S.sess=null;Z.save();Sfx.play("back");Z.render()}},ic("out"),"Keluar")));
}
function proSheet(){Z.sheet(Z.ai()+" Pro",()=>h("div",{c:"cen"},Z.mas(80,"cool"),h("p",{c:"mu"},"Segera hadir. Menu ini belum tersedia."),...["Pelajaran tanpa batas","Upload berkas lebih besar","Prioritas pemrosesan AI","Statistik belajar lengkap"].map(x=>h("div",{c:"tile",style:"margin:8px 0;opacity:.65;text-align:left;cursor:default"},ic("lock")," "+x))))}

/* ===== PENGATURAN ===== */
function slider(label,icon,key,onKey){const a=S.audio;
  const v=h("span",{c:"mu"},a[key]+"%"),r=h("input",{type:"range",c:"rng",min:0,max:100,step:1,value:a[key],oninput:e=>{a[key]=+e.target.value;v.textContent=a[key]+"%";Sfx.vol()},onchange:()=>{Z.save();Sfx.init();Sfx.play(key==="vfx"?"ok":"tap")}});
  r.style.cssText=`background:linear-gradient(90deg,var(--ac) ${a[key]}%,var(--sf2) ${a[key]}%)`;r.addEventListener("input",()=>r.style.background=`linear-gradient(90deg,var(--ac) ${r.value}%,var(--sf2) ${r.value}%)`);
  const tg=h("button",{c:"tg"+(a[onKey]?" on":""),onclick:()=>{a[onKey]=!a[onKey];tg.classList.toggle("on",a[onKey]);Z.save();Sfx.init();Sfx.refresh();Sfx.play("sel")},"aria-label":"Nyala/mati"},h("i"));
  return h("div",{c:"card flat",style:"margin-bottom:10px"},h("div",{c:"sr",style:"padding:0"},ic(icon),h("div",{c:"grow"},h("b",{},label)),v,tg),r)}
function settings(){return Z.settingsNew()}
function settingsOld(){
  Z.sheet("Pengaturan",c=>{const b=h("div",{});
    const draw=()=>{b.textContent="";
    b.append(h("b",{},"Suara"),h("div",{style:"margin-top:8px"},slider("Efek suara (VFX)","vol","vfx","vfxOn"),slider("Musik latar","music","mus","musOn")));
    const hp=h("button",{c:"tg"+(S.audio.hap?" on":""),onclick:()=>{S.audio.hap=!S.audio.hap;hp.classList.toggle("on",S.audio.hap);Z.save();if(S.audio.hap&&navigator.vibrate)navigator.vibrate(30)}},h("i"));
    b.append(h("div",{c:"sr"},ic("zap"),h("div",{c:"grow"},h("b",{},"Getar"),h("div",{c:"mu"},"Getaran saat menjawab")),hp),h("hr"));
    const seg=(items,cur,fn)=>{const w=h("div",{c:"seg"});items.forEach(([k,t])=>w.append(h("button",{c:cur===k?"on":"",onclick:()=>{[...w.children].forEach(x=>x.classList.remove("on"));w.children[items.findIndex(i=>i[0]===k)].classList.add("on");Sfx.play("sel");fn(k)}},t)));return w};
    b.append(h("b",{},"Tema"),seg([["auto","Otomatis"],["light","Terang"],["dark","Gelap"]],S.th.mode,k=>{S.th.mode=k;Z.save();Z.theme()}));
    const sw=h("div",{c:"row"});["#1d4ed8","#2563eb","#0ea5e9","#1e3a8a","#4f46e5","#0891b2","#7c3aed","#059669","#e11d48"].forEach(cl=>{const bt=h("button",{c:"sw"+(S.th.color===cl?" on":""),style:"background:"+cl,"aria-label":cl,onclick:()=>{S.th.color=cl;Z.save();Z.theme();Sfx.play("sel");[...sw.children].forEach(x=>x.classList.remove("on"));bt.classList.add("on")}});sw.append(bt)});
    b.append(h("p",{c:"mu",style:"margin:12px 0 4px"},"Warna aksen"),sw);
    b.append(h("p",{c:"mu",style:"margin:14px 0 4px"},"Target XP harian"),seg([[30,"30"],[50,"50"],[100,"100"],[150,"150"]],S.goal,k=>{S.goal=k;Z.save()}));
    if(S.ais.length>1){b.append(h("hr"),h("b",{},"AI yang dipakai"),h("select",{onchange:e=>{S.sel=e.target.value;Z.save()}},S.ais.map(a=>h("option",{value:a.id,...(a.id===S.sel?{selected:""}:{})},a.name+" · "+a.model))))}
    if(Z.isAdmin())b.append(h("hr"),h("div",{c:"row"},h("button",{c:"g grow",onclick:()=>{c();setTimeout(aiManager,260)}},ic("spark"),"Kelola AI"),h("button",{c:"g grow",onclick:()=>{c();setTimeout(()=>Z.adminPanel(),260)}},ic("sliders"),"Panel Admin")));
    b.append(h("div",{c:"row"},h("button",{c:"g grow",onclick:()=>{const u=Z.me();u.done=false;Z.save();c();Z.render()}},ic("edit"),"Ubah profil belajar")),h("div",{c:"row"},h("button",{c:"g grow",onclick:()=>{S.sess=null;Z.save();c();Z.render()}},ic("out"),"Keluar akun")))};
    draw();return b});
}
Z.settings=settings;Z.editAI=editAI;

const mk=k=>!k||k==="-"?"tanpa key":k.length<9?"••••":k.slice(0,4)+"••••"+k.slice(-3);
function editAI(a,done){Z.sheet("Ubah "+a.name,c=>{const n=h("input",{value:a.name}),k=h("input",{type:"password",placeholder:"Key baru (kosongkan jika tidak diganti)"}),m=h("input",{value:a.model,placeholder:"Model"}),b=h("input",{value:a.base||"",placeholder:"Base URL"});if(["gemini","claude","demo"].includes(a.prov))b.style.display="none";
  return h("div",{},n,k,m,b,h("div",{c:"row"},h("button",{c:"grow",onclick:()=>{a.name=n.value.trim()||a.name;if(k.value.trim().length>=8)a.key=k.value.trim();a.model=m.value.trim()||a.model;a.base=b.value.trim();Z.save();Sfx.play("ok");c();done()}},"Simpan")))})}
Z.aiManager=()=>aiManager();
function aiManager(){Z.sheet("Kelola AI",c=>{const L=h("div"),add=h("div",{c:"hide"});
  const draw=()=>{L.textContent="";if(!S.ais.length)L.append(h("p",{c:"mu"},"Belum ada AI."));
    S.ais.forEach(a=>{const act=Z.curAI()===a,t=h("button",{c:"sm g"},"Tes");
      t.onclick=async()=>{t.disabled=true;t.textContent="Menguji…";const pv=S.sel;S.sel=a.id;try{await Z.callAI("Balas satu kata saja: OK",{max:20});Sfx.play("ok");Z.toast(a.name+" terhubung","check")}catch(e){Sfx.play("no");Z.toast(e.message)}finally{S.sel=pv;t.disabled=false;t.textContent="Tes"}};
      L.append(h("div",{c:"card flat",style:"padding:12px;margin-bottom:10px"},h("div",{c:"row nw sb",style:"margin:0"},h("div",{c:"grow"},h("b",{},a.name),h("div",{c:"mu"},(Z.PROV[a.prov]||[a.prov])[0]+" · "+a.model),h("div",{c:"mu",style:"font-size:.75rem"},"Key: "+mk(a.key))),act?h("span",{c:"chip lv"},"Aktif"):""),
        h("div",{c:"row"},act?"":h("button",{c:"sm",onclick:()=>{S.sel=a.id;Z.save();Sfx.play("ok");draw()}},"Pakai"),t,h("button",{c:"sm g",onclick:()=>editAI(a,draw)},"Ubah"),h("button",{c:"sm g",onclick:()=>{if(S.ais.length<2){Z.toast("Minimal harus ada 1 AI");return}Z.confirm("Hapus "+a.name+"?",()=>{S.ais=S.ais.filter(y=>y!==a);if(S.sel===a.id)S.sel=S.ais[0].id;Z.save();Sfx.play("del");draw()},"Hapus")}},ic("trash",16)))))})};
  const tg=h("button",{c:"blk",onclick:()=>{add.classList.toggle("hide");tg.classList.toggle("g",!add.classList.contains("hide"));Sfx.play("tap")}},ic("plus"),"Tambah AI baru");
  const mkForm=()=>Z.aiForm(a=>{Sfx.play("ok");Z.toast(a.name+" ditambahkan","check");add.classList.add("hide");tg.classList.remove("g");add.textContent="";add.append(mkForm());draw()});add.append(mkForm());
  draw();return h("div",{},L,tg,h("div",{style:"height:10px"}),add)})}
function addAI(){Z.sheet("Tambah AI",c=>Z.aiForm(()=>{c();Z.toast("AI ditambahkan","check");Z.render()}))}
function adminOld(){Z.sheet("Panel Admin",c=>{const b=h("div",{}),nm=h("input",{value:S.cfg.name,placeholder:"Nama aplikasi"}),lg=h("input",{value:S.cfg.logo.startsWith("data:")?"":S.cfg.logo,placeholder:"Logo: huruf"}),fl=h("input",{type:"file",accept:"image/*"}),np=h("input",{type:"password",placeholder:"Password baru admin (min. 6)"}),ou=h("input",{value:S.cfg.otpUrl||"",placeholder:"URL pengirim OTP (opsional)",inputmode:"url"}),otg=h("select",{},h("option",{value:"1"},"OTP wajib saat login"),h("option",{value:"0"},"OTP dimatikan"));otg.value=S.cfg.otp===false?"0":"1";
  fl.onchange=e=>{const f=e.target.files[0];if(!f||f.size>300000){Z.toast("Gambar maks. 300 KB");return}const r=new FileReader();r.onload=()=>{S.cfg.logo=r.result;Z.save();Z.toast("Logo diganti")};r.readAsDataURL(f)};
  b.append(h("b",{},"Branding"),nm,lg,h("p",{c:"mu",style:"margin:0"},"atau unggah gambar logo:"),fl,h("hr"),h("b",{},"Pengiriman OTP"),otg,ou,h("p",{c:"mu",style:"margin:0"},"Kosong = mode demo (kode tampil di layar). Isi dengan endpoint server/WhatsApp/email milikmu yang menerima POST JSON {to,type,code,message}."),h("div",{c:"row"},h("button",{c:"grow",onclick:()=>{S.cfg.name=nm.value.trim()||"ZEROX AI (STUDY VER)";S.cfg.otpUrl=ou.value.trim();S.cfg.otp=otg.value==="1";if(lg.value.trim())S.cfg.logo=lg.value.trim();Z.save();c();Z.render()}},"Simpan branding")),
    h("hr"),h("b",{},"Akun admin"),np,h("div",{c:"row"},h("button",{c:"grow",onclick:async()=>{if(np.value.length<6){Z.toast("Min. 6 karakter");return}Z.me().h=await Z.sha(np.value);Z.save();np.value="";Z.toast("Password diganti","check")}},"Ganti password")),
    h("hr"),h("b",{},"AI & API key"),h("p",{c:"mu",style:"margin:4px 0"},S.ais.length+" AI terdaftar. Tambah key Gemini, ChatGPT, Claude, dan lainnya."),h("button",{c:"blk",onclick:()=>{c();setTimeout(aiManager,260)}},ic("spark"),"Kelola AI & API key"),
    h("hr"),h("b",{},"Pengguna"),...S.users.map(u=>h("div",{c:"row sb"},h("span",{},u.u+(u.role==="owner"?" (admin)":"")),u.role==="owner"?"":h("button",{c:"g sm",onclick:()=>{S.users=S.users.filter(y=>y!==u);Z.save();c();admin()}},ic("trash")))));
  return b})}

/* ===== BOOT ===== */
Z.boot=async()=>{
  await Z.load();
  S.notes.forEach(Z.fix);
  const unlock=()=>{Sfx.init();document.removeEventListener("pointerdown",unlock,true)};document.addEventListener("pointerdown",unlock,true);
  document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("button,.opt,.li,.tile,.chip.pro");if(!b||b.disabled||b.closest(".qo,.rt,.dl,.tg,.fc"))return;if(b.matches("nav button"))return;Sfx.play("tap")},true);
  /* tombol back Android */
  const back=()=>{if(Z.pop())return;if(curNote){curNote=null;Sfx.play("back");Z.render();return}if(view!=="home"){view="home";Sfx.play("back");Z.render();return}
    if(Date.now()-(back.t||0)<2000){try{window.Capacitor.Plugins.App.exitApp()}catch(e){}}else{back.t=Date.now();Z.toast("Tekan sekali lagi untuk keluar")}};
  try{window.Capacitor.Plugins.App.addListener("backButton",back)}catch(e){}
  Z.theme();Z.render();
  if(Z.mark)Z.mark.init();
};
})();
