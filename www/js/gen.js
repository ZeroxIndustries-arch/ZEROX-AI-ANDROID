/* Generator: ekstraksi sumber, pembuatan pelajaran, kuis, flashcard, mindmap, podcast */
(function(){
const{h,S,ic}=Z;
const MAXT=24000;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
Z.shuffle=shuffle;

/* ----- unzip mini (docx/pptx/xlsx) ----- */
async function unzip(buf){const dv=new DataView(buf),u8=new Uint8Array(buf);let e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("Berkas rusak");
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ent={};
  for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    ent[new TextDecoder().decode(u8.subarray(p+46,p+46+nl))]={meth,cs,lo};p+=46+nl+xl+cl}
  return{names:Object.keys(ent),get:async nm=>{const f=ent[nm];if(!f)return"";const ln=dv.getUint16(f.lo+26,true),lx=dv.getUint16(f.lo+28,true),st=f.lo+30+ln+lx,d=u8.subarray(st,st+f.cs);
    if(f.meth===0)return new TextDecoder().decode(d);const ds=new DecompressionStream("deflate-raw"),w=ds.writable.getWriter();w.write(d);w.close();return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer())}}}
const ent=s=>s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&");
async function office(file){const z=await unzip(await file.arrayBuffer()),ext=file.name.split(".").pop().toLowerCase();let out="";
  if(ext==="docx"){out=ent((await z.get("word/document.xml")).replace(/<\/w:p>/g,"\n").replace(/<w:tab\/>/g,"\t").replace(/<[^>]+>/g,""))}
  else if(ext==="pptx"){const sl=z.names.filter(x=>/^ppt\/slides\/slide\d+\.xml$/.test(x)).sort((a,b)=>parseInt(a.match(/\d+/g).pop())-parseInt(b.match(/\d+/g).pop()));
    for(let i=0;i<sl.length;i++){const x=await z.get(sl[i]);out+=`Slide ${i+1}:\n`+ent(x.replace(/<\/a:p>/g,"\n").replace(/<[^>]+>/g,""))+"\n"}}
  else if(ext==="xlsx"){const ss=await z.get("xl/sharedStrings.xml");out=ent(ss.replace(/<\/si>/g,"\n").replace(/<[^>]+>/g,""))}
  return out.replace(/\n{3,}/g,"\n\n").trim()}
const b64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(",")[1]);r.onerror=()=>rej(new Error("Gagal membaca berkas"));r.readAsDataURL(f)});
const MIME={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",heic:"image/heic",mp3:"audio/mp3",wav:"audio/wav",m4a:"audio/mp4",aac:"audio/aac",ogg:"audio/ogg",flac:"audio/flac",mp4:"video/mp4",mov:"video/quicktime",webm:"video/webm",mkv:"video/webm"};
const kindOf=e=>e==="pdf"?"pdf":/png|jpe?g|webp|gif|heic/.test(e)?"img":/mp3|wav|m4a|aac|ogg|flac/.test(e)?"audio":/mp4|mov|webm|mkv/.test(e)?"video":/docx|pptx|xlsx/.test(e)?"doc":"text";
Z.kindOf=kindOf;
Z.KIND={text:["paste","Teks"],pdf:["file","PDF"],img:["img","Gambar"],audio:["mic","Audio"],video:["yt","Video"],yt:["yt","YouTube"],doc:["file","Dokumen"],topic:["bulb","Topik"],rec:["mic","Rekaman"]};

/* ambil teks dari satu sumber; item: {file}|{text}|{yt}|{blob} */
async function toText(it,say){
  if(it.text!=null)return{text:it.text,kind:"text",title:it.title};
  if(it.yt){say("Membaca video YouTube…");const t=await Z.callAI("Tuliskan isi video ini secara lengkap dan runtut sebagai teks: poin penting, penjelasan, rumus/istilah, dan contoh. Tanpa komentar pembuka.",{parts:[{uri:it.yt,mime:"video/mp4"}],max:8192});return{text:t,kind:"yt",title:it.yt.replace(/^https?:\/\/(www\.)?/,"").slice(0,40)}}
  const f=it.file||it.blob,name=f.name||"rekaman.webm",ext=name.split(".").pop().toLowerCase(),k=it.blob?"rec":kindOf(ext);
  if(k==="text")return{text:await f.text(),kind:"text",title:name.replace(/\.\w+$/,"")};
  if(k==="doc"){say("Membaca dokumen…");const t=await office(f);if(t.length<30)throw new Error("Tidak ada teks di dokumen ini.");return{text:t,kind:"doc",title:name.replace(/\.\w+$/,"")}}
  if(f.size>19*1024*1024)throw new Error("Berkas terlalu besar (maks. 19 MB). Potong atau kompres dulu.");
  const mime=f.type||MIME[ext]||"application/octet-stream";const data=await b64(f);
  say(k==="audio"||k==="rec"||k==="video"?"Mentranskrip audio…":k==="img"?"Membaca gambar…":"Membaca PDF…");
  const pr=k==="img"?"Salin seluruh teks, rumus, tabel, dan isi diagram pada gambar ini sebagai teks runtut. Jika tidak ada teks, jelaskan isinya dengan rinci. Tanpa komentar pembuka.":k==="pdf"?"Salin seluruh isi dokumen ini sebagai teks runtut, pertahankan judul dan urutan. Tanpa komentar pembuka.":"Transkripsikan semua ucapan pada rekaman ini, lalu rapikan menjadi teks runtut berparagraf. Tanpa komentar pembuka.";
  const t=await Z.callAI(pr,{parts:[{mime:k==="rec"?(mime.split(";")[0]||"audio/webm"):mime,data}],max:8192});return{text:t,kind:k,title:name.replace(/\.\w+$/,"")}}

Z.toText=toText;
Z.b64=b64;
/* ----- BANGUN PELAJARAN ----- */
Z.build=async function(items,opt={}){
  const steps=["Membaca sumber","Menyusun bab dan istilah","Menyiapkan pelajaran"];let cur=0;
  const list=h("div",{c:"cen"}),msg=h("p",{c:"mu"},"");
  const draw=()=>{list.textContent="";steps.forEach((s,i)=>list.append(h("div",{c:"stp "+(i<cur?"d":i===cur?"on":""),style:"justify-content:center"},i<cur?ic("check"):i===cur?h("span",{c:"spin",style:"width:16px;height:16px;border-width:2px"}):"",s)))};draw();
  const F=Z.full(h("div",{c:"body",style:"display:grid;place-items:center;text-align:center"},h("div",{},Z.mas(110,"think"),h("h2",{style:"margin:14px 0 4px"},Z.ai()+" lagi menyiapkan pelajaranmu"),h("p",{c:"mu"},"Biasanya 30 detik sampai 2 menit"),list,msg)));
  try{
    let title="",kind="text";const N=items.length,texts=[],fails=[],bud=Math.max(1500,Math.floor(MAXT/N));let done=0,nx=0;
    const worker=async()=>{while(nx<N){const my=nx++,it=items[my],nm=(it.file&&it.file.name)||it.yt||"sumber "+(my+1);
      try{const r=await toText(it,m=>msg.textContent=(N>1?`File ${Math.min(done+1,N)} dari ${N} · `:"")+m);texts[my]=(N>1?`### ${r.title||nm}\n`:"")+r.text.slice(0,N>1?bud:MAXT);if(!title){title=r.title;kind=N>1?"doc":r.kind}}
      catch(e){fails.push(nm+": "+e.message)}done++}};
    await Promise.all([...Array(Math.min(3,N))].map(worker));
    if(N>1&&title)title=title+" +"+(N-1)+" file";
    const okT=texts.filter(Boolean);if(!okT.length)throw new Error(fails[0]||"Tidak ada materi yang bisa dibaca.");
    if(fails.length)setTimeout(()=>Z.toast(fails.length+" file dilewati: "+fails[0].slice(0,70)),1200);
    texts.length=0;texts.push(...okT);
    let text=texts.join("\n\n").trim();
    if(text.length<20)throw new Error("Materi terlalu pendek.");
    if(opt.topic||(text.length<90&&!/\n/.test(text))){msg.textContent="Menulis materi tentang topik ini…";kind="topic";title=title||text;
      text=await Z.callAI(Z.SYS+"Tulis materi belajar yang lengkap, akurat, dan runtut (sekitar 600 kata) tentang topik berikut, dengan bagian-bagian jelas, definisi, contoh, dan hal yang sering keliru. Teks biasa.\nTOPIK: "+text,{max:4096})}
    text=text.slice(0,MAXT);cur=1;draw();msg.textContent="";
    const nch=Math.min(8,Math.max(3,Math.round(text.length/1400)+3));
    const j=await Z.askJ(`Ubah MATERI menjadi pelajaran terstruktur berbahasa Indonesia. Balas HANYA JSON:
{"title":"judul singkat maks 6 kata","desc":"1 kalimat tentang isi","ch":[{"t":"judul bab","md":"isi bab"}],"terms":[{"t":"istilah","d":"definisi singkat"}]}
Aturan: tepat ${nch} bab berurutan dan logis; "md" tiap bab 90-160 kata dengan paragraf pendek, daftar berawalan "- " bila cocok, **tebal** untuk istilah kunci, dan ditutup satu baris "> Inti: ..."; 6-10 istilah. Sesuaikan gaya bahasa dengan profil murid.
MATERI:
`+text,{max:8192});
    if(!j||!Array.isArray(j.ch)||!j.ch.length)throw new Error("Pelajaran gagal disusun. Coba lagi.");
    cur=2;draw();
    const n={id:Date.now(),o:S.sess,title:(opt.title||j.title||title||"Tanpa judul").slice(0,60),desc:j.desc||"",text,kind,t0:Date.now(),t1:Date.now(),folder:opt.folder||"",ch:j.ch.map(c=>({t:c.t,md:c.md,done:false})),terms:j.terms||[],fcs:[],qz:{},qres:{},chat:[],style:"biasa"};
    S.notes.unshift(n);Z.save();Z.xp(5,true);Z.mis("note");
    await new Promise(r=>setTimeout(r,500));F.close();Sfx.play("done");Z.openNote(n);return n;
  }catch(e){F.close();Sfx.play("no");Z.sheet("Gagal membuat pelajaran",c=>h("div",{},h("div",{c:"cen"},Z.mas(80,"sad")),h("p",{},e.message||"Terjadi kesalahan."),h("div",{c:"row"},h("button",{c:"grow",onclick:c},"Tutup"))))}
};

/* ----- LESSON (langkah demi langkah) ----- */
Z.genLesson=async(n,i)=>{const c=n.ch[i],P=Z.persona(),N=P.steps;
  const j=await Z.askJ(`Buat pelajaran interaktif untuk BAB berikut, tepat ${N} langkah, berbahasa Indonesia. Balas HANYA JSON array. Dua jenis langkah:
{"k":"t","h":"judul pendek","b":"penjelasan 2-4 kalimat, **tebal** untuk istilah kunci"}
{"k":"q","q":"pertanyaan","o":["A","B","C","D"],"c":indeksBenar,"e":"penjelasan singkat kenapa benar"}
Mulai dengan langkah "t", sisipkan satu "q" setiap 1-2 langkah "t", dan akhiri dengan "q". Soal harus bisa dijawab dari BAB. Tingkat kesulitan soal: ${P.diff}.
BAB: ${c.t}
${c.md}
MATERI PENDUKUNG:
${n.text.slice(0,5000)}`,{max:6000});
  const L=(Array.isArray(j)?j:j.steps||[]).filter(s=>s&&(s.k==="t"||(s.k==="q"&&Array.isArray(s.o)&&s.o.length>=2)));
  if(L.length<3)throw new Error("Pelajaran gagal dibuat. Coba lagi.");
  L.forEach(s=>{if(s.k==="q"){const ok=s.o[s.c|0];const o=shuffle(s.o);s.o=o;s.c=o.indexOf(ok)}});
  return L};

/* ----- KUIS ----- */
Z.DIFF={mudah:{l:"Mudah",c:"#16a34a",n:1,x:1,d:"mengingat definisi dan fakta dasar; pilihan salah jelas berbeda"},sedang:{l:"Sedang",c:"#f59e0b",n:2,x:1.5,d:"memahami dan menerapkan konsep pada contoh; pilihan salah cukup menjebak"},sulit:{l:"Sulit",c:"#dc2626",n:3,x:2,d:"menganalisis, membandingkan, dan bernalar tingkat tinggi (HOTS); pilihan salah sangat mirip"},campuran:{l:"Campuran",c:"#7c3aed",n:2,x:1.5,d:"campuran 40% mudah, 40% sedang, 20% sulit"}};
Z.genQuiz=async(texts,diff,N,tag)=>{const D=Z.DIFF[diff];
  const j=await Z.askJ(`Buat ${N} soal pilihan ganda berbahasa Indonesia. Tingkat: ${D.l} (${D.d}). Balas HANYA JSON array: [{"q":"..","o":["A","B","C","D"],"c":indeksBenar,"e":"penjelasan singkat","t":"nama bab/topik","d":"mudah|sedang|sulit"}]. Variasikan posisi jawaban benar, jangan ulangi soal.
MATERI:
`+texts,{max:8000});
  const L=(Array.isArray(j)?j:j.qs||[]).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>=2&&q.c>=0&&q.c<q.o.length);
  if(L.length<2)throw new Error("Soal gagal dibuat. Coba lagi.");
  return L.map(q=>{const ok=q.o[q.c],o=shuffle(q.o);return{q:q.q,o,c:o.indexOf(ok),e:q.e||"",t:q.t||tag||"",d:q.d||diff}})};
/* ----- FLASHCARD ----- */
Z.genCards=async(n,N=12)=>{const j=await Z.askJ(`Buat ${N} flashcard (pertanyaan singkat dan jawaban ringkas) dari MATERI. Balas HANYA JSON: [{"q":"..","a":".."}]. Fokus pada istilah, definisi, rumus, tanggal, dan konsep kunci.\nMATERI:\n`+n.text,{max:5000});
  return(Array.isArray(j)?j:j.cards||[]).filter(c=>c&&c.q&&c.a).map(c=>({q:c.q,a:c.a,ease:2.5,iv:0,reps:0,due:0}))};
/* ----- MINDMAP ----- */
Z.genMap=async n=>{const j=await Z.askJ('Buat peta konsep dari MATERI. Balas HANYA JSON: {"t":"topik utama","k":[{"t":"cabang","k":[{"t":"sub","k":["detail","detail"]}]}]}. 4-6 cabang, tiap cabang 2-4 sub, label singkat (maks 7 kata), kedalaman maks 3 tingkat.\nMATERI:\n'+n.text,{max:4000});
  if(!j||!Array.isArray(j.k))throw new Error("Peta konsep gagal dibuat.");return j};
/* ----- PODCAST ----- */
Z.genPod=async n=>{const j=await Z.askJ('Tulis naskah podcast santai berbahasa Indonesia antara dua pembawa, A ('+Z.ai()+', pemandu) dan B (Mia, penanya), yang menjelaskan MATERI dengan mudah. 14-18 giliran, tiap giliran 1-3 kalimat, tanpa emoji. Balas HANYA JSON: [{"s":"A","t":".."},{"s":"B","t":".."}]\nMATERI:\n'+n.text.slice(0,8000),{max:4000});
  const L=(Array.isArray(j)?j:j.lines||[]).filter(x=>x&&x.t);if(L.length<4)throw new Error("Naskah gagal dibuat.");return L};
/* versi bab */
Z.rewriteCh=async(n,i,mode)=>{const c=n.ch[i];return Z.callAI(Z.SYS+(mode==="simpel"?"Tulis ulang BAB ini dengan sangat sederhana, seperti menjelaskan ke anak SD: kalimat pendek, analogi sehari-hari, tanpa istilah sulit.":"Tulis ulang BAB ini lebih mendalam dan rinci: tambahkan alasan di balik konsep, contoh penerapan, dan kesalahan umum.")+" Pertahankan format (paragraf pendek, daftar '- ', **tebal**, baris '> Inti: ...').\nBAB: "+c.t+"\n"+c.md+"\nMATERI:\n"+n.text.slice(0,4000),{max:3000})};

/* migrasi catatan lama */
Z.fix=n=>{if(!n.ch){n.ch=[{t:"Ringkasan",md:n.sum||n.text.slice(0,700),done:false}]}
  if(!n.fcs)n.fcs=(n.fc||[]).map(c=>({q:c.q,a:c.a,ease:2.5,iv:0,reps:0,due:0}));
  if(!n.qz||Array.isArray(n.qz))n.qz={};if(!n.qres)n.qres={};if(!n.terms)n.terms=n.gl?n.gl.map(g=>({t:g.t,d:g.d})):[];if(!n.chat)n.chat=[];if(!n.t0)n.t0=n.id;if(!n.t1)n.t1=n.id;if(!n.kind)n.kind="text";if(n.folder==null)n.folder="";return n};
})();
