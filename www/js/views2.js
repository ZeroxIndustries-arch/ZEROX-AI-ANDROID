/* Halaman pelajaran: catatan, belajar langkah demi langkah, mindmap, kuis, flashcard, tanya AI, podcast */
(function(){
const{h,S,ic,$}=Z;const V=Z.V;
const busy=(P,msg)=>{P.textContent="";P.append(h("div",{c:"cen",style:"padding:18px 0"},Z.mas(72,"think"),h("p",{c:"mu"},msg||Z.ai()+" lagi bekerja…"),h("div",{c:"skl"}),h("div",{c:"skl",style:"width:70%;margin:12px auto"}),h("div",{c:"skl",style:"width:85%;margin:12px auto"})))};
const fail=(P,e,retry)=>{P.textContent="";Sfx.play("no");P.append(h("div",{c:"cen",style:"padding:14px 0"},Z.mas(72,"sad"),h("p",{c:"er",style:"min-height:0"},e.message),h("button",{onclick:retry},ic("refresh"),"Coba lagi")))};
const speak=(t,rate)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(Z.plain(t));u.lang="id-ID";u.rate=rate||Z.persona().tts||1;speechSynthesis.speak(u)}catch(e){Z.toast("Suara bacaan tidak didukung di perangkat ini")}};
Z.stopTTS=()=>{try{speechSynthesis.cancel()}catch(e){}};
const TABS=[["note","file","Catatan"],["map","map","Mindmap"],["quiz","target","Kuis"],["cards","cards","Flashcard"],["src","folder","Sumber"],["ask","chat","Tanya AI","Baru"],["pod","phones","Podcast","Baru"]];

Z.noteView=function(m){
  m.classList.add("one");const n=V.note;Z.stopTTS();
  const P=h("div",{});
  const tabs=h("div",{c:"tabs"},...TABS.map(([k,i,t,nw])=>h("button",{c:V.tab===k?"on":"","data-k":k,onclick:e=>{if(V.tab===k)return;Sfx.play("nav");Z.stopTTS();V.tab=k;[...tabs.children].forEach(b=>b.classList.toggle("on",b.dataset.k===k));show()}},ic(i,16),t,nw?h("span",{c:"nw"},nw):"")));
  m.append(h("h1",{style:"margin:4px 0 2px"},n.title),n.desc?h("p",{c:"mu",style:"margin:0 0 4px"},n.desc):"",tabs,P);
  let first=true;const show=()=>{P.textContent="";({note:tNote,map:tMap,quiz:tQuiz,cards:tCards,src:tSrc,ask:tAsk,pod:tPod})[V.tab](P,n);if(!first){P.classList.remove("enter");void P.offsetWidth;P.classList.add("enter");Z.animBars(P)}first=false};
  show();
};

/* ===== CATATAN ===== */
function tNote(P,n){
  const done=n.ch.filter(c=>c.done).length,pc=Math.round(done/n.ch.length*100),nx=n.ch.findIndex(c=>!c.done);
  P.append(h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0"},h("b",{},pc>=100?"Semua bab selesai":"Progres belajar"),h("span",{c:"mu"},done+" dari "+n.ch.length+" bab")),h("div",{c:"bar"+(pc>=100?" ok":""),style:"margin:10px 0"},h("i",{style:`width:${pc}%`})),
    h("button",{c:"blk lg",onclick:()=>lesson(n,nx<0?0:nx)},ic("play"),pc>=100?"Ulangi dari awal":done?"Lanjut: "+n.ch[nx].t:"Mulai belajar"),nx>=0&&done?h("p",{c:"mu",style:"margin:8px 0 0"},"Selanjutnya: "+n.ch[nx].t):""));
  const lst=h("div",{c:"card"},h("h3",{},"Daftar bab"),h("div",{c:"mu"},done+" dari "+n.ch.length+" selesai"));
  n.ch.forEach((c,i)=>lst.append(h("div",{c:"chrow"},h("div",{c:"chn"+(c.done?" d":"")},c.done?ic("check",16):i+1),h("div",{c:"grow"},h("b",{},c.t),h("div",{c:"mu"},"Bab "+(i+1))),h("button",{c:"sm"+(c.done?" g":""),onclick:()=>lesson(n,i)},c.done?"Ulangi":"Mulai"))));
  P.append(lst);
  /* bacaan + gaya penjelasan */
  const sty=n.style||"biasa",box=h("div",{});
  const seg=h("div",{c:"seg"},...[["biasa","Biasa"],["simpel","Simpel"],["detail","Detail"]].map(([k,t])=>h("button",{c:sty===k?"on":"",onclick:()=>{n.style=k;Z.save();Sfx.play("sel");[...seg.children].forEach((b,i)=>b.classList.toggle("on",["biasa","simpel","detail"][i]===k));read()}},t)));
  const read=async()=>{box.textContent="";const k=n.style||"biasa";
    const miss=n.ch.map((c,i)=>i).filter(i=>k!=="biasa"&&!(n.ch[i].alt&&n.ch[i].alt[k]));
    if(miss.length){busy(box,Z.ai()+" menulis ulang versi "+k+"…");try{for(const i of miss){const t=await Z.rewriteCh(n,i,k);(n.ch[i].alt=n.ch[i].alt||{})[k]=t;Z.save()}}catch(e){fail(box,e,read);return}box.textContent=""}
    n.ch.forEach((c,i)=>{box.append(h("h3",{style:"margin:18px 0 4px"},(i+1)+". "+c.t),Z.mdEl(k==="biasa"?c.md:c.alt[k]))});
    if(n.terms&&n.terms.length)box.append(h("h3",{style:"margin:22px 0 8px"},"Istilah penting"),...n.terms.map(g=>h("div",{c:"tile",style:"margin:8px 0;cursor:default"},h("b",{},g.t),h("div",{c:"mu"},g.d))))};
  P.append(h("div",{c:"card"},h("div",{c:"row sb",style:"margin:0 0 4px"},h("h3",{},"Catatan"),h("div",{c:"row",style:"margin:0"},
    h("button",{c:"g sm",onclick:()=>speak(n.ch.map(c=>c.t+". "+(n.style&&n.style!=="biasa"&&c.alt&&c.alt[n.style]||c.md)).join("\n"))},ic("vol",16),"Baca"),
    h("button",{c:"g sm",onclick:()=>{const t=n.title+"\n\n"+n.ch.map((c,i)=>(i+1)+". "+c.t+"\n"+Z.plain(c.md)).join("\n\n");(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>Z.toast("Catatan disalin","copy"),()=>Z.toast("Tidak bisa menyalin"))}},ic("copy",16),"Salin")
  )),seg,box));read();
}

/* ===== BELAJAR LANGKAH DEMI LANGKAH ===== */
async function lesson(n,i){
  const c=n.ch[i];
  if(!c.les){const F=Z.full(h("div",{c:"body",style:"display:grid;place-items:center;text-align:center"},h("div",{},Z.mas(100,"think"),h("h2",{style:"margin:12px 0 4px"},"Menyiapkan bab"),h("p",{c:"mu"},c.t),h("div",{c:"skl"}),h("div",{c:"skl",style:"width:60%;margin:12px auto"}))));
    try{c.les=await Z.genLesson(n,i);Z.save();F.close()}catch(e){F.close();Sfx.play("no");Z.sheet("Gagal",cl=>h("div",{c:"cen"},Z.mas(70,"sad"),h("p",{},e.message),h("div",{c:"row"},h("button",{c:"grow",onclick:()=>{cl();lesson(n,i)}},"Coba lagi"))));return}}
  const L=c.les;let k=0,xpg=0,okc=0,tq=L.filter(s=>s.k==="q").length,combo=0,sel=-1,checked=false;
  const bar=h("i",{style:"width:0"}),body=h("div",{c:"body"}),ft=h("div",{c:"ft"}),fbk=h("div",{});
  const hp=h("div",{c:"hp"},h("button",{c:"g ic",onclick:()=>{if(k>0&&k<L.length)Z.confirm("Keluar dari bab ini? Progres langkah akan hilang.",()=>F.close(),"Keluar");else F.close()},"aria-label":"Tutup"},ic("x")),h("div",{c:"bar grow"},bar),h("span",{c:"chip lv"},ic("zap",14),h("span",{id:"lxp"},"0")));
  const kd=ev=>{if(ev.key==="Enter"){const b=ft.querySelector("button:not(:disabled)");b&&b.click()}else if(/^[1-4]$/.test(ev.key)){const o=body.querySelectorAll(".qo")[+ev.key-1];o&&o.click()}};
  document.addEventListener("keydown",kd);
  const F=Z.full([hp,body,ft],{onclose:()=>document.removeEventListener("keydown",kd)});
  const draw=()=>{body.textContent="";ft.textContent="";Z.swap(body);sel=-1;checked=false;bar.style.width=k/L.length*100+"%";if(k>=L.length)return fin();
    const s=L[k];
    if(s.k==="t"){body.append(h("div",{c:"tch"},h("div",{c:"row nw",style:"gap:12px;align-items:flex-end;margin:0"},Z.mas(64,"idle"),h("div",{c:"mu",style:"padding-bottom:8px"},c.t)),h("h2",{},s.h),h("div",{c:"tb"},Z.mdEl(s.b))));
      ft.append(h("div",{},h("button",{c:"blk lg",onclick:()=>{Sfx.play("nav");k++;draw()}},"Lanjut")))}
    else{body.append(h("div",{c:"tch"},h("div",{c:"mu"},"Pertanyaan"),h("div",{c:"qq"},s.q)));
      const bx=h("div",{});s.o.forEach((o,j)=>bx.append(h("button",{c:"qo",onclick:()=>{if(checked)return;sel=j;Sfx.play("sel");[...bx.children].forEach((b,x)=>b.classList.toggle("sel",x===j));cb.disabled=false}},h("span",{c:"lt"},j+1),o)));body.append(bx);
      const cb=h("button",{c:"blk lg",disabled:true,onclick:()=>{checked=true;const ok=sel===s.c;[...bx.children].forEach((b,x)=>{b.disabled=true;b.classList.remove("sel");if(x===s.c)b.classList.add("ok");else if(x===sel)b.classList.add("no")});
        if(ok){okc++;combo++;xpg+=3;Sfx.play(combo>=3?"combo":"ok")}else{combo=0;Sfx.play("no")}
        $("#lxp").textContent=xpg;fbk.className="fb "+(ok?"ok":"no");fbk.textContent="";fbk.append(h("b",{},ok?(combo>=3?"Beruntun "+combo+"x! +3 XP":"Mantap! +3 XP"):"Belum tepat"),s.e?h("span",{},s.e):"");
        ft.textContent="";ft.append(h("div",{},fbk,h("button",{c:"blk lg",onclick:()=>{Sfx.play("nav");k++;draw()}},"Lanjut")))}},"Periksa jawaban");
      ft.append(h("div",{},cb))}};
  const fin=()=>{bar.style.width="100%";c.done=true;const acc=tq?Math.round(okc/tq*100):100,allDone=n.ch.every(x=>x.done);S.qa=(S.qa||0)+tq;S.qc=(S.qc||0)+okc;
    Z.stat("lesson");Z.mis("lesson");Z.xp(xpg+10,true);if(allDone&&!n.bonus){n.bonus=1;Z.xp(20,true)}Z.save();Sfx.play("done");Z.confetti();
    body.textContent="";ft.textContent="";
    body.append(h("div",{c:"cen",style:"padding-top:6vh"},Z.mas(120,acc>=60?"happy":"think"),h("h1",{style:"margin:12px 0 4px"},acc>=80?"Keren banget, "+Z.N()+"!":acc>=50?"Bagus, terus semangat!":"Hampir, ulangi sekali lagi ya"),h("p",{c:"mu"},c.t+" selesai"),
      h("div",{c:"grid3",style:"margin:18px 0"},...[["zap","+"+(xpg+10)+" XP"],["target",okc+"/"+tq+" benar"],["check",acc+"%"]].map(([i,t])=>h("div",{c:"tile st"},ic(i),h("b",{style:"font-size:1.05rem"},t)))),allDone?h("div",{c:"bub",style:"margin-top:6px"},"Semua bab selesai! Bonus 20 XP. Coba kuis atau simulasi ujian."):""));
    const nxt=n.ch.findIndex(x=>!x.done);
    ft.append(h("div",{c:"row",style:"margin:0"},nxt>=0?h("button",{c:"grow lg",onclick:()=>{F.close();lesson(n,nxt)}},"Bab berikutnya"):h("button",{c:"grow lg",onclick:()=>{F.close();V.tab="quiz";Z.render()}},"Coba kuis"),h("button",{c:"g grow lg",onclick:()=>{F.close();Z.render()}},"Selesai")))};
  draw();
}

/* ===== MINDMAP ===== */
let mmZ=null;
function wrapT(s,max){const w=String(s).split(/\s+/),o=[];let l="";w.forEach(x=>{while(x.length>max){if(l){o.push(l);l=""}o.push(x.slice(0,max));x=x.slice(max)}if((l+" "+x).trim().length>max){o.push(l);l=x}else l=(l+" "+x).trim()});if(l)o.push(l);return o.length?o:[""]}
function mapSVG(root){
  const norm=(x,d)=>typeof x==="string"?{t:x,k:[],d}:{t:x.t||"",k:(x.k||[]).map(y=>norm(y,d+1)),d};
  const T=norm(root,0),all=[];const walk=(a,col)=>{a.col=col;all.push(a);a.k.forEach((b,i)=>walk(b,a.d===0?i:col))};walk(T,0);
  const MW=[18,20,24,26];all.forEach(a=>{a.ln=wrapT(a.t,MW[Math.min(a.d,3)]);a.w=Math.max(...a.ln.map(x=>x.length))*(a.d===0?9:7.4)+30;a.h=a.ln.length*(a.d===0?20:17)+18});
  const cw=[],GAP=54;all.forEach(a=>cw[a.d]=Math.max(cw[a.d]||0,a.w));const xs=[];let x=16;cw.forEach((w,i)=>{xs[i]=x;x+=w+GAP});const W=x-GAP+16;
  let y=14;const place=a=>{if(!a.k.length){a.y=y+a.h/2;y+=a.h+12}else{a.k.forEach(place);a.y=(a.k[0].y+a.k[a.k.length-1].y)/2}};place(T);const H=y+6;
  const NS="http://www.w3.org/2000/svg";let p="",r="";const base=parseInt((getComputedStyle(document.documentElement).getPropertyValue("--ac")||"#1d4ed8").trim().slice(1,3),16);
  const col=i=>`hsl(${(24+i*58)%360} 82% ${i%2?36:40}%)`,tint=i=>`hsl(${(24+i*58)%360} 90% 93%)`;
  all.forEach(a=>{a.x=xs[a.d];a.k.forEach(b=>{const x1=a.x+cw[a.d]/2+a.w/2-cw[a.d]/2,x2=xs[b.d],xm=(x1+x2)/2;const cc=a.d===0?col(b.col):col(a.col);p+=`<path d="M${x1} ${a.y}C${xm} ${a.y} ${xm} ${b.y} ${x2} ${b.y}" fill="none" stroke="${cc}" stroke-width="2.2" opacity=".75"/>`})});
  all.forEach(a=>{const cc=col(a.col),fill=a.d===0?"var(--ac)":a.d===1?cc:a.d===2?tint(a.col):"#fff",st=a.d>=2?cc:"none",inv=a.d<=1,lh=a.d===0?20:17,y0=a.y-a.ln.length*lh/2+lh*.72;
    r+=`<g class="nd ${inv?"inv":""}" data-i="${all.indexOf(a)}" style="cursor:pointer"><rect x="${a.x}" y="${a.y-a.h/2}" width="${a.w}" height="${a.h}" rx="${a.d===0?16:12}" fill="${fill}" stroke="${st}" stroke-width="1.6"/>${a.ln.map((s,i)=>`<text x="${a.x+a.w/2}" y="${y0+i*lh}" text-anchor="middle" ${inv?'fill="#fff"':'fill="#1c1917"'} style="font-size:${a.d===0?15:13}px;font-weight:${a.d<2?700:600}">${s.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</text>`).join("")}</g>`});
  return{W,H,html:p+r,all}}
function tMap(P,n){
  const draw=()=>{P.textContent="";const m=n.mp;const S2=mapSVG(m);
    const wrap=h("div",{c:"mmw"}),svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox",`0 0 ${S2.W} ${S2.H}`);svg.innerHTML=S2.html;wrap.append(svg);
    const land=matchMedia("(orientation:landscape)").matches;
    const fit=()=>Math.min(1.4,(wrap.clientWidth-2)/S2.W);
    const apply=()=>{svg.style.width=S2.W*mmZ+"px";svg.style.height=S2.H*mmZ+"px"};
    const bind=()=>{svg.querySelectorAll(".nd").forEach(g=>g.onclick=()=>{const a=S2.all[+g.dataset.i];Sfx.play("pop");Z.sheet(a.t,()=>h("div",{},h("p",{style:"font-size:1.05rem"},a.t),a.k.length?h("div",{c:"mu"},"Berisi:"):"",...a.k.map(b=>h("div",{c:"lf tile",style:"margin:6px 0;cursor:default"},b.t))))})};
    P.append(h("div",{c:"row sb",style:"margin:4px 0"},h("div",{c:"hint",style:"margin:0"},ic("swap",16),land?"Ketuk kotak untuk membaca penuh":"Geser untuk menjelajah, cubit untuk zoom"),h("div",{c:"row nw",style:"margin:0"},
      h("button",{c:"g ic sm",onclick:()=>{mmZ=Math.max(.4,mmZ-.2);apply()},"aria-label":"Perkecil"},ic("zout")),h("button",{c:"g ic sm",onclick:()=>{mmZ=Math.min(2.5,mmZ+.2);apply()},"aria-label":"Perbesar"},ic("zin")),h("button",{c:"g ic sm",onclick:()=>{mmZ=fit();apply();wrap.scrollTo(0,0)},"aria-label":"Pas layar"},ic("fit")))),wrap,
      h("div",{c:"row"},h("button",{c:"g sm",onclick:()=>{delete n.mp;Z.save();tMap(P,n)}},ic("refresh",16),"Buat ulang")));
    mmZ=land?fit():Math.max(.8,Math.min(1,fit()*1.0));if(!land&&S2.W*mmZ>wrap.clientWidth*2.2)mmZ=1;apply();bind();
    /* cubit untuk zoom */
    let d0=0,z0=1;wrap.addEventListener("touchstart",e=>{if(e.touches.length===2){d0=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);z0=mmZ}},{passive:true});
    wrap.addEventListener("touchmove",e=>{if(e.touches.length===2&&d0){e.preventDefault();const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);mmZ=Math.max(.4,Math.min(2.5,z0*d/d0));apply()}},{passive:false});
    wrap.addEventListener("wheel",e=>{if(e.ctrlKey){e.preventDefault();mmZ=Math.max(.4,Math.min(2.5,mmZ*(e.deltaY<0?1.1:.9)));apply()}},{passive:false})};
  if(n.mp)return draw();
  const go=async()=>{busy(P,"Menyusun peta konsep…");try{n.mp=await Z.genMap(n);Z.save();Sfx.play("ok");draw()}catch(e){fail(P,e,go)}};go();
}

/* ===== KUIS ===== */
let qd=null,qn=5,qtm=false,qduel=false;
function tQuiz(P,n){
  const pd=Z.persona().diff;if(!qd)qd=pd;
  const card=h("div",{c:"card"}),draw=()=>{card.textContent="";
    card.append(h("div",{c:"row sb",style:"margin:0 0 4px"},h("h3",{},"Kuis"),h("span",{c:"mu"},"Tingkat kesulitan")));
    card.append(h("div",{c:"dl"},...Object.entries(Z.DIFF).map(([k,d])=>h("button",{c:qd===k?"on":"",style:`--c:${d.c}`,onclick:()=>{Sfx.play("sel");qd=k;draw()}},h("span",{c:"lvl"},...[1,2,3].map(i=>h("i",{c:i<=d.n?"on":""}))),d.l,h("small",{},"x"+d.x+" XP")))));
    card.append(h("p",{c:"mu",style:"margin:2px 0 8px"},Z.DIFF[qd].d.charAt(0).toUpperCase()+Z.DIFF[qd].d.slice(1)+"."));
    card.append(h("div",{c:"mu"},"Jumlah soal"),h("div",{c:"seg"},...[5,10,15].map(x=>h("button",{c:qn===x?"on":"",onclick:()=>{Sfx.play("sel");qn=x;draw()}},x))));
    const tg=(lab,sub,get,set)=>{const b=h("button",{c:"tg"+(get()?" on":""),onclick:()=>{set(!get());Sfx.play("sel");b.classList.toggle("on",get())}},h("i"));return h("div",{c:"sr"},h("div",{c:"grow"},h("b",{},lab),h("div",{c:"mu"},sub)),b)};
    card.append(tg("Timer 25 detik","Jawab sebelum waktu habis",()=>qtm,v=>qtm=v),tg("Mode duel 2 pemain","Gantian di satu HP",()=>qduel,v=>qduel=v));
    const best=n.qres[qd];
    card.append(h("div",{c:"row"},h("button",{c:"grow lg",onclick:()=>start(false)},ic("play"),"Mulai kuis"),h("button",{c:"g lg",onclick:()=>start(true),"aria-label":"Soal baru"},ic("refresh"),"Soal baru")),best?h("p",{c:"mu",style:"margin:10px 0 0"},"Skor terbaik "+Z.DIFF[qd].l+": "+best.s+"/"+best.t):"")};
  draw();P.append(card);
  async function start(fresh){const need=!n.qz[qd]||n.qz[qd].length<qn||fresh;
    if(need){const F=Z.full(h("div",{c:"body",style:"display:grid;place-items:center;text-align:center"},h("div",{},Z.mas(100,"think"),h("h2",{style:"margin:12px 0 4px"},"Menyusun soal "+Z.DIFF[qd].l),h("p",{c:"mu"},"Disesuaikan dengan profil belajarmu"),h("div",{c:"skl"}))));
      try{n.qz[qd]=await Z.genQuiz(n.text.slice(0,9000),qd,Math.max(qn,8),n.title);Z.save();F.close()}catch(e){F.close();Sfx.play("no");Z.sheet("Gagal",c=>h("div",{c:"cen"},Z.mas(70,"sad"),h("p",{},e.message),h("div",{c:"row"},h("button",{c:"grow",onclick:c},"Tutup"))));return}}
    Z.runQuiz({qs:Z.shuffle(n.qz[qd]).slice(0,qn),diff:qd,title:n.title,timer:qtm,duel:qduel,n,again:()=>start(false),fresh:()=>start(true)})}
}
Z.runQuiz=function(o){
  const{qs,diff}=o,D=Z.DIFF[diff],names=[Z.N(),"Teman"];let k=0,sc=[0,0],okc=0,wrong=[],sel=-1,checked=false,combo=0,tid=null;
  const bar=h("i",{style:"width:0"}),body=h("div",{c:"body"}),ft=h("div",{c:"ft"}),fbk=h("div",{}),tmr=h("i",{});
  const hp=h("div",{c:"hp"},h("button",{c:"g ic",onclick:()=>Z.confirm("Keluar dari kuis? Skor tidak disimpan.",()=>F.close(),"Keluar"),"aria-label":"Tutup"},ic("x")),h("div",{c:"bar grow"},bar),h("span",{c:"dpill",style:`--c:${D.c}`},D.l));
  const kd=ev=>{if(ev.key==="Enter"){const b=ft.querySelector("button:not(:disabled)");b&&b.click()}else if(/^[1-4]$/.test(ev.key)){const x=body.querySelectorAll(".qo")[+ev.key-1];x&&x.click()}};document.addEventListener("keydown",kd);
  const F=Z.full([hp,body,ft],{onclose:()=>{clearInterval(tid);document.removeEventListener("keydown",kd)}});
  const reveal=(ok,q,bx,timeout)=>{checked=true;clearInterval(tid);[...bx.children].forEach((b,x)=>{b.disabled=true;b.classList.remove("sel");if(x===q.c)b.classList.add("ok");else if(x===sel)b.classList.add("no")});
    const pl=o.duel?k%2:0;if(ok){sc[pl]++;okc++;combo++;Sfx.play(combo>=3?"combo":"ok")}else{combo=0;wrong.push(q);Sfx.play("no")}
    fbk.className="fb "+(ok?"ok":"no");fbk.textContent="";fbk.append(h("b",{},ok?"Benar!":timeout?"Waktu habis":"Belum tepat"),q.e?h("span",{},q.e):"");
    ft.textContent="";ft.append(h("div",{},fbk,h("button",{c:"blk lg",onclick:()=>{Sfx.play("nav");k++;draw()}},k+1>=qs.length?"Lihat hasil":"Lanjut")))};
  const draw=()=>{body.textContent="";ft.textContent="";Z.swap(body);sel=-1;checked=false;bar.style.width=k/qs.length*100+"%";if(k>=qs.length)return fin();
    const q=qs[k],pl=o.duel?k%2:0;
    body.append(h("div",{c:"tch"},o.duel?h("div",{c:"pl on",style:"margin-bottom:6px"},h("span",{c:"who"},"Giliran"),h("b",{},names[pl]),h("span",{c:"grow"}),h("span",{c:"mu"},names[0]+" "+sc[0]+" : "+sc[1]+" "+names[1])):"",
      h("div",{c:"row sb",style:"margin:0"},h("span",{c:"mu"},"Soal "+(k+1)+" dari "+qs.length),q.t?h("span",{c:"mu"},q.t):""),o.timer?h("div",{c:"tmr"},tmr):"",h("div",{c:"qq"},q.q)));
    const bx=h("div",{});q.o.forEach((t,j)=>bx.append(h("button",{c:"qo",onclick:()=>{if(checked)return;sel=j;Sfx.play("sel");[...bx.children].forEach((b,x)=>b.classList.toggle("sel",x===j));cb.disabled=false}},h("span",{c:"lt"},"ABCD"[j]||j+1),t)));body.append(bx);
    const cb=h("button",{c:"blk lg",disabled:true,onclick:()=>reveal(sel===q.c,q,bx)},"Periksa jawaban");ft.append(h("div",{},cb));
    if(o.timer){const T=25;let t0=Date.now();tmr.style.width="100%";clearInterval(tid);tid=setInterval(()=>{const l=T-(Date.now()-t0)/1000;tmr.style.width=Math.max(0,l/T*100)+"%";if(l<=5&&l>4.9)Sfx.play("tick");if(l<=0){clearInterval(tid);if(!checked){sel=-1;reveal(false,q,bx,true)}}},100)}};
  const fin=()=>{bar.style.width="100%";clearInterval(tid);const tot=qs.length,acc=Math.round(okc/tot*100),perfect=okc===tot;
    const gain=Math.round(okc*4*D.x)+(perfect?10:0);S.qa=(S.qa||0)+tot;S.qc=(S.qc||0)+okc;Z.stat("quiz");if(perfect)Z.stat("perfect");Z.mis("quiz");Z.xp(gain,true);
    if(o.n){const b=o.n.qres[diff];if(!b||okc/tot>b.s/b.t)o.n.qres[diff]={s:okc,t:tot};Z.save()}
    Sfx.play(acc>=60?"done":"fail");if(acc>=80)Z.confetti();body.textContent="";ft.textContent="";
    let head;if(o.duel){const w=sc[0]===sc[1]?"Seri!":(sc[0]>sc[1]?names[0]:names[1])+" menang!";head=h("div",{c:"cen"},Z.mas(100,"cool"),h("h1",{style:"margin:10px 0"},w),h("div",{c:"score"},sc[0]+" : "+sc[1]),h("p",{c:"mu"},names[0]+" lawan "+names[1]))}
    else head=h("div",{c:"cen"},Z.mas(100,acc>=60?"happy":"think"),h("div",{c:"score"},okc+"/"+tot),h("h2",{},acc===100?"Sempurna!":acc>=80?"Keren, "+Z.N()+"!":acc>=50?"Lumayan, terus asah":"Belum maksimal, ulangi yuk"),h("p",{c:"mu"},"+"+gain+" XP"));
    body.append(head);
    const up=acc>=90&&D.n<3&&diff!=="sulit"?"sulit":null,dn=acc<50&&diff!=="mudah"?"mudah":null,sg=up?(diff==="mudah"?"sedang":"sulit"):dn;
    if(!o.duel&&sg)body.append(h("div",{c:"card",style:"margin-top:14px"},h("b",{},up?"Siap naik tingkat?":"Mau coba lebih santai dulu?"),h("p",{c:"mu"},"Skormu "+acc+"%. Coba tingkat "+Z.DIFF[sg].l+"."),h("button",{c:"sm",onclick:()=>{qd=sg;F.close();Z.render()}},"Pakai "+Z.DIFF[sg].l)));
    if(wrong.length){body.append(h("h3",{style:"margin:18px 0 8px"},"Perlu diulang ("+wrong.length+")"),...wrong.map(q=>h("div",{c:"tile",style:"margin:8px 0;cursor:default"},h("b",{},q.q),h("div",{style:"color:var(--ok);margin-top:4px"},q.o[q.c]),q.e?h("div",{c:"mu"},q.e):"")));
      if(o.n)body.append(h("button",{c:"g blk",style:"margin-top:6px",onclick:e=>{wrong.forEach(q=>{if(!o.n.fcs.some(c=>c.q===q.q))o.n.fcs.push({q:q.q,a:q.o[q.c]+(q.e?" — "+q.e:""),ease:2.5,iv:0,reps:0,due:0})});Z.save();Sfx.play("pop");Z.toast("Disimpan ke flashcard","cards");e.currentTarget.disabled=true}},ic("cards"),"Simpan soal salah ke flashcard"))}
    ft.append(h("div",{c:"row",style:"margin:0"},o.again?h("button",{c:"grow",onclick:()=>{F.close();o.again()}},ic("refresh",16),"Ulangi"):"",o.fresh?h("button",{c:"g grow",onclick:()=>{F.close();o.fresh()}},"Soal baru"):"",h("button",{c:"g grow",onclick:()=>{F.close();Z.render()}},"Selesai")))};
  draw();
};

/* ===== FLASHCARD (spaced repetition) ===== */
const D1=1440,IV=(c,g)=>{if(!c.reps)return[1,6,10,8*D1][g-1];if(c.iv<D1)return[1,10,D1,4*D1][g-1];return[1,Math.max(D1,Math.round(c.iv*1.2)),Math.round(c.iv*c.ease),Math.round(c.iv*c.ease*1.4)][g-1]};
const lab=m=>m<60?m+"m":m<D1?Math.round(m/60)+"j":Math.round(m/D1)+"hr";
function tCards(P,n){
  const go=async()=>{busy(P,"Membuat flashcard…");try{n.fcs=await Z.genCards(n,12);if(!n.fcs.length)throw new Error("Flashcard kosong. Coba lagi.");Z.save();Sfx.play("ok");tCards(P,n)}catch(e){fail(P,e,go)}};
  if(!n.fcs.length){P.textContent="";return go()}
  P.textContent="";let cram=false,q=[],i=0,flipped=false,reviewed=0;
  const build=()=>{const now=Date.now();q=n.fcs.filter(c=>cram||(c.due||0)<=now).sort((a,b)=>(a.due||0)-(b.due||0));i=0;flipped=false};build();
  const root=h("div",{}),draw=()=>{root.textContent="";const due=n.fcs.filter(c=>(c.due||0)<=Date.now()).length,nw=n.fcs.filter(c=>!c.reps).length;
    root.append(h("div",{c:"row sb",style:"margin:4px 0"},h("span",{c:"chip"},"Baru "+nw),h("span",{c:"chip"},"Jatuh tempo "+due),h("span",{c:"chip"},n.fcs.length+" kartu")));
    if(i>=q.length){const nxt=n.fcs.filter(c=>c.due>Date.now()).sort((a,b)=>a.due-b.due)[0];
      if(reviewed){Z.xp(Math.min(20,reviewed),true);Z.save();Sfx.play("done");reviewed=0}
      root.append(h("div",{c:"card cen"},Z.mas(90,"happy"),h("h2",{},"Semua kartu selesai"),h("p",{c:"mu"},nxt?"Kartu berikutnya muncul "+(nxt.due-Date.now()<36e5?"sebentar lagi":"dalam "+lab(Math.round((nxt.due-Date.now())/6e4))):""),h("div",{c:"row",style:"justify-content:center"},h("button",{onclick:()=>{cram=true;build();draw()}},"Latihan semua kartu"),h("button",{c:"g",onclick:manage},ic("edit",16),"Kelola"))));return}
    const c=q[i],sz=s=>s.length>140?"s":s.length>60?"m":"";
    const card=h("div",{c:"fc"+(flipped?" f":""),onclick:()=>{flipped=!flipped;Sfx.play("flip");card.classList.toggle("f",flipped);rt.classList.toggle("hide",!flipped)}},h("div",{c:"fi"},h("div",{c:"fs"},h("div",{c:"lb"},"PERTANYAAN"),h("div",{c:"tx "+sz(c.q)},c.q)),h("div",{c:"fs b"},h("div",{c:"lb"},"JAWABAN"),h("div",{c:"tx "+sz(c.a)},c.a))));
    const rate=g=>{const iv=IV(c,g);c.iv=iv;c.due=Date.now()+iv*6e4;if(g===1){c.ease=Math.max(1.3,c.ease-.2);c.reps=0}else{c.reps++;if(g===2)c.ease=Math.max(1.3,c.ease-.1);if(g===4)c.ease=Math.min(3,c.ease+.1)}
      Z.stat("cards");reviewed++;Sfx.play(g===1?"no":g===4?"combo":"ok");if(g===1&&iv<=10)q.push(c);i++;flipped=false;Z.save();draw()};
    const rt=h("div",{c:"rt"+(flipped?"":" hide")},...[[1,"Lagi","#dc2626"],[2,"Sulit","#f59e0b"],[3,"Bagus","#16a34a"],[4,"Mudah","#2563eb"]].map(([g,t,cl])=>h("button",{style:`--c:${cl}`,onclick:e=>{e.stopPropagation();rate(g)}},t,h("small",{},lab(IV(c,g))))));
    root.append(h("p",{c:"mu cen",style:"margin:4px 0"},"Kartu "+(i+1)+" dari "+q.length+" · ketuk untuk membalik"),card,rt,h("div",{c:"row",style:"justify-content:center"},h("button",{c:"t",onclick:()=>speak(flipped?c.a:c.q)},ic("vol",16),"Bacakan"),h("button",{c:"t",onclick:manage},ic("edit",16),"Kelola")));
  };
  const kd=e=>{if(!root.isConnected){document.removeEventListener("keydown",kd);return}if(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")return;if(e.key===" "||e.key==="Enter"){const c=root.querySelector(".fc");c&&c.click();e.preventDefault()}else if(/^[1-4]$/.test(e.key)&&flipped){const b=root.querySelectorAll(".rt button")[+e.key-1];b&&b.click()}};document.addEventListener("keydown",kd);
  function manage(){Z.sheet("Kelola flashcard",c=>{const qi=h("input",{placeholder:"Pertanyaan"}),ai=h("input",{placeholder:"Jawaban"}),L=h("div",{});
    const list=()=>{L.textContent="";n.fcs.forEach(k=>L.append(h("div",{c:"ms"},h("div",{c:"grow"},h("b",{},k.q),h("div",{c:"mu"},k.a)),h("button",{c:"t ic",onclick:()=>{n.fcs=n.fcs.filter(x=>x!==k);Z.save();Sfx.play("del");list()}},ic("trash")))))};list();
    return h("div",{},qi,ai,h("div",{c:"row"},h("button",{c:"grow",onclick:()=>{if(!qi.value.trim()||!ai.value.trim())return;n.fcs.push({q:qi.value.trim(),a:ai.value.trim(),ease:2.5,iv:0,reps:0,due:0});Z.save();qi.value=ai.value="";Sfx.play("pop");list()}},ic("plus",16),"Tambah kartu"),h("button",{c:"g",onclick:async e=>{e.currentTarget.disabled=true;try{n.fcs.push(...await Z.genCards(n,8));Z.save();Sfx.play("ok");list()}catch(er){Z.toast(er.message)}e.currentTarget.disabled=false}},ic("spark",16),"Tambah dengan AI")),L)},{onclose:()=>{build();draw()}})}
  P.append(root);draw();
}

/* ===== SUMBER ===== */
function tSrc(P,n){const K=Z.KIND[n.kind]||Z.KIND.text;
  P.append(h("div",{c:"card"},h("div",{c:"row nw",style:"margin:0"},h("div",{c:"ico"},ic(K[0])),h("div",{c:"grow"},h("b",{},K[1]),h("div",{c:"mu"},n.text.length.toLocaleString("id-ID")+" karakter · dibuat "+Z.ago(n.t0)))),
    h("div",{c:"sp mu",style:"margin-top:12px;max-height:46vh;overflow:auto;background:var(--sf2);padding:12px;border-radius:14px;font-size:.875rem;color:var(--tx)"},n.text),
    h("div",{c:"row"},h("button",{c:"g sm",onclick:()=>{(navigator.clipboard?navigator.clipboard.writeText(n.text):Promise.reject()).then(()=>Z.toast("Teks disalin","copy"),()=>Z.toast("Tidak bisa menyalin"))}},ic("copy",16),"Salin teks"))));
}

/* ===== TANYA AI ===== */
function tAsk(P,n){
  const lg=h("div",{c:"chat"}),inp=h("input",{placeholder:"Tanya apa saja tentang materi…",enterkeyhint:"send"}),sd=h("button",{c:"ic","aria-label":"Kirim"},ic("send"));
  const add=(r,t)=>{const m=h("div",{c:"m "+r},r==="a"?Z.mdEl(t):t);if(r==="a")m.append(h("button",{c:"t",style:"padding:.2em .2em;margin-top:2px;font-size:.8rem",onclick:()=>speak(t)},ic("vol",14),"Bacakan"));lg.append(m);return m};
  const sug=h("div",{c:"chips"},...["Jelaskan konsep utama dari materi ini","Buat ringkasan singkat dari materi ini","Beri contoh soal dan pembahasannya","Apa yang sering keliru dari materi ini?"].map(t=>h("span",{c:"opt",onclick:()=>{inp.value=t;go()}},t)));
  const intro=h("div",{c:"cen",style:"padding:6px 0 4px"},Z.mas(84,"happy"),h("h2",{},"Hai, aku "+Z.ai()+"!"),h("p",{c:"mu"},"Aku bisa bantu kamu memahami catatan ini dan menjawab pertanyaan apa pun."));
  P.append(h("div",{c:"card"},n.chat.length?h("div",{c:"row sb",style:"margin:0 0 8px"},h("b",{},"Obrolan"),h("button",{c:"t sm",onclick:()=>{n.chat=[];Z.save();P.textContent="";tAsk(P,n)}},"Obrolan baru")):intro,lg,n.chat.length?"":sug),h("div",{c:"cin"},inp,sd));
  n.chat.forEach(x=>add(x.r,x.t));
  const go=async()=>{const q=inp.value.trim();if(!q)return;inp.value="";sug.remove();intro.remove();Sfx.play("send");add("u",q);n.chat.push({r:"u",t:q});sd.disabled=true;
    const ty=h("div",{c:"m a"},h("span",{c:"dots"},h("i"),h("i"),h("i")));lg.append(ty);ty.scrollIntoView({block:"center",behavior:"smooth"});
    try{const a=await Z.callAI(Z.SYS+"Jawab pertanyaan murid dengan jelas dan ramah, ringkas kecuali diminta rinci.\nMATERI:\n"+n.text.slice(0,9000)+"\nRIWAYAT:\n"+n.chat.slice(-7,-1).map(x=>(x.r==="u"?"Murid: ":"Tutor: ")+x.t).join("\n")+"\nMurid: "+q+"\nTutor:",{max:2048});
      ty.remove();add("a",a).scrollIntoView({block:"nearest",behavior:"smooth"});n.chat.push({r:"a",t:a});Sfx.play("recv");Z.save()}catch(e){ty.remove();add("a",e.message);Sfx.play("no")}sd.disabled=false};
  sd.onclick=go;inp.onkeydown=e=>e.key==="Enter"&&go();
}

/* ===== PODCAST ===== */
let podSp=1;
function tPod(P,n){
  const go=async()=>{busy(P,"Menulis naskah podcast…");try{n.pod=await Z.genPod(n);Z.save();Sfx.play("ok");P.textContent="";tPod(P,n)}catch(e){fail(P,e,go)}};
  if(!n.pod){P.append(h("div",{c:"card cen"},Z.mas(90,"cool"),h("h2",{},"Podcast belajar"),h("p",{c:"mu"},Z.ai()+" dan Mia ngobrol santai membahas materimu. Enak didengar sambil rebahan."),h("button",{c:"lg",onclick:go},ic("phones"),"Buat podcast")));return}
  let cur=0,playing=false;const rows=n.pod.map((l,i)=>h("div",{c:"pl",onclick:()=>{cur=i;if(playing){say()}else mark()}},h("span",{c:"who"},l.s==="A"?Z.ai():"Mia"),h("span",{c:"grow"},l.t)));
  const pb=h("button",{c:"lg grow"},ic("play"),"Putar");
  const mark=()=>rows.forEach((r,i)=>{r.classList.toggle("on",i===cur);if(i===cur&&playing)r.scrollIntoView({block:"center",behavior:"smooth"})});
  const stop=()=>{playing=false;Z.stopTTS();pb.textContent="";pb.append(ic("play"),"Putar");mark()};
  const voices=()=>{try{return speechSynthesis.getVoices().filter(v=>/^id/i.test(v.lang))}catch(e){return[]}};
  const say=()=>{if(!playing)return;mark();const l=n.pod[cur];try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(Z.plain(l.t)),vs=voices();u.lang="id-ID";if(vs.length)u.voice=vs[l.s==="A"?0:Math.min(1,vs.length-1)];u.pitch=l.s==="A"?.9:1.25;u.rate=podSp*(Z.persona().tts||1);
      u.onend=()=>{if(!playing)return;cur++;if(cur>=n.pod.length){stop();cur=0;Z.xp(5);mark();return}say()};u.onerror=()=>{if(playing){stop();Z.toast("Suara tidak tersedia")}};speechSynthesis.speak(u)}catch(e){stop();Z.toast("Suara bacaan tidak didukung")}};
  pb.onclick=()=>{if(playing){stop();return}playing=true;pb.textContent="";pb.append(ic("pause"),"Jeda");say()};
  P.append(h("div",{c:"card"},h("div",{c:"row nw",style:"margin:0"},pb,h("button",{c:"g",onclick:()=>{stop();cur=0;mark()},"aria-label":"Ulang dari awal"},ic("refresh")),h("button",{c:"g",onclick:()=>{podSp=podSp===1?1.25:podSp===1.25?.8:1;e2.textContent=podSp+"x"}},h("span",{id:"sp2"},podSp+"x"))),h("div",{style:"margin-top:10px"},...rows),h("div",{c:"row"},h("button",{c:"g sm",onclick:()=>{stop();delete n.pod;Z.save();P.textContent="";tPod(P,n)}},ic("refresh",16),"Buat ulang"))));
  const e2=P.querySelector("#sp2");mark();
}
Z.lesson=lesson;
})();
