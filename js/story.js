// Narrative layer: the opening bottle, the greens, the lookalike game and the guessing-game chart
(function(){
const {V,QS,$,pct,show,hide,ink,tile,ALL,BYID,packTip}=K;
const S=window.STORY;
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const title=s=>{s=String(s||"").split(",")[0];return s===s.toUpperCase()?s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):s;};

// scroll-driven steps, shared by every sticky stage; state is set from scratch so reverse scrolling works the same
K.scrolly=function(stepsSel,fn){
 // the step nearest the middle of the screen is lit, recomputed on every scroll in either direction,
 // so fast scrolling or scrolling back up can never leave the wrong step lit
 const steps=[...document.querySelectorAll(stepsSel+" .step")];let cur=-1,lit=null,ticking=false;
 function update(){ticking=false;const mid=innerHeight/2;let best=null,bd=1e9;
  for(const st of steps){const r=st.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const c=st.querySelector(".card")||st,cr=c.getBoundingClientRect(),d=Math.abs((cr.top+cr.bottom)/2-mid);if(d<bd){bd=d;best=st;}}
  if(!best||best===lit)return;lit=best;steps.forEach(x=>x.classList.toggle("on",x===best));const s=+best.dataset.s;if(s!==cur){cur=s;fn(s);}}
 addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
 addEventListener("resize",update);fn(0);cur=0;update();
};
K.goShade=(hex,why)=>{if(K.shadeGo){K.shadeGo(hex,why);document.getElementById("explore").scrollIntoView({behavior:"smooth"});}};
const chips=qs=>(qs||[]).filter(q=>QS.includes(q)).map(q=>`<em>${q}</em>`).join("")||"<em>no promises found</em>";

/* ---------- opening: the bottle and its lavender ---------- */
(function(){
 const H=S.hero,st=$("#open-stage"),L=S.lav,byId=new Map(L.members.map(m=>[m.id,m]));
 const MK=[[0.63,0.487,"Unrefined shea butter"],[0.30,0.551,"For normal to very dry hair"],[0.84,0.565,"Fair trade ingredients from West Africa"],[0.50,0.735,"Beauty, equality, empowerment"]];
 const QUAL=[["natural","shea butter, lavender"],["trust","fair trade; beauty, equality, empowerment"],["comfort","for normal to very dry hair"]];
 const NAMES=["the body","the see-through shoulder","the shadowed base","the pump"];
 const CARDS=[["obf:0850056288972",1],["obf:0381519493379",1],["off:0687456283142",0],["off:0888849015771",0],["off:0850009682819",0],["off:8001120970855",0]].map(([i,sh])=>Object.assign({sh},byId.get(i)));
 const top3=L.cats.slice(0,3),rest=22-d3.sum(top3,d=>d[1]);
 st.innerHTML=`<div class="bottle" id="bottle"><img class="base" src="img/feat/hero.jpg" alt="Alaffia Everyday Shea Shampoo, lavender">${[0,1,2,3].map(i=>`<img class="ov" src="img/feat/hero_c${i}.png" alt="">`).join("")}${MK.map((m,i)=>`<span class="mk" style="left:${m[0]*100}%;top:${m[1]*100}%">${i+1}</span>`).join("")}</div>
 <div class="mside">
  <div data-p="0">${MK.map((m,i)=>`<div class="quote"><i>${i+1}</i><span>${m[2]}</span></div>`).join("")}</div>
  <div data-p="1">${QUAL.map(([q,e])=>`<div class="qual"><b>${q}</b><span>"${e}"</span></div>`).join("")}</div>
  <div data-p="2">${H.pal.slice(0,4).map((c,i)=>`<div class="crow" data-i="${i}"><i style="background:${c[0]}"></i><div><b>${c[0]}</b>${pct(c[1])}, ${NAMES[i]}</div></div>`).join("")}
   <div class="palbar" style="height:56px;margin-top:6px">${H.pal.map(c=>`<i style="flex:${c[1]};background:${c[0]}"></i>`).join("")}</div>
   <button class="xbtn">Explore this lavender ↓</button></div>
  <div data-p="3"><div class="aisle-strip"><div class="as-bar">${top3.map(([c,n])=>`<i class="${c==="Shampoo"?"hl":""}" style="flex:${n}"><span>${c} ${n}</span></i>`).join("")}<i style="flex:${rest}"><span>Other ${rest}</span></i></div><p>The 22 lavender products, by aisle. Shampoo shows up about seven times more often here than among all products.</p></div>
   <div class="lcards">${CARDS.map(p=>`<div class="lc${p.sh?" sh":""}"><div class="im"><img src="${p.img}" alt="${esc(p.b)} ${esc(p.n)}" loading="lazy"></div><div class="t"><i style="background:${p.m}"></i><span class="mono">${p.m}</span></div><div class="t2">${esc(title(p.b))} · ${esc(p.c.toLowerCase())}</div><div class="cl">${chips(p.q)}</div></div>`).join("")}</div></div>
 </div>`;
 st.querySelector(".xbtn").onclick=()=>K.goShade("#A98DCD","Alaffia's lavender. Its brands sell shampoo about seven times as often as brands across the whole dataset do.");
 const B=$("#bottle"),ovs=[...B.querySelectorAll(".ov")],mks=[...B.querySelectorAll(".mk")],panes=[...st.querySelectorAll(".mside>div")],rows=[...st.querySelectorAll(".crow")];
 let timers=[];
 K.scrolly("#open-steps",s=>{
  timers.forEach(clearTimeout);timers=[];
  const pane=s>=3?3:s;panes.forEach(p=>p.classList.toggle("off",+p.dataset.p!==pane));
  st.classList.toggle("lav",s>=3);st.classList.toggle("claims",s>=4);st.classList.toggle("aisle",s>=5);st.classList.toggle("shamp",s>=6);
  mks.forEach(m=>m.classList.toggle("on",s===0));
  B.classList.toggle("dim",s===2);
  ovs.forEach(o=>o.style.opacity=0);rows.forEach(r=>r.classList.remove("on"));
  if(s===2)ovs.forEach((o,i)=>timers.push(setTimeout(()=>{o.style.opacity=1;rows[i].classList.add("on");},200+i*420)));
 });
})();

/* ---------- four greens ---------- */
(function(){
 const LAB=["face care","energy drinks","soda","chocolate"],NICK=["Sage","Lime","Bottle green","Mint teal"];
 $("#greens").innerHTML=S.greens.map((g,i)=>`<div class="gcol">
  <button class="gsw2" style="background:${g.hex};color:${ink(g.hex)}" aria-label="Explore ${g.hex}"><span class="nm">${NICK[i]}</span><span class="mono">${g.hex}</span></button>
  <p class="gl">The green of <b>${LAB[i]}</b></p>
  <div class="gph">${g.ex.slice(0,2).map(p=>`<div><img src="${p.img}" alt="${esc(p.b)} ${esc(p.n)}" loading="lazy"><span>${esc(title(p.b))}</span></div>`).join("")}</div></div>`).join("");
 document.querySelectorAll("#greens .gsw2").forEach((b,i)=>b.onclick=()=>K.goShade(S.greens[i].hex,`The green of ${LAB[i]}. ${S.greens[i].cats[0][1]} of its ${S.greens[i].n} products are ${S.greens[i].cats[0][0].toLowerCase()}.`));
})();

/* ---------- lookalike game ---------- */
(function(){
 const PAIRS=[["off:0691355890455","off:5391526040010","A chocolate bar and a kombucha"],["off:0086479200219","obf:0012044038918","A yogurt and a deodorant"],["obf:0381371019427","obf:0812154033298","Two body washes from the same aisle"]];
 const IMG=id=>"img/feat/"+id.split(":")[1]+".jpg";
 const el=$("#dgame");
 el.innerHTML=PAIRS.map(([a,b,t],k)=>{const A=BYID.get(a),Bp=BYID.get(b),sh=A.cl.filter(q=>Bp.cl.includes(q));
  const side=p=>{const s=d3.sum(p.pal.slice(0,4),c=>c[4]);return`<div class="dside"><div class="im"><img src="${IMG(p.id)}" alt="${esc(p.b)} ${esc(p.n)}" loading="lazy"></div><div class="pal">${p.pal.slice(0,4).map(c=>`<i style="flex:${c[4]/s};background:${c[0]}"></i>`).join("")}</div><div class="t2">${esc(title(p.b))}<span>${esc(p.c)}</span></div><div class="cl">${p.cl.map(q=>`<em class="${sh.includes(q)?"hit":""}">${q}</em>`).join("")}</div></div>`;};
  return`<div class="dpair" data-sh="${sh.length}"><p class="dq">${t}</p><div class="dsides">${side(A)}${side(Bp)}</div>
   <div class="dask">Same kind of life? <button class="pill" data-a="1">Yes</button><button class="pill" data-a="0">No</button></div>
   <p class="dans">${sh.length?`Only a little. They share one promise, <b>${sh.join(", ")}</b>, and nothing else.`:"Not even close. They share <b>no promise at all</b>."}</p></div>`;}).join("");
 el.querySelectorAll(".dpair").forEach(d=>d.querySelectorAll(".dask button").forEach(b=>b.onclick=()=>{const right=(+b.dataset.a>0)===(+d.dataset.sh>0);d.classList.add("open");d.querySelector(".dans").insertAdjacentHTML("afterbegin",`<span class="ok">${right?"You got it.":"Nope."}</span> `);d.querySelectorAll(".dask button").forEach(x=>x.disabled=true);}));
})();

/* ---------- the guessing-game chart ---------- */
(function(){
 const C=V.models.claims;
 const rows=[["Nothing at all (guessing blindly)",0.25,"b"],["Only which promises are common",C.freq[0],"b"],["Its exact colors",C.fine80[0],"c"],["What kind of product it is",C.cat[0],"a"],["Kind of product plus exact colors",C["cat+fine80"][0],"a"]];
 const el=$("#mbars");
 el.innerHTML=`<p class="st-h">How often the computer picked the real promise, out of four options</p>`+rows.map(([l,v,k])=>`<div class="mb ${k}"><span class="l">${l}</span><span class="tr"><i data-w="${v*100}"></i></span><span class="v">${pct(v)}</span></div>`).join("");
 const io=new IntersectionObserver(es=>es.forEach(e=>{el.querySelectorAll("i[data-w]").forEach(i=>i.style.width=(e.isIntersecting?i.dataset.w:0)+"%");}),{threshold:.25});io.observe(el);
})();

/* ---------- what makes a rebel: one aisle's uniform, then four dress codes ---------- */
(function(){
 const NEU=["white","grey","black"],WB=BYID.get("off:0840023300073");
 const pp=ALL.filter(p=>p.c==="Protein powders"&&p.om&&p.id!==WB.id);
 const strip=p=>{const t=d3.sum(p.pal.slice(0,4),c=>c[4]);return`<div class="mp">${p.pal.slice(0,4).map(c=>`<i style="flex:${c[4]/t};background:${c[0]}"></i>`).join("")}</div>`;};
 function draw(){const seen=new Set(),pick=[];for(const p of d3.shuffle(pp.slice())){if(seen.has(p.bn))continue;seen.add(p.bn);pick.push(p);if(pick.length>=10)break;}
  pick.splice(5,0,WB);const el=$("#rrow");el.innerHTML="";
  pick.forEach(p=>{const d=document.createElement("div");d.className="ri"+(p===WB?" reb":"");d.innerHTML=`<div class="tile"></div>${strip(p)}<span>${p.cl.length?p.cl.slice().sort((a,b)=>K.BASEQ[a]-K.BASEQ[b]).slice(0,2).join(" · "):"no promise read"}</span>`;tile(d.querySelector(".tile"),p);d.onmousemove=e=>packTip(e,p);d.onmouseleave=hide;el.appendChild(d);});}
 draw();$("#rshuf").onclick=draw;
 // dress codes: share of each aisle led by a neutral, and its most common lead colors
 const AIS=[["Protein powders","mostly white, grey and black"],["Sodas","the loudest aisle"],["Chocolates","brown leads"],["Face skincare","white and pale grey"]];
 $("#codes").innerHTML=AIS.map(([a,d])=>{const ps=ALL.filter(p=>p.c===a),neu=ps.filter(p=>NEU.includes(p.leadFam)).length/ps.length;
  const leads=ps.slice().sort((x,y)=>x.leadLab[0]-y.leadLab[0]);
  return`<div class="dcode"><div class="cs">${leads.map(p=>`<i style="background:${p.lead}"></i>`).join("")}</div><b>${a}</b><span>${d} · ${pct(neu)} led by a neutral</span></div>`;}).join("");
})();

/* ---------- round two: guess the aisle from a palette ---------- */
(function(){
 const R=[["obf:0381519493379",["Shampoo","Protein bars","Yogurts","Sodas"],"Shampoo","That lavender again. It is not proof, but it leans toward hair care."],
  ["off:07803802",["Teas","Sodas","Face skincare","Chips and fries"],"Sodas","Bottle green is soda's green, from 7UP to Sprite to Canada Dry."],
  ["off:0840023300073",["Ice creams","Makeup","Protein powders","Sodas"],"Protein powders","The rebel from earlier. When a product breaks its aisle's uniform, its colors point you somewhere else entirely."]];
 let i=0,score=0;const el=$("#q2");
 function draw(){
  if(i>=R.length){el.innerHTML=`<div class="q2end"><p class="lab-reveal" style="min-height:0"><b>You got ${score} of ${R.length}.</b> Colors can point you toward an aisle, as long as the product follows its aisle's uniform, and they told you nothing reliable about luxury. A computer shows the same split. Given four options and only a product's colors, it named the right kind of product 40% of the time, against 31% for knowing only which aisles are most common. For promises, colors added nothing.</p><button class="pill" id="q2again">Play again</button></div>`;$("#q2again").onclick=()=>{i=0;score=0;draw();};return;}
  const[id,opts,ans,note]=R[i],p=BYID.get(id),t=d3.sum(p.pal,c=>c[4]);
  el.innerHTML=`<div class="q2r"><div class="q2pal">${p.pal.map(c=>`<i style="flex:${c[4]/t};background:${c[0]}"></i>`).join("")}</div>
   <div class="q2photo"><img src="img/feat/${id.split(":")[1]}.jpg" alt="${esc(p.b)} ${esc(p.n)}"></div></div>
   <p class="note">Palette ${i+1} of ${R.length}. Each stripe is one color, as wide as its share of the package.</p>
   <div class="q2opts">${opts.map(o=>`<button class="pill" data-o="${o}">${o}</button>`).join("")}</div><p class="lab-reveal q2ans"></p>`;
  el.querySelectorAll(".q2opts button").forEach(b=>b.onclick=()=>{const ok=b.dataset.o===ans;if(ok)score++;
   el.querySelectorAll(".q2opts button").forEach(x=>{x.disabled=true;x.classList.toggle("on",x.dataset.o===ans);});
   el.querySelector(".q2r").classList.add("open");
   el.querySelector(".q2ans").innerHTML=`<b>${ok?"Yes.":"Not quite."}</b> It is ${esc(title(p.b))}, from ${ans.toLowerCase()}. ${note} <button class="pill" id="q2next">${i<R.length-1?"Next palette":"See how you did"}</button>`;
   $("#q2next").onclick=()=>{i++;draw();};});
 }
 draw();
})();
})();
