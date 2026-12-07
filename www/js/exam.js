/* Ujian: simulasi ujian + prediksi soal */
(function(){
const{h,S,ic}=Z;
let sel=[],ed="campuran",en=10,et=20;
Z.examView=function(m){
  m.classList.add("one");const mine=S.notes.filter(n=>n.o===S.sess);
  m.append(h("div",{c:"row sb",style:"margin:6px 0 10px"},h("h1",{},"Ujian")));
  if(!mine.length){m.append(h("div",{c:"card cen"},Z.mas(80,"think"),h("p",{c:"mu"},"Buat pelajaran dulu di Beranda, lalu uji kemampuanmu di sini.")));return}
  sel=sel.filter(n=>mine.includes(n));if(!sel.length)sel=[mine[0]];
  const card=h("div",{c:"card"}),draw=()=>{card.textContent="";
    card.append(h("h3",{},"Simulasi ujian"),h("p",{c:"mu"},"Pilih materi yang akan diujikan."),h("div",{c:"chips",style:"margin-top:0"},...mine.map(n=>h("span",{c:"opt"+(sel.includes(n)?" on":""),onclick:()=>{Sfx.play("sel");const i=sel.indexOf(n);if(i>=0){if(sel.length>1)sel.splice(i,1)}else if(sel.length<5)sel.push(n);else Z.toast("Maksimal 5 materi");draw()}},n.title.length>26?n.title.slice(0,26)+"…":n.title))));
    card.append(h("p",{c:"mu",style:"margin:14px 0 0"},"Tingkat kesulitan"),h("div",{c:"dl"},...Object.entries(Z.DIFF).map(([k,d])=>h("button",{c:ed===k?"on":"",style:`--c:${d.c}`,onclick:()=>{Sfx.play("sel");ed=k;draw()}},h("span",{c:"lvl"},...[1,2,3].map(i=>h("i",{c:i<=d.n?"on":""}))),d.l,h("small",{},"x"+d.x)))));
    card.append(h("div",{c:"grid"},h("div",{},h("p",{c:"mu",style:"margin:6px 0 0"},"Jumlah soal"),h("div",{c:"seg"},...[10,15,20].map(x=>h("button",{c:en===x?"on":"",onclick:()=>{Sfx.play("sel");en=x;draw()}},x)))),h("div",{},h("p",{c:"mu",style:"margin:6px 0 0"},"Waktu (menit)"),h("div",{c:"seg"},...[10,20,30,0].map(x=>h("button",{c:et===x?"on":"",onclick:()=>{Sfx.play("sel");et=x;draw()}},x||"Bebas"))))));
    card.append(h("button",{c:"blk lg",onclick:start},ic("exam"),"Mulai ujian"))};
  draw();m.append(card);
  /* prediksi */
  const ps=h("select",{},...mine.map((n,i)=>h("option",{value:i},n.title)));
  m.append(h("div",{c:"card"},h("h3",{},"Prediksi soal ujian"),h("p",{c:"mu"},Z.ai()+" menebak soal yang paling mungkin keluar beserta kunci jawabannya."),ps,h("button",{c:"blk",onclick:()=>predict(mine[+ps.value])},ic("bulb"),"Prediksi soal")));
  const hs=(S.exams||[]).filter(e=>e.o===S.sess).slice(0,6);
  if(hs.length)m.append(h("div",{c:"card"},h("h3",{},"Riwayat ujian"),...hs.map(e=>h("div",{c:"ms"},h("div",{c:"ring",style:`--p:${e.p};width:46px;height:46px`},h("span",{style:"width:36px;height:36px;font-size:.75rem"},e.p)),h("div",{c:"grow"},h("b",{},e.title),h("div",{c:"mu"},e.s+"/"+e.t+" · "+Z.DIFF[e.d].l+" · "+Z.ago(e.at)))))));
};
async function start(){
  const per=Math.floor(11000/sel.length),txt=sel.map(n=>"### "+n.title+"\n"+n.text.slice(0,per)).join("\n\n");
  const F=Z.full(h("div",{c:"body",style:"display:grid;place-items:center;text-align:center"},h("div",{},Z.mas(100,"think"),h("h2",{style:"margin:12px 0 4px"},"Menyiapkan ujian"),h("p",{c:"mu"},en+" soal · "+Z.DIFF[ed].l),h("div",{c:"skl"}),h("div",{c:"skl",style:"width:60%;margin:12px auto"}))));
  try{const qs=await Z.genQuiz(txt,ed,en,sel.map(n=>n.title).join(", "));F.close();run(qs)}
  catch(e){F.close();Sfx.play("no");Z.sheet("Gagal",c=>h("div",{c:"cen"},Z.mas(70,"sad"),h("p",{},e.message),h("div",{c:"row"},h("button",{c:"grow",onclick:c},"Tutup"))))}
}
function run(qs){
  const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
  const ans=new Array(qs.length).fill(-1);let k=0,left=et*60,tid=null,done=false;const D=Z.DIFF[ed];
  const bar=h("i",{style:"width:0"}),body=h("div",{c:"body"}),ft=h("div",{c:"ft"}),clock=h("span",{c:"chip"},ic("clock",14),et?fmt(left):"Bebas");
  const hp=h("div",{c:"hp"},h("button",{c:"g ic",onclick:()=>Z.confirm("Keluar dari ujian? Jawaban tidak disimpan.",()=>F.close(),"Keluar"),"aria-label":"Tutup"},ic("x")),h("div",{c:"bar grow"},bar),clock);
  const F=Z.full([hp,body,ft],{onclose:()=>clearInterval(tid)});
  if(et)tid=setInterval(()=>{left--;clock.lastChild.textContent=fmt(left);clock.style.color=left<60?"var(--no)":"";if(left===60)Sfx.play("alarm");if(left<=10&&left>0)Sfx.play("tick");if(left<=0){clearInterval(tid);Z.toast("Waktu habis");submit()}},1000);
  const grid=()=>Z.sheet("Navigasi soal",c=>h("div",{c:"grid4",style:"grid-template-columns:repeat(5,1fr)"},...qs.map((q,i)=>h("button",{c:ans[i]>=0?"":"g",style:i===k?"outline:3px solid var(--tx)":"",onclick:()=>{c();k=i;draw()}},i+1))));
  const draw=()=>{if(done)return;body.textContent="";ft.textContent="";Z.swap(body);bar.style.width=(ans.filter(a=>a>=0).length)/qs.length*100+"%";const q=qs[k];
    body.append(h("div",{c:"tch"},h("div",{c:"row sb",style:"margin:0"},h("span",{c:"mu"},"Soal "+(k+1)+" dari "+qs.length),h("button",{c:"t sm",onclick:grid},ic("more",16),"Navigasi")),h("div",{c:"qq"},q.q)));
    const bx=h("div",{});q.o.forEach((t,j)=>bx.append(h("button",{c:"qo"+(ans[k]===j?" sel":""),onclick:()=>{ans[k]=j;Sfx.play("sel");[...bx.children].forEach((b,x)=>b.classList.toggle("sel",x===j));bar.style.width=(ans.filter(a=>a>=0).length)/qs.length*100+"%"}},h("span",{c:"lt"},"ABCD"[j]||j+1),t)));body.append(bx);
    const last=k===qs.length-1;ft.append(h("div",{c:"row nw",style:"margin:0"},h("button",{c:"g ic lg",disabled:k===0,onclick:()=>{Sfx.play("back");k--;draw()},"aria-label":"Sebelumnya"},ic("cl")),last?h("button",{c:"grow lg",onclick:()=>{const un=ans.filter(a=>a<0).length;if(un)Z.confirm(un+" soal belum dijawab. Kumpulkan sekarang?",submit,"Kumpulkan",false);else submit()}},"Kumpulkan"):h("button",{c:"grow lg",onclick:()=>{Sfx.play("nav");k++;draw()}},"Lanjut")))};
  const submit=()=>{if(done)return;done=true;clearInterval(tid);const s=ans.filter((a,i)=>a===qs[i].c).length,p=Math.round(s/qs.length*100);
    S.exams=S.exams||[];S.exams.unshift({o:S.sess,at:Date.now(),s,t:qs.length,p,d:ed,title:sel.map(n=>n.title).join(", ").slice(0,40)});S.exams=S.exams.slice(0,40);
    S.qa=(S.qa||0)+qs.length;S.qc=(S.qc||0)+s;Z.xp(Math.round(p/100*40*D.x)+10,true);Z.badge();Z.save();Sfx.play(p>=60?"done":"fail");if(p>=80)Z.confetti();
    body.textContent="";ft.textContent="";bar.style.width="100%";
    const tp={};qs.forEach((q,i)=>{const t=q.t||"Umum";(tp[t]=tp[t]||{s:0,t:0});tp[t].t++;if(ans[i]===q.c)tp[t].s++});
    body.append(h("div",{c:"cen"},Z.mas(100,p>=60?"happy":"think"),h("div",{c:"score"},p),h("h2",{},p>=85?"Luar biasa, "+Z.N()+"!":p>=70?"Bagus, hampir sempurna":p>=50?"Cukup, masih bisa naik":"Ayo belajar lagi, kamu pasti bisa"),h("p",{c:"mu"},s+" dari "+qs.length+" soal benar")));
    body.append(h("h3",{style:"margin:18px 0 8px"},"Per topik"),...Object.entries(tp).map(([t,v])=>{const q=Math.round(v.s/v.t*100);return h("div",{style:"margin:10px 0"},h("div",{c:"row sb",style:"margin:0 0 4px"},h("span",{},t),h("b",{style:`color:${q>=70?"var(--ok)":q>=40?"var(--wa)":"var(--no)"}`},q+"%")),h("div",{c:"bar"+(q>=70?" ok":"")},h("i",{style:`width:${q}%`})))}));
    body.append(h("h3",{style:"margin:18px 0 8px"},"Pembahasan"),...qs.map((q,i)=>{const ok=ans[i]===q.c;return h("div",{c:"tile",style:`margin:8px 0;cursor:default;border-color:${ok?"var(--ok)":"var(--no)"}`},h("b",{},(i+1)+". "+q.q),h("div",{style:"color:var(--ok);margin-top:4px"},"Jawaban: "+q.o[q.c]),!ok?h("div",{style:"color:var(--no)"},ans[i]<0?"Tidak dijawab":"Jawabanmu: "+q.o[ans[i]]):"",q.e?h("div",{c:"mu"},q.e):"")}));
    ft.append(h("div",{c:"row",style:"margin:0"},h("button",{c:"grow lg",onclick:()=>{F.close();start()}},"Ujian baru"),h("button",{c:"g grow lg",onclick:()=>{F.close();Z.render()}},"Selesai")))};
  draw();
}
async function predict(n){
  const F=Z.full(h("div",{c:"body",style:"display:grid;place-items:center;text-align:center"},h("div",{},Z.mas(100,"think"),h("h2",{style:"margin:12px 0 4px"},Z.ai()+" menebak soal ujian…"),h("div",{c:"skl"}))));
  try{const j=await Z.askJ('Prediksi 8 soal yang paling mungkin keluar di ujian dari MATERI berikut (campur pilihan ganda dan esai singkat), urut dari yang paling mungkin. Balas HANYA JSON: [{"q":"soal","a":"kunci jawaban ringkas","w":"alasan kenapa sering keluar","p":peluangPersen}]\nMATERI:\n'+n.text.slice(0,10000),{max:5000});
    const L=(Array.isArray(j)?j:j.qs||[]).filter(x=>x&&x.q);if(!L.length)throw new Error("Prediksi kosong. Coba lagi.");F.close();Sfx.play("done");
    const body=h("div",{c:"body"},h("h2",{style:"margin:6px 0"},"Prediksi soal"),h("p",{c:"mu"},n.title+" · ini perkiraan, tetap pelajari seluruh materi."),...L.map((x,i)=>{const a=h("div",{c:"hide",style:"margin-top:8px"},h("div",{style:"color:var(--ok);font-weight:650"},"Kunci: "+x.a),x.w?h("div",{c:"mu"},x.w):"");
      return h("div",{c:"tile",style:"margin:10px 0"},h("div",{c:"row sb nw",style:"margin:0"},h("b",{},(i+1)+". "+x.q),x.p?h("span",{c:"chip lv"},Math.round(x.p)+"%"):""),a,h("button",{c:"t sm",style:"margin-top:4px",onclick:e=>{a.classList.toggle("hide");Sfx.play("flip");e.currentTarget.textContent=a.classList.contains("hide")?"Lihat kunci":"Sembunyikan"}},"Lihat kunci"))}));
    const G=Z.full([h("div",{c:"hp"},h("button",{c:"g ic",onclick:()=>G.close(),"aria-label":"Tutup"},ic("x")),h("b",{},"Prediksi soal")),body])}
  catch(e){F.close();Sfx.play("no");Z.sheet("Gagal",c=>h("div",{c:"cen"},Z.mas(70,"sad"),h("p",{},e.message),h("div",{c:"row"},h("button",{c:"grow",onclick:c},"Tutup"))))}
}
})();
