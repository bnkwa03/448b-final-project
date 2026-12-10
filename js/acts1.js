(function(){
const {M,V,QS,$,pct,show,hide,toHex,dE,fam,FAMS,ink,tile,sw,ALL,CODED,BASEQ,packTip}=K;

/* ---------- hero mosaic ---------- */
(function(){const el=$("#hero-bg");const sh=d3.shuffle(ALL.slice());const R=34,N=70;let h="";for(let r=0;r<R;r++){const row=d3.range(N).map(i=>sh[(r*N+i)%sh.length]).map(p=>`<i style="background:${p.lead}"></i>`).join("");h+=`<div class="hrow${r%2?" rev":""}" style="animation-duration:${150+(r%5)*25}s">${row}${row}</div>`;}el.innerHTML=h;})();

/* ---------- I. the package lab ---------- */
(function(){
 const PAL={luxury:["#4A5433","#E8C059","#CA3C68"],health:["#D6CDC0","#AFAAA4","#E37637"],effectiveness:["#E3E1DC","#6F7084","#63ABD2"],tranquility:["#BEC6CF","#AFAAA4","#5A51BA"]};
 const N={luxury:V.life.luxury.n,health:V.life.health.n,effectiveness:V.life.effectiveness.n,tranquility:V.life.tranquility.n};
 const NOTE={
  luxury:"Packs that claim luxury use plain white about a fifth as often as other packs, and lean toward golds, olives and raspberry.",
  health:"Packs that claim health lean toward pale stone greys with an orange accent, although no shade appears on them even twice as often as on other packs.",
  effectiveness:"Packs that promise effectiveness lean toward cool greys, off-white and clear blue, and use brick red about a third as often as other packs.",
  tranquility:"Packs that claim tranquility use a pale blue-grey nearly four times as often as other packs, with violet accents."};
 const order=["tranquility","luxury","effectiveness","health"]; // fixed, so letters do not hint
 const Qs=[{q:"Which feels the most luxurious?",t:"luxury"},{q:"Which feels the healthiest?",t:"health"},{q:"Which looks the most scientifically credible?",t:"effectiveness"},{q:"Which belongs in the home of someone who has their life together?",t:null}];
 let qi=0;
 const pack=(p)=>`<svg viewBox="0 0 200 260" aria-hidden="true"><ellipse cx="100" cy="248" rx="70" ry="6" fill="rgba(0,0,0,.45)"/>
  <rect x="78" y="14" width="44" height="26" rx="5" fill="${p[2]}"/><path d="M60 40 h80 q16 8 16 26 v160 q0 14 -14 14 h-84 q-14 0 -14 -14 v-160 q0 -18 16 -26z" fill="${p[0]}"/>
  <rect x="44" y="150" width="112" height="44" fill="${p[1]}"/><circle cx="100" cy="112" r="15" fill="${p[2]}"/>
  <text x="100" y="80" text-anchor="middle" font-family="Iowan Old Style,Georgia,serif" font-size="15" font-weight="700" letter-spacing="2" fill="${ink(p[0])}">PRODUCT</text>
  <text x="100" y="176" text-anchor="middle" font-size="7.5" letter-spacing="1.6" fill="${ink(p[1])}">DAILY · 250 ML</text></svg>`;
 function render(picked){
  const Q=Qs[qi];$("#lab-q").textContent=Q.q;
  $("#lab-steps").innerHTML=Qs.map((_,i)=>`<i class="${i<=qi?"on":""}"></i>`).join("");
  const row=d3.select("#lab-row").html("");
  order.forEach((k,i)=>{const b=row.append("button").attr("class","lab-pk"+(picked===k?" pick":"")).attr("aria-label",`Package ${"ABCD"[i]}`).property("disabled",!!picked);
   b.html(pack(PAL[k])+`<div class="letter">${"ABCD"[i]}</div><div class="lab-src">${picked?`Built from the colors of the <b>${N[k]}</b> packs that claim <b>${k}</b>`:""}</div>`);
   b.on("click",()=>render(k));});
  const R=$("#lab-reveal");
  if(!picked){R.innerHTML="";$("#lab-next").hidden=true;return;}
  const L="ABCD"[order.indexOf(picked)];
  if(Q.t){const T="ABCD"[order.indexOf(Q.t)];R.innerHTML=(picked===Q.t?`You picked ${L}, the palette built from packs that claim ${Q.t}. `:`You picked ${L}. The palette built from packs that claim ${Q.t} was ${T}. `)+NOTE[Q.t];}
  else R.innerHTML=`No pack on the shelf claims to have its life together, which is rather the point. You picked ${L}, built from packs that claim ${picked}. ${NOTE[picked]}`;
  const nx=$("#lab-next");nx.hidden=false;nx.textContent=qi<Qs.length-1?"Next question":"Start over";
  nx.onclick=()=>{qi=(qi+1)%Qs.length;render();};
 }
 render();
})();

/* ---------- II. the wall ---------- */
(function(){
 const W=900,H=660,svg=d3.select("#wall-svg").attr("viewBox",`0 0 ${W} ${H}`);
 const packs=d3.shuffle(ALL.slice());
 const neutral=p=>p.chroma<0.03;
 const sortKey=p=>neutral(p)?[0,-p.leadLab[0]]:[1,Math.floor(((p.hue+20)%360)/22),-p.leadLab[0]];
 const cmp=(a,b)=>{const x=sortKey(a),y=sortKey(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)-(y[i]||0);}return 0;};
 const g=svg.append("g"),ann=svg.append("g");
 const rects=g.selectAll("rect").data(packs,p=>p.id).join("rect").attr("rx",1.5).attr("fill",p=>p.lead).attr("stroke",p=>p.leadLab[0]<0.25?"#2c2925":null)
  .on("mousemove",(e,p)=>packTip(e,p)).on("mouseleave",hide).on("click",(e,p)=>packTip(e,p));
 function grid(list,cols,x0,y0,cw){const pos=new Map();list.forEach((p,i)=>pos.set(p.id,[x0+(i%cols)*cw,y0+Math.floor(i/cols)*cw,cw-1.5]));return pos;}
 function rows(groups){ // rows of squares, one row group per category or claim; cell size chosen to fill the height
  const lw=200,rw=96;let cw=16,layout;
  for(;cw>=6;cw-=0.25){const per=Math.floor((W-lw-rw)/cw);let y=6;for(const gp of groups)y+=Math.max(16,Math.max(1,Math.ceil(gp.items.length/per))*cw)+6;if(y<=H-6)break;}
  const per=Math.floor((W-lw-rw)/cw);let y=6;const pos=new Map(),labs=[];
  for(const gp of groups){const n=gp.items.length,lines=Math.max(1,Math.ceil(n/per));gp.items.forEach((p,i)=>pos.set(p.id,[lw+(i%per)*cw,y+Math.floor(i/per)*cw,cw-1.4]));
   labs.push({t:gp.name,y:y+Math.min(cw,14)*0.8,n});y+=Math.max(16,lines*cw)+6;}
  return{pos,labs,lw,rw};}
 const cats=d3.groups(ALL,p=>p.c).filter(d=>d[1].length>=20).map(([c,v])=>({name:c,items:v.slice().sort(cmp),neu:v.filter(p=>["white","grey","black"].includes(p.leadFam)).length/v.length})).sort((a,b)=>b.neu-a.neu);
 const otherC=ALL.filter(p=>!cats.find(c=>c.name===p.c));
 const rare=p=>p.cl.length?p.cl.slice().sort((a,b)=>BASEQ[a]-BASEQ[b])[0]:null;
 const clg=d3.groups(ALL,rare).map(([q,v])=>({name:q||"no coded claims",items:v.slice().sort(cmp),neu:v.filter(p=>["white","grey","black"].includes(p.leadFam)).length/v.length,q}));
 const order=["innocence","tranquility","luxury","sophistication","strength","comfort","purity","nostalgia","excitement","effectiveness","trust","indulgence","health","naturalness",null];
 clg.sort((a,b)=>order.indexOf(a.q)-order.indexOf(b.q));
 const L={};const LAV=new Set(window.STORY.lav.members.map(m=>m.id));
 L[0]=()=>({pos:grid(packs,47,0,10,W/47),hl:p=>LAV.has(p.id)});
 L[1]=()=>({pos:grid(packs.slice().sort(cmp),47,0,10,W/47),hl:p=>["white","grey","black"].includes(p.leadFam)});
 L[2]=()=>({pos:grid(packs.slice().sort(cmp),47,0,10,W/47),hl:p=>p.leadFam==="green"});
 L[3]=()=>{const r=rows(cats.concat([{name:"Other product types",items:otherC.sort(cmp),neu:null}]));r.labs.forEach((l,i)=>{const c=cats[i];l.note=c?pct(c.neu)+" neutral":"";});return r;};
 L[4]=()=>{const r=rows(clg);r.labs.forEach((l,i)=>{l.note=pct(clg[i].neu)+" neutral";});return r;};
 L[5]=()=>{const x=d3.scaleLinear().domain([0,0.14]).range([60,W-20]).clamp(true),y=d3.scaleLinear().domain([0.2,0.95]).range([H-40,20]).clamp(true);const pos=new Map();ALL.forEach(p=>pos.set(p.id,[x(p.C||0)-3.5,y(p.L||0.5)-3.5,7]));return{pos,scatter:{x,y}};};
 let cur=-1,cur0=-1;
 function go(s){if(s===cur)return;cur0=cur;cur=s;const r=L[s]();
  rects.transition().duration(900).delay((p,i)=>s===5||(cur0===s-1&&s<=2)?0:(i%47)*4).attr("x",p=>r.pos.get(p.id)[0]).attr("y",p=>r.pos.get(p.id)[1]).attr("width",p=>r.pos.get(p.id)[2]).attr("height",p=>r.pos.get(p.id)[2]).style("opacity",p=>r.hl?(r.hl(p)?1:0.13):1);
  ann.selectAll("*").remove();
  if(r.labs){ann.selectAll("text.l").data(r.labs).join("text").attr("class","wall-lab").attr("x",r.lw-10).attr("y",d=>d.y).attr("text-anchor","end").text(d=>`${d.t} (${d.n})`).style("opacity",0).transition().delay(500).style("opacity",1);
   ann.selectAll("text.n").data(r.labs).join("text").attr("class","wall-lab").attr("x",W-r.rw+10).attr("y",d=>d.y).text(d=>d.note).style("opacity",0).transition().delay(500).style("opacity",1);}
  if(r.scatter){const{x,y}=r.scatter;const ax=ann.append("g").style("opacity",0);ax.transition().delay(600).style("opacity",1);
   ax.append("text").attr("class","wall-lab").attr("x",W-20).attr("y",H-12).attr("text-anchor","end").text("more intense color →");
   ax.append("text").attr("class","wall-lab").attr("x",60).attr("y",14).text("↑ lighter");
   ax.append("text").attr("class","wall-lab").attr("x",60).attr("y",H-12).text("muted");}
 }
 K.scrolly("#wall-steps",go);
})();

/* ---------- III. fifty shades ---------- */
(function(){
 const FH=window.FIND.pass.famhex;
 const fams=["green","blue","red","yellow","orange","brown","pink","purple","teal","white","grey","black"];
 let F="green",pinned=null,shown=null,why=null;
 const PRE=[["#AD90C6","The most loyal shade","Alaffia's lavender. Its brands sell shampoo 6.7 times as often as the shelf, the strongest aisle concentration of any shade."],
  ["#37685F","Chocolate's teal","A dusty teal whose favorite aisle, five times over, is chocolate. Most of them are mint or dark bars."],
  ["#BEC6CF","Calm, almost","The pale blue-grey of tranquility, the strongest shade and promise pairing in the data, which still falls short of the correction."],
  ["#6C4434","Brown means chocolate","Indulgence is common here, but mostly because of the aisles this brown lives in."],
  ["#E3E1DC","Goes everywhere","Plain white spreads across more aisles than almost any shade, and never once appears on a pack that promises luxury."],
  ["#E8C059","A biscuit gold","A warm gold whose brands sell biscuits four times as often as the shelf."]];
 $("#presets").innerHTML=PRE.map(([h,t])=>`<button class="preset" data-h="${h}"><i style="background:${h}"></i><span><b>${t}</b>${h}</span></button>`).join("");
 document.querySelectorAll("#presets .preset").forEach((b,i)=>b.onclick=()=>{K.shadeGo(PRE[i][0],PRE[i][2]);document.querySelectorAll("#presets .preset").forEach(x=>x.classList.toggle("on",x===b));});
 $("#fams").innerHTML=fams.map(f=>`<button class="pill${f===F?" on":""}" data-f="${f}"><i style="background:${FH[f]}"></i>${f}</button>`).join("");
 const setF=f=>{F=f;document.querySelectorAll("#fams button").forEach(x=>x.classList.toggle("on",x.dataset.f===f));};
 document.querySelectorAll("#fams button").forEach(b=>b.onclick=()=>{setF(b.dataset.f);pinned=null;why=null;build();});
 const R=0.06,MC=0.10;
 // pre-extract colours with family
 const COLS=[];for(const p of ALL)for(const c of p.pal){if(c[4]<0.05)continue;COLS.push({p,lab:[c[1],c[2],c[3]],cov:c[4],f:fam(c[1],c[2],c[3])});}
 let cells=[],X,Y,cs,svg,ring,hov;
 function build(){
  const cols=COLS.filter(c=>c.f===F),neutral=["white","grey","black"].includes(F);
  const xv=c=>neutral?c.lab[2]+0.4*c.lab[1]:((Math.atan2(c.lab[2],c.lab[1])*180/Math.PI)+360+40)%360;
  const ext=d3.extent(cols,xv),ly=d3.extent(cols,c=>c.lab[0]);const XB=22,YB=14;
  const bx=v=>Math.min(XB-1,Math.floor((v-ext[0])/(ext[1]-ext[0]+1e-9)*XB)),by=v=>Math.min(YB-1,Math.floor((v-ly[0])/(ly[1]-ly[0]+1e-9)*YB));
  const m=new Map();for(const c of cols){const k=bx(xv(c))+"|"+by(c.lab[0]);let o=m.get(k);if(!o){o={x:bx(xv(c)),y:by(c.lab[0]),w:0,L:0,a:0,b:0,ids:new Set()};m.set(k,o);}o.w+=c.cov;o.L+=c.lab[0]*c.cov;o.a+=c.lab[1]*c.cov;o.b+=c.lab[2]*c.cov;o.ids.add(c.p.id);}
  cells=[...m.values()].map(o=>({x:o.x,y:o.y,n:o.ids.size,lab:[o.L/o.w,o.a/o.w,o.b/o.w]}));cells.forEach(c=>c.hex=toHex(...c.lab));
  cs=34;const W=XB*cs,H=YB*cs,sz=d3.scaleSqrt().domain([1,d3.max(cells,c=>c.n)]).range([14,cs-2]);
  X=c=>c.x*cs+cs/2;Y=c=>(YB-1-c.y)*cs+cs/2;
  svg=d3.select("#shade-map").html("").append("svg").attr("viewBox",`0 0 ${W} ${H}`).attr("tabindex",0).attr("aria-label",`Shades of ${F}`);
  svg.selectAll("rect").data(cells).join("rect").attr("x",c=>X(c)-sz(c.n)/2).attr("y",c=>Y(c)-sz(c.n)/2).attr("width",c=>sz(c.n)).attr("height",c=>sz(c.n)).attr("rx",3).attr("fill",c=>c.hex).attr("stroke",c=>c.lab[0]<0.25?"#3a3632":null);
  hov=svg.append("rect").attr("fill","none").attr("stroke","#8f877b").attr("width",cs).attr("height",cs).attr("rx",4).style("pointer-events","none").style("opacity",0);
  ring=svg.append("rect").attr("fill","none").attr("stroke","#fff").attr("stroke-width",2.5).attr("width",cs).attr("height",cs).attr("rx",4).style("pointer-events","none");
  $("#shade-l").textContent=neutral?"cooler":"← hue";$("#shade-r").textContent=neutral?"warmer":"hue →";
  const near=e=>{const[px,py]=d3.pointer(e,svg.node());return d3.least(cells,c=>Math.hypot(X(c)-px,Y(c)-py));};
  let drag=false;
  svg.on("pointerdown",e=>{drag=true;svg.node().setPointerCapture(e.pointerId);pin(near(e));document.querySelectorAll("#presets .preset").forEach(x=>x.classList.remove("on"));}).on("pointermove",e=>{const c=near(e);if(drag)pin(c);else preview(c);}).on("pointerup",()=>drag=false)
   .on("mouseleave",()=>{hov.style("opacity",0);if(pinned)preview(pinned);});
  svg.on("keydown",e=>{if(!pinned)return;const dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:1,ArrowDown:-1}[e.key]||0;if(!dx&&!dy)return;e.preventDefault();
   const tx=pinned.x+dx,ty=pinned.y+dy;const c=cells.find(k=>k.x===tx&&k.y===ty)||d3.least(cells.filter(k=>k!==pinned&&(dx?Math.sign(k.x-pinned.x)===dx:Math.sign(k.y-pinned.y)===dy)),k=>Math.hypot(k.x-tx,k.y-ty));if(c)pin(c);});
  pin(d3.greatest(cells,c=>c.n));
 }
 K.shadeGo=(hex,w)=>{const lab=K.toLab(hex);setF(fam(...lab));build();const c=d3.least(cells,k=>dE(k.lab,lab));why=w||null;pin(c,true);};
 function preview(c){if(c===shown)return;shown=c;hov.attr("x",X(c)-cs/2).attr("y",Y(c)-cs/2).style("opacity",c===pinned?0:1);requestAnimationFrame(()=>panel(c));}
 function pin(c,keep){if(!keep)why=null;pinned=c;ring.attr("x",X(c)-cs/2).attr("y",Y(c)-cs/2);hov.style("opacity",0);shown=null;preview(c);}
 function panel(c){
  const m=[];for(const p of ALL){let best=null;for(const d of p.pal){if(d[4]<MC)continue;const dd=dE(c.lab,[d[1],d[2],d[3]]);if(dd<=R&&(!best||dd<best.d))best={d:dd,hex:d[0]};}if(best)m.push({p,...best});}
  m.sort((a,b)=>a.d-b.d);const ps=m.map(x=>x.p),coded=ps.filter(p=>p.coded&&p.cl.length),brands=new Set(ps.map(p=>p.bn)).size;
  const sp=d3.select("#sp").html("");
  sp.append("div").attr("class","sp-big").style("background",c.hex);
  sp.append("div").attr("class","sp-hex").text(c.hex);
  sp.append("div").attr("class","sp-n").text(`${ps.length} packs from ${brands} brands${c===pinned?"":" · preview, click to keep"}`);
  if(why&&c===pinned)sp.append("p").attr("class","why").text(why);
  if(coded.length<15){sp.append("p").attr("class","caveat").text(`Only ${coded.length} of these packs have coded claims, which is too few to describe. Try a larger tile.`);}
  else{
   const rows=QS.map(q=>{const k=coded.filter(p=>p.cl.includes(q)).length,ex=d3.sum(coded,p=>(V.catExp[p.c]||{})[q]||BASEQ[q]);return{q,k,s:k/coded.length,b:BASEQ[q],r:ex?k/ex:0};}).sort((a,b)=>b.s-a.s);
   sp.append("h4").text("What these packs claim");
   const mx=Math.max(0.6,d3.max(rows,r=>Math.max(r.s,r.b)));
   for(const r of rows.slice(0,5)){const d=sp.append("div").attr("class","cb");d.append("span").text(r.q);const b=d.append("span").attr("class","b");b.append("i").style("width",(r.s/mx*100)+"%");b.append("em").style("left",(r.b/mx*100)+"%");d.append("span").attr("class","v").text(pct(r.s));}
   sp.append("div").attr("class","sp-n").style("font-size","11px").html(`Bars show these packs, the <span style="color:#e0a96d">mark</span> all coded packs.`);
   sp.append("h4").text("More common than their aisles predict");
   const ups=rows.filter(r=>r.k>=5&&r.r>=1.4).sort((a,b)=>b.r-a.r).slice(0,3);
   sp.append("div").attr("class","lift").html(ups.length?ups.map(r=>`<span>${r.q} ${r.r.toFixed(1)}×</span>`).join(""):`<span class="dim">Nothing beyond what the aisles explain</span>`);
   const top=d3.rollups(coded,v=>v.length,p=>p.c).sort((a,b)=>b[1]-a[1])[0];
   if(top&&top[1]>=6){const inC=coded.filter(p=>p.c===top[0]),allC=CODED.filter(p=>p.c===top[0]);const q=QS.map(q=>({q,a:inC.filter(p=>p.cl.includes(q)).length/inC.length,b:allC.filter(p=>p.cl.includes(q)).length/allC.length})).sort((x,y)=>(y.a-y.b)-(x.a-x.b))[0];
    sp.append("p").attr("class","caveat").style("color","var(--ink2)").text(`Within ${top[0].toLowerCase()}, the ${inC.length} packs in this shade claim ${q.q} ${q.a>=q.b?"more":"less"} often than the aisle as a whole (${pct(q.a)} against ${pct(q.b)}).`);}
  }
  // words from labels
  const lc=new Map();for(const p of ps)for(const l of new Set(p.lab))lc.set(l,(lc.get(l)||0)+1);
  const base=new Map();for(const p of ALL)for(const l of new Set(p.lab))base.set(l,(base.get(l)||0)+1);
  const words=[...lc].filter(([l,k])=>k>=4).map(([l,k])=>({l,k,r:(k/ps.length)/(base.get(l)/ALL.length)})).filter(w=>w.r>=1.8).sort((a,b)=>b.r-a.r).slice(0,4);
  if(ps.length>=15){sp.append("h4").text("Labels printed more often here");sp.append("div").attr("class","lift").html(words.length?words.map(w=>`<span>${w.l} ${w.r.toFixed(1)}×</span>`).join(""):`<span class="dim">No label stands out</span>`);}
  const cc=d3.rollups(ps,v=>v.length,p=>p.c).sort((a,b)=>b[1]-a[1]);
  if(ps.length){sp.append("h4").text("Aisles");const shades=["#efe9df","#b9b1a4","#7d766c","#4d4842"];
   sp.append("div").attr("class","catbar").html(cc.slice(0,4).map(([k,n],i)=>`<div style="flex:${n};background:${shades[i]}"></div>`).join("")+`<div style="flex:${d3.sum(cc.slice(4),d=>d[1])};background:#2a2723"></div>`);
   sp.append("div").attr("class","sp-n").style("font-size","12px").html(cc.slice(0,4).map(([k,n],i)=>`<span class="sw" style="background:${shades[i]}"></span>${k} ${pct(n/ps.length)}`).join("<br>"));}
  const seen=new Set(),first=[],rest=[];for(const x of m)(seen.has(x.p.bn)?rest:first).push(x),seen.add(x.p.bn);
  sp.append("h4").text("Packs in this shade");const gr=sp.append("div").attr("class","grid");
  for(const x of first.concat(rest).slice(0,12)){const t=gr.append("div").attr("class","tile");tile(t.node(),x.p);t.on("mousemove",e=>packTip(e,x.p)).on("mouseleave",hide);}
  sp.append("p").attr("class","caveat").text("Small groups swing a lot by chance. Across all 80 shade neighborhoods, no shade and claim pairing survives a correction for multiple testing once aisle and brand are accounted for.");
 }
 build();K.shadeGo("#AD90C6",PRE[0][2]);document.querySelector("#presets .preset").classList.add("on");
})();
})();
