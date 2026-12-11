(function(){
const {M,V,QS,$,pct,show,hide,toHex,toLab,dE,fam,ink,tile,sw,ALL,BYID,CODED,BASEQ,packTip}=K;
function clusterPal(packs,thr,brandWeighted){
 const cols=[];const bc=d3.rollup(packs,v=>v.length,p=>p.bn);
 for(const p of packs){const t=d3.sum(p.pal,c=>c[4])||1,w=brandWeighted?1/bc.get(p.bn):1;for(const c of p.pal)cols.push({lab:[c[1],c[2],c[3]],w:c[4]/t*w,p});}
 cols.sort((a,b)=>b.w-a.w);const cl=[];
 for(const c of cols){let k=cl.find(k=>dE(k.lab,c.lab)<thr);if(!k){k={lab:c.lab.slice(),w:0,ps:new Set(),bs:new Set()};cl.push(k);}const t=k.w+c.w;k.lab=k.lab.map((v,i)=>(v*k.w+c.lab[i]*c.w)/t);k.w=t;k.ps.add(c.p);k.bs.add(c.p.bn);}
 const W=d3.sum(cl,k=>k.w)||1;cl.forEach(k=>{k.share=k.w/W;k.hex=toHex(...k.lab);});return cl.sort((a,b)=>b.w-a.w);}
const oneEach=(ps,n,key=p=>p.bn)=>{const s=new Set(),o=[];for(const p of ps){const k=key(p);if(!s.has(k)){s.add(k);o.push(p);if(o.length>=n)break;}}return o;};

/* ---------- the lifestyle cart ---------- */
(function(){
 const ASK={tranquility:"a calmer life",strength:"to feel stronger",luxury:"a little luxury",naturalness:"to live more naturally",indulgence:"to treat myself",health:"to be healthier",effectiveness:"things that actually work",purity:"something cleaner",trust:"something I can trust",excitement:"more excitement",nostalgia:"the good old days",comfort:"more comfort",sophistication:"more sophistication",innocence:"something gentle"};
 const qs=QS.filter(q=>V.life[q].n>=30).sort((a,b)=>V.life[b].n-V.life[a].n);let sel=["tranquility"],seed={};
 function words(){$("#look-words").innerHTML=qs.map(q=>`<button class="pill${sel.includes(q)?" on":""}" data-q="${q}">I want ${ASK[q]}</button>`).join("");
  document.querySelectorAll("#look-words button").forEach(b=>b.onclick=()=>{const q=b.dataset.q;sel=[q];words();draw();coh();});
}
 function fill(q,cart){
  const ps=d3.shuffle(CODED.filter(p=>p.cl.includes(q)&&p.om));const items=oneEach(ps,8,p=>p.c);
  cart.html("");items.forEach((p,i)=>{const it=cart.append("div").attr("class","it in");const t=it.append("div").attr("class","tile");tile(t.node(),p);it.append("div").text(p.c);t.on("mousemove",e=>packTip(e,p)).on("mouseleave",hide);setTimeout(()=>it.classed("in",false),60+i*70);});}
 const NOTE={tranquility:["#BEC6CF","Look for the pale blue-grey. Products promising calm use it about four times as often as other products."],
  luxury:["#E3E1DC","Notice what is missing. Luxury products use plain white about a fifth as often as everyone else."],
  strength:["#E37637","Strength leans on a deep orange and near-black."],
  nostalgia:["#DD4641","Nostalgia likes a bright tomato red."]};
 function board(q,el){
  const L=V.life[q],rows=L.rows;const bd=el.append("div").attr("class","board side2");const b=bd.append("div").attr("class","bl"),br=bd.append("div").attr("class","br");
  b.append("p").attr("class","ask").text(ASK[q].charAt(0).toUpperCase()+ASK[q].slice(1));b.append("div").attr("class","n").text(`${L.n} products promise ${q}`);
  const cart=b.append("div").attr("class","cart");fill(q,cart);
  b.append("button").attr("class","pill shuffle").text("Fill another cart").on("click",()=>fill(q,cart));
  br.append("h4").text("The colors of every product making this promise");
  const pal=rows.slice().sort((a,b)=>b.a-a.a).slice(0,16),tot=d3.sum(pal,r=>r.a);
  br.append("div").attr("class","chips").html(pal.map(r=>`<div style="flex:${r.a/tot};background:${r.hex}" data-k="${r.k}"></div>`).join(""));
  br.selectAll(".chips div").on("mousemove",function(e){const r=rows.find(x=>x.k===+this.dataset.k);show(e,`${sw(r.hex)}<b class="mono">${r.hex}</b><br>${pct(r.a)} of these products' surface<br><span class="m">${pct(r.b)} for everyone else</span>`);}).on("mouseleave",hide);
  const up=rows.filter(r=>r.a>=0.01&&r.up).sort((a,b)=>b.ratio-a.ratio)[0];
  const nt=NOTE[q]||(up?[up.hex,`Its most distinctive shade is ${up.hex}, used about ${up.ratio.toFixed(1)} times as often as by other products. Everything else looks like everything else.`]:null);
  if(nt)br.append("p").attr("class","lnote").html(`<i style="background:${nt[0]}"></i><span>${nt[1]}</span>`);
 }
 function draw(){const el=d3.select("#look-boards").html("").classed("two",sel.length>1);sel.forEach(q=>board(q,el));
  if(sel.length>1){const s=V.sim.find(o=>(o.a===sel[0]&&o.b===sel[1])||(o.a===sel[1]&&o.b===sel[0]));
   if(s)d3.select("#look-boards").append("p").attr("class","note").style("grid-column","1 / -1").text(s.ratio<1.1?`These two lives are dressed almost alike. Their palettes are no further apart than two random groups of products of the same sizes would be (${s.ratio.toFixed(2)} times the typical difference). That is true of 33 of the 91 possible pairs.`:`These two palettes are further apart than two random groups of products of the same sizes would be, by a factor of ${s.ratio.toFixed(2)}.`);}}
 // coherence: are products that promise the same life more alike than random?
 const C=window.STORY.coher,CA=window.STORY.coherA;
 function coh(){
  const Ls=qs.map(q=>({k:q,lab:q,...C[q]})).sort((a,b)=>a.d-b.d),As=Object.entries(CA).map(([k,v])=>({k,lab:k,...v})).sort((a,b)=>a.d-b.d);
  const el=d3.select("#coher").html("");
  el.append("h4").text("None of the fourteen promises looks more alike than a random group of products. Eight of the 23 aisles do.");
  el.append("p").attr("class","note").html("Each dot is the average color distance between two products in a group, further left when the group looks more alike. The grey band is the range for random groups of the same size. A filled dot sits outside its band.");
  const W=1000,rh=19,top=34,col=[{x0:150,list:Ls,t:"Products that promise"},{x0:660,list:As,t:"Products in the aisle"}],cw=320;
  const H=top+Math.max(Ls.length,As.length)*rh+30;
  const x=d3.scaleLinear().domain([0.09,0.136]);
  const svg=el.append("svg").attr("viewBox",`0 0 ${W} ${H}`).attr("role","img").attr("aria-label","Color coherence of promises and aisles compared with random groups");
  for(const c of col){x.range([c.x0,c.x0+cw]);const g=svg.append("g");
   g.append("text").attr("class","cl").attr("x",c.x0).attr("y",14).style("fill","var(--mute)").text(c.t);
   g.append("text").attr("class","cl").attr("x",c.x0).attr("y",H-6).style("fill","var(--mute)").text("← more alike");
   g.append("text").attr("class","cl").attr("x",c.x0+cw).attr("y",H-6).attr("text-anchor","end").style("fill","var(--mute)").text("more varied →");
   c.list.forEach((d,i)=>{const y=top+i*rh,on=sel.includes(d.k),out=d.d<d.lo||d.d>d.hi;
    g.append("text").attr("class","cl"+(on?" sel":"")).attr("x",c.x0-10).attr("y",y+4).attr("text-anchor","end").text(d.lab.length>26?d.lab.slice(0,25)+"…":d.lab);
    g.append("rect").attr("x",x(d.lo)).attr("width",x(d.hi)-x(d.lo)).attr("y",y-4).attr("height",8).attr("rx",4).attr("fill","#2c2925");
    g.append("circle").attr("cx",x(d.d)).attr("cy",y).attr("r",on?6:4.5).attr("fill",out?"#efe9df":"var(--bg)").attr("stroke",on?"#e0a96d":"#efe9df").attr("stroke-width",on?2.5:1.5)
     .on("mousemove",e=>show(e,`<b>${d.lab}</b><br>${d.n} products · average distance ${d.d.toFixed(3)}<br><span class="m">random groups of this size: ${d.lo.toFixed(3)} to ${d.hi.toFixed(3)}</span>`)).on("mouseleave",hide);});}
  el.append("p").attr("class","note").style("margin-top","10px").text("Excitement products sit right at the varied edge of their band, and sodas, energy drinks, and biscuits are more varied than random. Distances compare the four largest colors of two products, weighted by area.");
 }
 words();draw();coh();
})();

/* ---------- color families as moodboards ---------- */
(function(){
 const FAM=[["The Clean Slate","Light and quiet. About three colors, lots of white space. Face care, lotion, yogurt."],
  ["The Warm Optimist","Warm and bright, the most colorful family. Teas, sodas, protein bars."],
  ["The Dark Horse","Dark and moody, with restrained accents. Protein powders, chocolate, coffee."],
  ["The Maximalist","Busy and high-contrast, around seven colors. Chips, supplements, cereal."]];
 const S=V.seasons;
 $("#families").innerHTML=S.map((s,i)=>{const mem=ALL.filter(p=>p.season===s.k),pal=clusterPal(mem,0.08,true).slice(0,7);
  const ex=oneEach(d3.shuffle(mem.filter(p=>p.om)),9);
  return`<div class="fam"><div class="fpal">${pal.map(k=>`<i style="flex:${k.share};background:${k.hex}"></i>`).join("")}</div><h4>${FAM[i][0]}</h4><p>${FAM[i][1]}</p><div class="fgrid" data-i="${i}"></div><span class="fn">${pct(s.n/1410)} of products</span></div>`;}).join("");
 S.forEach((s,i)=>{const mem=ALL.filter(p=>p.season===s.k);const g=document.querySelector(`.fgrid[data-i="${i}"]`);
  for(const p of oneEach(d3.shuffle(mem.filter(p=>p.om)),9)){const t=document.createElement("div");t.className="tile";tile(t,p);t.onmousemove=e=>packTip(e,p);t.onmouseleave=hide;g.appendChild(t);}});
})();

/* ---------- VII. seasons ---------- */
(function(){
 const INFO=[
  {name:"The Clean Slate",d:"Light, quiet, and sparing, with about three colors per product. Face care, lotion, yogurt, and body wash are its natural habitat.",c:"Claims naturalness on 66% of products, about 18% more often than its aisles predict. This is the only leaning among the four groups that survives a correction for multiple tests."},
  {name:"The Warm Optimist",d:"Warm and saturated, the most intensely colored group. Teas, herbal teas, sodas, and protein bars.",c:"Leans toward nostalgia, claimed about 27% more often than its aisles predict, although the difference could be chance."},
  {name:"The Dark Horse",d:"Dark and muted, with restrained accents. Protein powders, chocolates, and coffees.",c:"Leans toward strength and sophistication, each claimed 35% to 40% more often than its aisles predict, and away from trust, claimed about 30% less often, although none of these differences survives the correction."},
  {name:"The Maximalist",d:"Busy and high in contrast, with about seven colors per product, and the largest group. Chips, supplements, cereals, and teas.",c:"Claims trust about 13% more often than its aisles predict, a difference that could be chance."}];
 const S=V.seasons;let cur=0;const members=k=>ALL.filter(p=>p.season===k);
 const pals=S.map(s=>clusterPal(members(s.k),0.08,true).slice(0,8));
 $("#s-tabs").innerHTML=S.map((s,i)=>`<button data-k="${i}" class="${i===cur?"on":""}"><b>${INFO[i].name}</b><div class="strip">${pals[i].map(k=>`<i style="flex:${k.share};background:${k.hex}"></i>`).join("")}</div><span>${s.n} products · ${pct(s.n/1410)}</span></button>`).join("");
 const W=760,H=520,x=d3.scaleLinear().domain([0,0.14]).range([40,W-14]).clamp(true),y=d3.scaleLinear().domain([0.2,0.95]).range([H-30,12]).clamp(true);
 const svg=d3.select("#s-map").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
 svg.append("text").attr("class","wall-lab").attr("x",W-14).attr("y",H-8).attr("text-anchor","end").text("more intense color →");
 svg.append("text").attr("class","wall-lab").attr("x",40).attr("y",H-8).text("muted");svg.append("text").attr("class","wall-lab").attr("x",44).attr("y",22).text("↑ lighter");
 const pts=svg.append("g").selectAll("rect").data(ALL.filter(p=>p.L!=null)).join("rect").attr("x",p=>x(p.C)-3.5).attr("y",p=>y(p.L)-3.5).attr("width",7).attr("height",7).attr("rx",1.5).attr("fill",p=>p.lead)
  .on("mousemove",(e,p)=>packTip(e,p,`<br><span class="m">${INFO[p.season].name}</span>`)).on("mouseleave",hide).on("click",(e,p)=>{cur=p.season;draw();});
 function draw(){
  document.querySelectorAll("#s-tabs button").forEach(b=>b.classList.toggle("on",+b.dataset.k===cur));
  pts.transition().duration(400).style("opacity",p=>p.season===cur?1:0.12);
  const s=S[cur],I=INFO[cur],c=d3.select("#s-card").html("");
  c.append("h3").text(I.name);c.append("div").attr("class","sp-n").text(`${s.n} products, ${pct(s.n/1410)} of all products`);
  c.append("div").attr("class","strip").style("display","flex").style("height","26px").style("border-radius","3px").style("overflow","hidden").style("margin","12px 0").html(pals[cur].map(k=>`<i style="flex:${k.share};background:${k.hex}"></i>`).join(""));
  c.append("p").text(I.d);c.append("p").text(I.c);
  const f=s.feat;c.append("p").attr("class","note").text(`Average lightness ${f.L.toFixed(2)}, color intensity ${f.C.toFixed(3)}, about ${Math.round(f.ncol)} colors covering at least 5% of the product. Most common aisles: ${Object.keys(s.cats).slice(0,4).join(", ").toLowerCase()}.`);
  const ex=oneEach(d3.shuffle(members(s.k).filter(p=>p.om)),12);const gr=c.append("div").attr("class","grid");
  for(const p of ex){const t=gr.append("div").attr("class","tile");tile(t.node(),p);t.on("mousemove",e=>packTip(e,p)).on("mouseleave",hide);}
 }
 document.querySelectorAll("#s-tabs button").forEach(b=>b.onclick=()=>{cur=+b.dataset.k;draw();});
 draw();
})();

/* ---------- VIII. build ---------- */
(function(){
 const cats=d3.rollups(ALL,v=>v.length,p=>p.c).filter(d=>d[1]>=15).map(d=>d[0]).sort();
 let mode="discover",cat="Shampoo",selQ=new Set(),name="",claim="",colors=["#A98DCD","#CDBEBE","#FDD647"],palIdx=0,anyCat="";
 const STARTS=[["Alaffia's bottle",["#A98DCD","#CDBEBE","#FDD647"]],["Calm grey",["#BEC6CF","#AFAAA4","#5A51BA"]],["Cocoa",["#6C4434","#E5C89E","#DD4641"]],["Sage",["#7BAF8F","#EEECE4","#2A221E"]],["Plain white",["#E3E1DC","#2A221E","#63ABD2"]],["Bottle green",["#28472D","#EEECE4","#E8C059"]]];
 const has=(p,q)=>p.cl.includes(q);
 function shape(c){c=c.toLowerCase();if(/soda|energy|sports/.test(c))return"can";if(/shampoo|conditioner|body wash|lotion|deodorant|mouthwash|plant based|fragrance/.test(c))return"bottle";
  if(/toothpaste|sunscreen|lip|hair styling/.test(c))return"tube";if(/yogurt|ice cream|protein powder|supplement|face/.test(c))return"tub";if(/chips|coffee/.test(c))return"bag";if(/chocolate|protein bar/.test(c))return"bar";return"box";}
 const BODY={box:{d:'<rect data-r="0" x="90" y="40" width="180" height="330" rx="6"/><rect data-r="1" x="90" y="BY" width="180" height="BH"/><circle data-r="2" cx="230" cy="200" r="30"/>',ty:130,w:150,by:[40,370]},
  can:{d:'<rect data-r="0" x="105" y="60" width="150" height="300" rx="18"/><rect x="115" y="45" width="130" height="18" rx="6" fill="#bbb"/><rect data-r="1" x="105" y="BY" width="150" height="BH"/><rect data-r="2" x="105" y="300" width="150" height="10"/>',ty:150,w:124,by:[60,360]},
  bottle:{d:'<rect data-r="2" x="155" y="30" width="50" height="40" rx="6"/><path data-r="0" d="M150 70 h60 q50 30 50 80 v200 q0 20 -20 20 h-120 q-20 0 -20 -20 v-200 q0 -50 50 -80z"/><rect data-r="1" x="100" y="BY" width="160" height="BH"/>',ty:190,w:128,by:[150,370]},
  tube:{d:'<path data-r="0" d="M130 30 h100 l30 300 h-160z"/><rect data-r="2" x="155" y="330" width="50" height="40" rx="4"/><path data-r="1" d="M112 BY h136 l6 BH h-148z"/>',ty:140,w:100,by:[60,330]},
  tub:{d:'<rect data-r="2" x="80" y="110" width="200" height="26" rx="6"/><path data-r="0" d="M90 136 h180 l-16 220 h-148z"/><rect data-r="1" x="98" y="BY" width="164" height="BH"/>',ty:200,w:138,by:[136,356]},
  bag:{d:'<path data-r="0" d="M95 50 h170 l10 30 l-10 290 h-170 l-10 -290z"/><rect data-r="1" x="85" y="BY" width="190" height="BH"/><circle data-r="2" cx="250" cy="190" r="22"/>',ty:140,w:140,by:[50,370]},
  bar:{d:'<rect data-r="0" x="40" y="150" width="280" height="120" rx="4"/><rect data-r="1" x="40" y="BY" width="280" height="BH"/><circle data-r="2" cx="285" cy="185" r="18"/>',ty:200,w:220,by:[150,270]}};
 function draw(){
  const sh=shape(mode==="design"?cat:(anyCat||"Shampoo")),B=BODY[sh],prop=+$("#b-prop").value/100;
  const total=B.by[1]-B.by[0],bh=Math.max(10,total*(1-prop)*0.7),byy=B.by[1]-bh-(sh==="bar"?0:total*0.08);
  const svg=d3.select("#b-pack");svg.html('<ellipse cx="180" cy="396" rx="120" ry="9" fill="rgba(0,0,0,.45)"/>'+B.d.replace(/BY/g,byy.toFixed(1)).replace(/BH/g,bh.toFixed(1)));
  svg.selectAll("[data-r]").attr("fill",function(){return colors[+this.dataset.r];}).style("cursor","pointer").on("click",function(){document.getElementById("b-c"+this.dataset.r).click();});
  const lab=toLab(colors[0]),txt=lab[0]>0.62?"#141210":"#f3eee6",nm=(name||"Your brand").toUpperCase();
  function fit(t,max,min){let f=max;t.attr("font-size",f);while(t.node().getComputedTextLength()>B.w&&f>min){f--;t.attr("font-size",f);}return t.node().getComputedTextLength()<=B.w;}
  const ws=nm.split(" ");const t1=svg.append("text").attr("x",180).attr("y",B.ty).attr("text-anchor","middle").attr("fill",txt).attr("font-family","Iowan Old Style,Georgia,serif").attr("font-weight",700).text(nm);
  let two=false;if(!fit(t1,34,16)&&ws.length>1){two=true;const h=Math.ceil(ws.length/2);t1.text(ws.slice(0,h).join(" ")).attr("y",B.ty-14);fit(t1,30,10);svg.append("text").attr("x",180).attr("y",B.ty+14).attr("text-anchor","middle").attr("fill",txt).attr("font-family","Iowan Old Style,Georgia,serif").attr("font-weight",700).text(ws.slice(h).join(" ")).call(t=>fit(t,+t1.attr("font-size"),10));}
  else fit(t1,34,9);
  const cl=(claim||[...selQ].join(" · ")||(mode==="design"?cat:"")).toUpperCase();
  const t2=svg.append("text").attr("x",180).attr("y",B.ty+(two?38:26)).attr("text-anchor","middle").attr("fill",txt).attr("font-size",11).attr("letter-spacing","1.5").text(cl);
  let f=11;while(t2.node().getComputedTextLength()>B.w&&f>7){f-=0.5;t2.attr("font-size",f);}
  if(t2.node().getComputedTextLength()>B.w){let s=cl;while(s.length>3&&t2.node().getComputedTextLength()>B.w){s=s.slice(0,-2);t2.text(s+"…");}}
  $("#b-regions").innerHTML=["Main","Band","Accent"].map((l,i)=>`<label><input type="color" id="b-c${i}" value="${colors[i]}">${l}</label>`).join("");
  [0,1,2].forEach(i=>$("#b-c"+i).oninput=e=>{colors[i]=e.target.value.toUpperCase();draw();if(mode==="discover")side();});
 }
 function ctl(){
  const C=d3.select("#b-ctl").html("");
  if(mode==="design"){
   C.append("label").text("Aisle");const s=C.append("select");s.html(cats.map(c=>`<option ${c===cat?"selected":""}>${c}</option>`).join(""));s.on("change",e=>{cat=e.target.value;selQ.clear();palIdx=0;ctl();});
   const inCat=CODED.filter(p=>p.c===cat),counts=QS.map(q=>[q,inCat.filter(p=>has(p,q)).length]).filter(d=>d[1]>=5).sort((a,b)=>b[1]-a[1]);
   C.append("label").text("Qualities to claim");const qd=C.append("div").attr("class","qs");
   for(const[q,n]of counts)qd.append("button").attr("class","pill"+(selQ.has(q)?" on":"")).html(`${q}<small>${n}</small>`).on("click",()=>{selQ.has(q)?selQ.delete(q):selQ.add(q);palIdx=0;ctl();});
  }else{
   C.append("label").text("Start from a color you have met");
   const st=C.append("div").attr("class","starts");for(const[l,c]of STARTS)st.append("button").html(`<span>${c.map(h=>`<i style="background:${h}"></i>`).join("")}</span>${l}`).on("click",()=>{colors=c.slice();draw();side();});
   C.append("label").text("Compare with");const s=C.append("select");s.html(`<option value="">Every aisle</option>`+cats.map(c=>`<option ${c===anyCat?"selected":""}>${c}</option>`).join(""));s.on("change",e=>{anyCat=e.target.value;draw();side();});
   C.append("p").attr("class","note").style("margin-top","12px").text("Pick the three colors under the package, or click a part of the package, and set how much of it the main color covers.");
  }
  C.append("label").text("Brand name");C.append("input").attr("type","text").attr("maxlength",24).attr("placeholder","Your brand").property("value",name).on("input",e=>{name=e.target.value;draw();});
  C.append("label").text("Claim on the product");C.append("input").attr("type","text").attr("maxlength",40).attr("placeholder","Leave blank to use your qualities").property("value",claim).on("input",e=>{claim=e.target.value;draw();});
  side();draw();
 }
 function side(){
  const S=d3.select("#b-side").html("");
  if(mode==="design"){
   const inCat=CODED.filter(p=>p.c===cat);let set=inCat.filter(p=>[...selQ].every(q=>has(p,q)));let note="";
   if(selQ.size&&set.length<5){set=inCat.filter(p=>[...selQ].some(q=>has(p,q)));note=" Fewer than 5 products make every chosen claim, so this uses products making any of them.";}
   const cl=clusterPal(set,0.07,true).filter(k=>k.bs.size>=2).slice(0,6);
   S.append("h4").style("font-family","var(--sans)").style("font-size","11px").style("letter-spacing",".12em").style("text-transform","uppercase").style("color","var(--mute)").text("Palettes from real products");
   S.append("p").text(`${set.length} ${cat.toLowerCase()} products from ${new Set(set.map(p=>p.bn)).size} brands${selQ.size?` that claim ${[...selQ].join(", ")}`:""}, each brand counted once.${note}`);
   if(!cl.length){S.append("p").text("No palette is shared by at least two brands.");return;}
   const allc=clusterPal(inCat,0.07,true).slice(0,6),at=d3.sum(allc,k=>k.share)||1;
   S.append("p").attr("class","bnote").html(`Colors mostly come with the aisle, not the promise. Compare your palettes with all ${cat.toLowerCase()} products, whatever they promise. Switching promises rarely changes them much.`);
   S.append("div").attr("class","allpal").html(`<div>${allc.map(k=>`<i style="flex:${k.share/at};background:${k.hex}"></i>`).join("")}</div><span>All ${inCat.length} ${cat.toLowerCase()} products</span>`);
   const opt=i=>{const d=cl[i%cl.length],r=cl.filter(k=>k!==d),s=r[0]||d,a=r.slice(1).sort((x,y)=>Math.hypot(y.lab[1],y.lab[2])-Math.hypot(x.lab[1],x.lab[2]))[0]||s;return[d,s,a];};
   const P=S.append("div").attr("class","pals");
   cl.forEach((k,i)=>{const[d,s,a]=opt(i);P.append("div").attr("class","pal"+(i===palIdx?" on":"")).attr("tabindex",0).html([d,d,s,a].map(x=>`<i style="flex:1;background:${x.hex}"></i>`).join("")).on("click",()=>{palIdx=i;colors=[d.hex,s.hex,a.hex];side();draw();});
    P.append("div").attr("class","pl").text(`${d.hex} leads · ${pct(d.share)} of the area · ${d.bs.size} brands`);});
   const[d0]=opt(palIdx);if(!S.attr("data-set")){colors=opt(palIdx).map(x=>x.hex);}
   S.append("h4").style("font-family","var(--sans)").style("font-size","11px").style("letter-spacing",".12em").style("text-transform","uppercase").style("color","var(--mute)").style("margin-top","14px").text("Products behind the main color");
   const gr=S.append("div").attr("class","grid");for(const p of oneEach([...d0.ps],9)){const t=gr.append("div").attr("class","tile");tile(t.node(),p);t.on("mousemove",e=>packTip(e,p)).on("mouseleave",hide);}
  }else{
   const prop=+$("#b-prop").value/100,w=[prop,(1-prop)*0.65,(1-prop)*0.35],labs=colors.map(toLab);
   const pool=CODED.filter(p=>!anyCat||p.c===anyCat);
   const dist=p=>{const top=p.pal.slice(0,4),t=d3.sum(top,c=>c[4]);let a=0,b=0;labs.forEach((l,i)=>{a+=w[i]*d3.min(top,c=>dE(l,[c[1],c[2],c[3]]));});top.forEach(c=>{b+=c[4]/t*d3.min(labs,l=>dE(l,[c[1],c[2],c[3]]));});return(a+b)/2;};
   const ranked=pool.map(p=>({p,d:dist(p)})).sort((a,b)=>a.d-b.d),near=ranked.slice(0,40).map(x=>x.p);
   const ac0=d3.rollups(near,v=>v.length,p=>p.c).sort((a,b)=>b[1]-a[1]),top0=ac0[0],shelf0=ALL.filter(p=>p.c===top0[0]).length/ALL.length;
   const rows0=QS.map(q=>({q,s:near.filter(p=>has(p,q)).length/near.length,b:(anyCat?pool:CODED).filter(p=>has(p,q)).length/(anyCat?pool:CODED).length})),dev=d3.greatest(rows0,r=>Math.abs(r.s-r.b));
   if(!anyCat)S.append("p").attr("class","verdict-big").text(top0[1]>=6&&top0[1]/40>=2*shelf0?`Your colors say ${top0[0].toLowerCase()}.`:"Your colors could belong to almost any aisle.");
   S.append("p").text((!anyCat?(top0[1]>=6&&top0[1]/40>=2*shelf0?`${top0[1]} of the 40 closest real palettes belong to ${top0[0].toLowerCase()}, ${(top0[1]/40/shelf0).toFixed(1)} times that aisle's share of the whole dataset. `:`The 40 closest real palettes are spread across ${ac0.length} aisles. `):"")+(Math.abs(dev.s-dev.b)<0.15?"What those products promise is close to all products together, which is what color usually does.":`Products like these promise ${dev.q} ${dev.s>dev.b?"more":"less"} often than all products (${pct(dev.s)} against ${pct(dev.b)}), but among 40 products a gap like that can easily be chance or simply their aisles.`));
   S.append("p").attr("class","note").text(`The 40 real products${anyCat?` among ${anyCat.toLowerCase()}`:""} whose palettes sit closest to yours.`);
   const gr=S.append("div").attr("class","grid");for(const x of ranked.slice(0,9)){const t=gr.append("div").attr("class","tile");tile(t.node(),x.p);t.on("mousemove",e=>packTip(e,x.p,`<br><span class="m">palette distance ${x.d.toFixed(3)}</span>`)).on("mouseleave",hide);}
   const base=anyCat?pool:CODED;
   const rows=QS.map(q=>({q,s:near.filter(p=>has(p,q)).length/near.length,b:base.filter(p=>has(p,q)).length/base.length})).sort((a,b)=>b.s-a.s).slice(0,6);
   S.append("h4").style("font-family","var(--sans)").style("font-size","11px").style("letter-spacing",".12em").style("text-transform","uppercase").style("color","var(--mute)").style("margin-top","14px").text("What they claim");
   for(const r of rows){const d=S.append("div").attr("class","cb");d.append("span").text(r.q);const b=d.append("span").attr("class","b");b.append("i").style("width",(r.s*100)+"%");b.append("em").style("left",(r.b*100)+"%");d.append("span").attr("class","v").text(pct(r.s));}
   S.append("p").attr("class","note").html(`The <span style="color:#e0a96d">mark</span> shows ${anyCat?"the whole aisle":"all coded products"}. These are the claims of real products with similar colors, not a prediction of how shoppers would read yours.`);
   if(!anyCat){S.append("p").attr("class","note").text(`Their most common aisles are ${ac0.slice(0,3).map(([c,n])=>`${c.toLowerCase()} (${n})`).join(", ")}.`);}
  }
 }
 document.querySelectorAll("#modes button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;document.querySelectorAll("#modes button").forEach(x=>x.classList.toggle("on",x===b));ctl();});
 $("#b-prop").oninput=()=>{draw();if(mode==="discover")side();};
 ctl();
})();

/* ---------- method ---------- */
(function(){
 document.querySelectorAll(".mtabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".mtabs button").forEach(x=>x.classList.toggle("on",x===b));$("#m-colors").hidden=b.dataset.t!=="colors";$("#m-claims").hidden=b.dataset.t!=="claims";});
 const F=window.FIND;let ce=2,cs=0,qe=2,qs=0;
 const EX=[{i:0,fields:[["Brand","Jarritos"],["Name","Mandarin Natural Flavor Soda"],["Labels","natural flavors; no caffeine"]],thin:true,ev:[["naturalness","natural flavor, 100% sugar"]]},
  {i:1,fields:[["Brand","Royal Dansk"],["Name","Danish Butter Cookies"],["Labels","none recorded"]],thin:true,ev:[["nostalgia","Danish butter cookies in a royal tin"],["indulgence","butter cookies"],["luxury","royal crest and tin"],["naturalness","no preservatives"]]},
  {i:2,fields:[["Brand","Harmless Harvest"],["Name","Plain Coconut Yogurt"],["Claims","Fair trade; USDA Organic"],["Read from the photo","NIC (tt NUT"]],thin:false,ev:[["naturalness","USDA Organic"],["trust","Fair trade and organic certification"]]}];
 const pick=(el,cur,fn)=>{$(el).innerHTML=[0,1,2].map(k=>`<button class="${k===cur?"on":""}" data-i="${k}"><img src="img/method/${k}_photo.jpg" alt=""></button>`).join("");$(el).querySelectorAll("button").forEach(b=>b.onclick=()=>fn(+b.dataset.i));};
 function rc(){const ex=F.method[ce],base=`img/method/${ce}_`;
  $("#mc-view").innerHTML=`<img src="${[base+"photo.jpg",base+"cut.png",base+"quant.png"][cs]}" alt="Product, step ${cs+1}">`+(cs===2?`<div class="mpal">${ex.pal.map(d=>`<i style="flex:${d[1]};background:${d[0]}"></i>`).join("")}</div>`:"");
  document.querySelectorAll("#mc-steps button").forEach(b=>b.classList.toggle("on",+b.dataset.step===cs));pick("#mc-pick",ce,i=>{ce=i;rc();});}
 function rq(){const E=EX[qe],v=$("#mq-view");
  if(qs===0)v.innerHTML=`<div class="rec">${E.fields.map(([k,x])=>`<div><span>${k}</span><b>${x}</b></div>`).join("")}</div><p class="note">${E.thin?"Too few words to code reliably, so this product was read from its photo.":"Enough words to code, so this product was read from its record."}</p>`;
  else if(qs===1)v.innerHTML=`<img class="grey" src="img/method/${E.i}_photo.jpg" alt="Greyscale product photo"><p class="note">${E.thin?"The photo the claims were read from, with its colors removed.":"Not needed for this product, whose record held enough words."}</p>`;
  else v.innerHTML=E.ev.map(([q,w])=>`<p style="margin:6px 0"><span class="code shared">${q}</span> ${w}</p>`).join("")+`<p class="note">Read from the ${E.thin?"greyscale photo":"record"}.</p>`;
  document.querySelectorAll("#mq-steps button").forEach(b=>b.classList.toggle("on",+b.dataset.step===qs));pick("#mq-pick",qe,i=>{qe=i;rq();});}
 document.querySelectorAll("#mc-steps button").forEach(b=>b.onclick=()=>{cs=+b.dataset.step;rc();});
 document.querySelectorAll("#mq-steps button").forEach(b=>b.onclick=()=>{qs=+b.dataset.step;rq();});
 rc();rq();
})();
})();
