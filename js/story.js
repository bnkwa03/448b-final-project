// Narrative layer: the opening product, the lavender trail, the greens, colour biographies and interludes
(function(){
const {V,QS,$,pct,show,hide,toLab,ink,tile,sw,ALL,BYID,packTip}=K;
const S=window.STORY;
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const title=s=>{s=String(s||"");return s===s.toUpperCase()?s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):s;};

// scroll-driven steps, shared by every sticky stage
K.scrolly=function(stepsSel,fn){
 const steps=[...document.querySelectorAll(stepsSel+" .step")];let cur=-1;
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const s=+e.target.dataset.s;steps.forEach(x=>x.classList.toggle("on",x===e.target));if(s!==cur){cur=s;fn(s);}});},{rootMargin:"-45% 0px -45% 0px"});
 steps.forEach(s=>io.observe(s));fn(0);
};
// reveal-on-view for interludes
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");seen.unobserve(e.target);}}),{rootMargin:"0px 0px -20% 0px"});
K.goShade=(hex,why)=>{if(K.shadeGo){K.shadeGo(hex,why);document.getElementById("explore").scrollIntoView({behavior:"smooth"});}};

function card(p,opt={}){
 const img=p.img?`<img src="${p.img}" alt="${esc(p.b)} ${esc(p.n)}" loading="lazy">`:"";
 return `<div class="pcard"><div class="im">${img}</div><div class="t">${esc(title(p.b))}<span>${esc(p.c)}</span></div>${opt.m?`<div class="mh"><i style="background:${p.m}"></i>${p.m}</div>`:""}<div class="cl">${(p.q||[]).filter(q=>QS.includes(q)).map(q=>`<em class="${opt.hit===q?"hit":""}">${q}</em>`).join("")||'<em>no promises coded</em>'}</div></div>`;
}
const palBar=(pal,h)=>`<div class="palbar" style="height:${h||120}px">${pal.map(c=>`<i style="flex:${c[1]};background:${c[0]}"></i>`).join("")}</div>`;

/* ---------- meet a product ---------- */
(function(){
 const H=S.hero,st=$("#meet-stage");
 const MK=[[0.63,0.487,"Unrefined shea butter"],[0.30,0.551,"Normal to very dry hair"],[0.84,0.565,"Traditional, authentic West African fair trade ingredients"],[0.50,0.735,"Beauty, equality, empowerment"]];
 const QUAL=[["naturalness","unrefined shea butter, lavender"],["trust","fair trade; beauty, equality, empowerment"],["comfort","normal to very dry hair"]];
 const NAMES=["lavender body","translucent shoulder","shadowed base","yellow pump"];
 st.innerHTML=`<div class="bottle" id="bottle"><img class="base" src="img/feat/hero.jpg" alt="Alaffia Everyday Shea Shampoo, lavender">${[0,1,2,3].map(i=>`<img class="ov" src="img/feat/hero_c${i}.png" alt="">`).join("")}${MK.map((m,i)=>`<span class="mk" style="left:${m[0]*100}%;top:${m[1]*100}%">${i+1}</span>`).join("")}</div>
 <div class="mside">
  <div data-p="0"><p class="st-h">Shampoo aisle</p><div class="bighex" style="font-family:var(--serif);font-size:clamp(28px,3.4vw,44px)">Everyday Shea Shampoo</div><p style="color:var(--ink2);margin:0">Alaffia · 950 mL · one of 1,410 packs</p></div>
  <div data-p="1">${MK.map((m,i)=>`<div class="quote"><i>${i+1}</i><span>${m[2]}</span></div>`).join("")}</div>
  <div data-p="2">${QUAL.map(([q,e])=>`<div class="qual"><b>${q}</b><span>from "${e}"</span></div>`).join("")}<p class="stnote">Three of twenty possible qualities. The other seventeen, from luxury to excitement, are absent.</p></div>
  <div data-p="3">${H.pal.slice(0,4).map((c,i)=>`<div class="crow" data-i="${i}"><i style="background:${c[0]}"></i><div><b>${c[0]}</b>${pct(c[1])} of the bottle, the ${NAMES[i]}</div></div>`).join("")}<p class="stnote">Four more colors, each under 3%, cover the lettering and its shadows.</p></div>
  <div data-p="4"><div class="bighex">#A98DCD</div>${palBar(H.pal.map(c=>[c[0],c[1]]))}<div class="pallab">${H.pal.map(c=>`<span><i style="background:${c[0]}"></i>${c[0]} ${c[1]>=0.01?pct(c[1]):"<1%"}</span>`).join("")}</div><button class="xbtn" data-x="#A98DCD">Explore this lavender's neighborhood ↓</button></div>
  <div data-p="5"><div class="sum2"><div><h5>The palette</h5>${palBar(H.pal.map(c=>[c[0],c[1]]),64)}</div><div><h5>The promises</h5>${QUAL.map(q=>`<span class="tagq">${q[0]}</span>`).join("")}</div></div><p class="stnote" style="font-size:15px;color:var(--ink2)">One palette and one set of promises per pack, 1,410 times over.</p></div>
 </div>`;
 st.querySelector(".xbtn").onclick=()=>K.goShade("#A98DCD","The lavender from Alaffia's bottle. Its neighborhood is the most aisle-specific shade on the shelf.");
 const B=$("#bottle"),ovs=[...B.querySelectorAll(".ov")],mks=[...B.querySelectorAll(".mk")],panes=[...st.querySelectorAll(".mside>div")],rows=[...st.querySelectorAll(".crow")];
 let timers=[];
 K.scrolly("#meet-steps",s=>{
  timers.forEach(clearTimeout);timers=[];
  panes.forEach(p=>p.classList.toggle("off",+p.dataset.p!==s));
  mks.forEach(m=>m.classList.toggle("on",s===1||s===2));
  B.classList.toggle("dim",s===3);
  ovs.forEach(o=>o.style.opacity=0);rows.forEach(r=>r.classList.remove("on"));
  if(s===3)ovs.forEach((o,i)=>timers.push(setTimeout(()=>{o.style.opacity=1;rows[i].classList.add("on");},250+i*550)));
  B.style.transform=s===5?"scale(.86)":"none";
 });
})();

/* ---------- follow the lavender ---------- */
(function(){
 const L=S.lav,st=$("#follow-stage"),byId=new Map(L.members.map(m=>[m.id,m]));
 const hero=Object.assign({},S.hero,{img:"img/feat/hero.jpg",m:"#A98DCD"});
 const EXP=["obf:0018787774328","obf:0850056288972","obf:0381519493379"].map(i=>byId.get(i));
 const UNX=["off:0687456283142","off:0888849015771","off:0850009682819","off:8001120970855"].map(i=>byId.get(i));
 const T=L.tests,QL=["naturalness","health","indulgence","trust","effectiveness","purity"];
 const shelfN=ALL.length,catShare=c=>ALL.filter(p=>p.c===c).length/shelfN;
 st.innerHTML=`<div class="sw-big" style="background:#A98DCD"><span>#A98DCD</span></div>
  <div class="chips layer-c">${L.members.map(m=>`<div style="background:${m.m}" title="${m.m}"></div>`).join("")}</div>
  <div class="fbars hide" id="fbars"></div>
  <div class="pcards" id="fcards"></div>`;
 const chips=st.querySelector(".chips"),fb=$("#fbars"),fc=$("#fcards");
 function cards(list,hit){fc.style.opacity=0;setTimeout(()=>{fc.innerHTML=list.map(p=>card(p,{m:true,hit})).join("");fc.style.opacity=1;},220);}
 function claimBars(hl){const mx=0.7;fb.innerHTML=`<p class="st-h">What the ${T.naturalness.n} coded lavender packs promise</p>`+QL.map(q=>{const t=T[q];return`<div class="fb${q===hl?" hl":""}"><span>${q}</span><span class="tr"><i style="width:${t.s/mx*100}%"></i><em style="left:${t.b/mx*100}%"></em></span><span class="v">${t.k}/${t.n}</span></div>`;}).join("")+
  `<p class="stnote">${hl?`Trust: 33% against 15% for the shelf, ${T.trust.cl.toFixed(1)} times what these packs' aisles predict. Before correction p = ${T.trust.p}. After correcting for 1,092 tests, q = ${T.trust.qf.toFixed(2)}, far from significant.`:`Bars show the lavender packs. The <span style="color:#e0a96d">mark</span> shows all 1,331 coded packs.`}</p>`;}
 function aisleBars(){const cs=L.cats.slice(0,6),mx=6;fb.innerHTML=`<p class="st-h">Where the 22 lavender packs come from</p>`+cs.map(([c,n])=>`<div class="fb${c==="Shampoo"?" hl":""}"><span>${c}</span><span class="tr"><i style="width:${n/mx*100}%"></i><em style="left:${catShare(c)*22/mx*100}%"></em></span><span class="v">${n}</span></div>`).join("")+
  `<p class="stnote">The <span style="color:#e0a96d">mark</span> shows how many packs each aisle would contribute if the shade were spread evenly across the shelf. Shampoo's excess, ${L.spec.lift.toFixed(1)} times by brand, survives correction (q = ${L.spec.q.toFixed(2)}).</p>`;}
 K.scrolly("#follow-steps",s=>{
  chips.style.opacity=s===0?1:(s<=2?0.35:0);
  fb.classList.toggle("hide",s<3);st.classList.toggle("bars",s>=3);
  if(s===0)fc.innerHTML="";
  if(s===1)cards(EXP);
  if(s===2)cards(UNX);
  if(s===3){claimBars();cards(UNX);}
  if(s===4){claimBars("trust");cards(UNX.concat([]),"trust");}
  if(s===5){aisleBars();cards([hero].concat(EXP));}
 });
})();

/* ---------- the greens ---------- */
(function(){
 const G=S.greens,st=$("#green-stage");
 const LINE=["Face skincare's green","Energy drinks' green","Soda's green","Chocolate's teal"];
 st.innerHTML=`<div class="gsw">${G.map((g,i)=>`<button style="background:${g.hex};color:${ink(g.hex)}" data-i="${i}" aria-label="Explore ${g.hex}">${g.hex}</button>`).join("")}</div>
  <div class="gcap hide" id="gcap"></div>
  <div class="units hide" id="units">
   ${[["Sodas",[[33,7,"claim naturalness"],[33,2,"do not"]]],["Yogurts",[[45,2,"claim naturalness"],[24,3,"do not"]]]].map(([a,gs])=>`<div class="urow"><h5>${a}</h5><div class="grp">${gs.map(([n,k,l])=>`<div><span>${k} of ${n} that ${l} carry green</span><div class="ug">${d3.range(n).map(i=>`<i class="${i<k?"g":""}"></i>`).join("")}</div></div>`).join("")}</div></div>`).join("")}
   <p class="stnote">Each square is one coded pack. Green means a green covering at least 10% of the pack.</p></div>`;
 const btn=[...st.querySelectorAll(".gsw button")],cap=$("#gcap"),un=$("#units"),gs=st.querySelector(".gsw");
 btn.forEach(b=>b.onclick=()=>{const g=G[+b.dataset.i];K.goShade(g.hex,`${LINE[+b.dataset.i]}. ${g.spec.top} is ${g.spec.lift.toFixed(1)} times more common among its brands than on the shelf.`);});
 K.scrolly("#green-steps",s=>{
  st.classList.toggle("all",s===0);
  gs.classList.toggle("hide",s===5);un.classList.toggle("hide",s!==5);
  btn.forEach((b,i)=>{b.classList.toggle("on",s-1===i);b.classList.toggle("dim",s>=1&&s<=4&&s-1!==i);});
  if(s>=1&&s<=4){const g=G[s-1],top=g.cats[0];
   cap.innerHTML=`<div class="bighex">${g.hex}</div><p class="ln">${LINE[s-1]}. ${top[1]} of its ${g.n} packs are ${top[0].toLowerCase()}. Counted by brand, that is ${g.spec.lift.toFixed(1)} times the aisle's share of the shelf.</p><div class="pcards" style="position:relative;margin-top:18px">${g.ex.map(p=>card(p)).join("")}</div>`;
   cap.classList.remove("hide");}else cap.classList.add("hide");
 });
})();

/* ---------- colour biographies ---------- */
function bio(sel,o){
 const B=S.bios[o.hex],el=$(sel);if(!el)return;
 el.innerHTML=`<div class="wrap"><div class="bio-in">
  <div class="bio-sw" style="background:${o.hex};color:${ink(o.hex)}"><span class="nick">${o.nick}</span><span class="bighex" style="color:inherit">${o.hex}</span></div>
  <div class="bio-tx"><p class="kick">${o.kick}</p><h3>${o.title}</h3>${o.paras.map(p=>`<p>${p}</p>`).join("")}
   <div class="stats">${o.stats.map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join("")}</div>
   <p class="st-h">Packs in this shade</p><div class="strip"></div>
   <button class="xbtn" style="margin-top:16px">Open ${o.hex} in the shade map ↑</button></div></div></div>`;
 const strip=el.querySelector(".strip");
 (o.ids||B.ex.map(p=>p.id)).map(i=>BYID.get(i)).filter(Boolean).slice(0,8).forEach(p=>{const t=document.createElement("div");t.className="tile";tile(t,p);t.onmousemove=e=>packTip(e,p);t.onmouseleave=hide;strip.appendChild(t);});
 el.querySelector(".xbtn").onclick=()=>K.goShade(o.hex,o.why);
 seen.observe(el);
}
const tc=S.bios["#6C4434"].tests,tg=S.bios["#BEC6CF"].tests,tw=S.bios["#E3E1DC"].tests;
bio("#bio-cocoa",{hex:"#6C4434",nick:"Cocoa",kick:"The one rule, almost",why:"The chocolate brown. Indulgence is common here, but mostly because of the aisles it lives in.",
 title:"#6C4434 comes closest to a rule, and the rule is mostly chocolate.",
 paras:[`Of the ${tc.indulgence.n} coded packs that carry this brown, <b>${tc.indulgence.k}</b> promise indulgence, ${pct(tc.indulgence.s)} against ${pct(tc.indulgence.b)} across the shelf. Before accounting for aisles, it is the only pairing of shade and promise in the whole study that survives the correction for multiple tests.`,
  `Then the aisles come in. This brown lives on breakfast cereals, ice creams, biscuits and protein bars, where indulgence is already the point, and once those aisles are accounted for the excess shrinks to about ${tc.indulgence.cl.toFixed(1)} times, within the range of chance. The only printed word that clings to any shade the same way is "chocolate", on a neighboring darker brown. Brown is less a lifestyle than a flavor.`],
 stats:[[S.bios["#6C4434"].n,"packs carry it"],[pct(tc.indulgence.s),"promise indulgence"],[pct(tc.indulgence.b),"of all coded packs do"],[tc.indulgence.cl.toFixed(1)+"×","once aisles are counted"]]});
bio("#bio-grey",{hex:"#BEC6CF",nick:"Calm grey",kick:"The closest thing to a mood",why:"The pale blue-grey of tranquility, the strongest shade and promise pairing in the data, which still falls short of the correction.",
 title:"#BEC6CF, a pale blue-grey, is the color of calm, as far as any color is.",
 paras:[`Packs that promise tranquility give 5.1% of their surface to this blue-grey, against 1.2% for everyone else, and the gap holds when brands are resampled. Among the ${tg.tranquility.n} coded packs that carry it, <b>${tg.tranquility.k}</b> promise tranquility, about ${tg.tranquility.cl.toFixed(0)} times what their aisles predict. It is the strongest pairing of a shade and a promise that I found anywhere.`,
  `It is still not quite strong enough. After correcting for the 1,092 pairings tested, it falls short (q = ${tg.tranquility.qf.toFixed(2)}), so treat it as a lead rather than a law. And not one of those ${tg.luxury.n} packs promises luxury. Packs that do promise luxury use this grey about a quarter as often as everyone else, so the color of calm is, apparently, not the color of money.`],
 stats:[[S.bios["#BEC6CF"].n,"packs carry it"],[tg.tranquility.k+" of "+tg.tranquility.n,"promise tranquility"],[tg.tranquility.cl.toFixed(1)+"×","what their aisles predict"],[tg.luxury.k,"promise luxury"]]});
bio("#bio-white",{hex:"#E3E1DC",nick:"Plain white",kick:"A conspicuous absence",why:"Plain white goes everywhere except luxury.",
 title:"Luxury will wear almost anything except #E3E1DC.",
 paras:[`This plain, slightly warm white sits on ${S.bios["#E3E1DC"].n} packs from ${S.bios["#E3E1DC"].brands} brands, spread across more aisles than almost any other shade. Not one of the ${tw.luxury.n} with coded promises claims luxury, where about ${Math.round(tw.luxury.b*tw.luxury.n)} would be expected, and packs that promise luxury give it about a fifth as much of their surface as other packs do.`,
  `What luxury wears instead is not one thing. The 64 packs that promise it run from Schweppes' orange, with its royal crest and 1783, to OGX's molten gold "exotic jungle journey" conditioner, and the cart above showed that their palettes are no more alike than a random handful of products.`],
 stats:[[S.bios["#E3E1DC"].n,"packs carry it"],["0 of "+tw.luxury.n,"promise luxury"],["~"+Math.round(tw.luxury.b*tw.luxury.n),"expected from the shelf"],["0.19×","luxury's share of it"]],
 ids:[S.odd.schw.id,S.odd.ogx.id].concat(S.bios["#E3E1DC"].ex.map(p=>p.id)).slice(0,8)});

/* ---------- interludes ---------- */
function odd(p,h,txt){const P=BYID.get(p.id),s=d3.sum(P.pal,c=>c[4]);
 return`<div class="odd"><div class="ph"><img src="${p.img}" alt="${esc(p.b)} ${esc(p.n)}" loading="lazy"></div><div><h4>${h}</h4><p>${txt}</p><div class="pal">${P.pal.map(c=>`<i style="flex:${c[4]/s};background:${c[0]}"></i>`).join("")}</div><div class="cl">${P.cl.map(q=>`<span class="tagq">${q}</span>`).join("")}</div></div></div>`;}
$("#odd-wb").innerHTML=`<div class="wrap"><p class="kick">Two misfits</p><div class="odd-in two">
 ${odd(S.odd.wb,"The loudest thing in the quietest aisle",`Protein powders are the most neutral aisle on the shelf, with three quarters of tubs led by white, grey or black. Women's Best Fit Whey is hot pink. Ninety percent of its surface is in color, against a median of 28% for its aisle, and it is one of only 3 of the 76 protein powders that promise luxury.`)}
 ${odd(S.odd.emj,"The quietest thing promising excitement",`Packs that promise excitement are among the most colorful on the shelf, with a median of 58% of their surface in color. Every Man Jack's Harry Potter body wash set promises potions and defense against the dark arts in a box that is almost entirely black and grey, with 98% of its surface in neutrals.`)}
 </div><p class="note" style="margin-top:22px">Individual packs are illustrations, chosen because they are unusual. They are not evidence on their own.</p></div>`;
$("#odd-twins").innerHTML=`<div class="wrap"><p class="kick">Twins</p><h3 class="mid" style="margin-top:0">Same aisle, same cream, different lives.</h3><div class="prose"><p>Doppelgängers do not need to cross aisles. Aveeno's baby bath and Native's coconut and vanilla body wash are among the closest pairs of palettes in the same aisle, at a palette distance of 0.024. Aveeno promises calm, comfort, trust and a little indulgence. Native promises naturalness and purity. They share nothing.</p></div>
 <div class="twins">${[[S.odd.aveeno,"Aveeno, calming comfort bath","calming; comfort; gently; pediatricians and dermatologists"],[S.odd.native,"Native, coconut and vanilla body wash","sulfate, paraben and dye free; clean ingredients"]].map(([p,h,e])=>odd(p,h,`The words behind its promises: ${e}.`)).join("")}</div></div>`;
document.querySelectorAll(".interlude").forEach(el=>seen.observe(el));
})();
