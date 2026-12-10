(function(){
const {M,V,QS,$,pct,show,hide,toHex,dE,fam,ink,tile,sw,ALL,BYID,CODED,BASEQ,packTip}=K;
const matchPacks=(lab,R,mc)=>{const m=[];for(const p of ALL){let best=null;for(const d of p.pal){if(d[4]<mc)continue;const dd=dE(lab,[d[1],d[2],d[3]]);if(dd<=R&&(!best||dd<best))best=dd;}if(best!=null)m.push({p,d:best});}return m.sort((a,b)=>a.d-b.d);};

/* ---------- IV. specificity map ---------- */
(function(){
 const NB=V.nb.filter(d=>d.claims);let lens="aisle",sel=null;
 const W=760,H=430,neutral=d=>d.C<0.03;
 const x=d=>neutral(d)?20+ (d.h%60)/60*30:80+((d.h+20)%360)/360*(W-110);
 const y=d3.scaleLinear().domain([0.15,0.97]).range([H-30,16]);
 const r=d3.scaleSqrt().domain([0,d3.max(NB,d=>d.n)]).range([3,24]);
 const svg=d3.select("#spec-map").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
 svg.append("text").attr("class","wall-lab").attr("x",20).attr("y",H-8).text("neutrals");
 [["red",10],["orange",55],["yellow",95],["green",140],["teal",190],["blue",250],["purple",305]].forEach(([t,h])=>svg.append("text").attr("class","wall-lab").attr("x",80+((h+20)%360)/360*(W-110)).attr("y",H-8).text(t));
 svg.append("text").attr("class","wall-lab").attr("x",W-6).attr("y",14).attr("text-anchor","end").text("↑ lighter");
 const minP=d=>d3.min(Object.values(d.claims),v=>v[3]);
 const g=svg.selectAll("g.n").data(NB.slice().sort((a,b)=>b.n-a.n)).join("g").attr("class","n").attr("transform",d=>`translate(${x(d)},${y(d.L)})`).style("cursor","pointer");
 g.append("circle").attr("class","c").attr("r",d=>r(d.n)).attr("fill",d=>d.hex);
 g.append("circle").attr("class","ring").attr("r",d=>r(d.n)+4).attr("fill","none").attr("stroke","#efe9df").attr("stroke-width",1.6);
 g.on("mousemove",(e,d)=>show(e,`${sw(d.hex)}<b class="mono">${d.hex}</b><br>${d.n} products from ${d.brands} brands<br>${d.cat?`${pct(d.catShare)} of its brands sell ${d.cat.toLowerCase()} (${d.catLift.toFixed(1)}× the whole dataset)`:""}`)).on("mouseleave",hide).on("click",(e,d)=>{sel=d;card();draw();});
 function draw(){
  g.select("circle.c").transition().duration(400).style("opacity",d=>lens==="aisle"?(d.catQ<0.05?1:0.22):0.22).attr("stroke",d=>d===sel?"#fff":null).attr("stroke-width",2);
  g.select("circle.ring").transition().duration(400).style("opacity",d=>lens==="aisle"?(d.catQ<0.05?0.9:0):(minP(d)<0.002?0.7:0)).attr("stroke-dasharray",lens==="aisle"?null:"3 3");
  $("#lens-note").textContent=lens==="aisle"?"Each circle is a shade neighborhood, sized by the number of products that carry it. Ringed and solid shades are concentrated in one aisle more than chance allows, at a false discovery rate of 5%. Click any shade.":
   "In this lens a shade would light up if its products made some claim more often than their aisles and brands predict, beyond chance. None does. Dashed rings mark the closest calls, none of which survives the correction.";
 }
 function card(){
  const d=sel,c=d3.select("#spec-card").html("");
  c.append("div").attr("class","sp-big").style("background",d.hex).style("height","80px");
  c.append("div").attr("class","sp-hex").text(d.hex);
  c.append("div").attr("class","sp-n").text(`${d.n} products from ${d.brands} brands`);
  c.append("h4").text("Aisle");
  c.append("p").style("font-size","14px").style("margin","0").style("color","var(--ink2)").text(d.cat?`${pct(d.catShare)} of the brands that use it sell ${d.cat.toLowerCase()}, ${d.catLift.toFixed(1)} times that aisle's share of the whole dataset. ${d.catQ<0.05?"That concentration is beyond chance.":"That could be chance."}`:"");
  c.append("h4").text("Claims");
  const cl=Object.entries(d.claims).map(([q,v])=>({q,s:v[0],l:v[1],p:v[3]})).sort((a,b)=>b.s-a.s);
  const top=cl.slice(0,3).map(o=>`${o.q} ${pct(o.s)}`).join(", ");
  const ov=cl.filter(o=>o.l>=1.4&&o.s*d.coded>=5).sort((a,b)=>b.l-a.l)[0];
  c.append("p").style("font-size","14px").style("margin","0").style("color","var(--ink2)").text(`Most often ${top}. `+(ov?`The largest excess over what its aisles predict is ${ov.q}, at ${ov.l.toFixed(1)} times, which does not survive the correction for multiple tests.`:"No claim exceeds what its aisles predict by much."));
  const m=matchPacks([0,0,0].map((_,i)=>i===0?d.L:i===1?d.C*Math.cos(d.h*Math.PI/180):d.C*Math.sin(d.h*Math.PI/180)),0.06,0.08);
  const seen=new Set(),ex=[];for(const x of m)if(!seen.has(x.p.bn)){seen.add(x.p.bn);ex.push(x.p);if(ex.length>=8)break;}
  const gr=c.append("div").attr("class","grid");for(const p of ex){const t=gr.append("div").attr("class","tile");tile(t.node(),p);t.on("mousemove",e=>packTip(e,p)).on("mouseleave",hide);}
 }
 document.querySelectorAll("#lens button").forEach(b=>b.onclick=()=>{lens=b.dataset.l;document.querySelectorAll("#lens button").forEach(x=>x.classList.toggle("on",x===b));draw();});
 sel=NB.find(d=>d.hex==="#AD90C6")||NB[0];card();draw();
})();

/* ---------- V. model chart ---------- */
(function(){
 const A=V.models.aisle,C=V.models.claims;
 const groups=[{t:"Predicting the product type",rows:[["Picking at random",0.25,"b"],["Knows only which aisles are common",A.freq,"b"],["Given the 12 color families",A.family,"c"],["Given 80 shade neighborhoods",A.fine80,"c"],["Given whole palettes",A.palette,"c"]]},
  {t:"Predicting a claim the product makes",rows:[["Picking at random",0.25,"b"],["Knows only which claims are common",C.freq[0],"b"],["Given the 12 color families",C.family[0],"c"],["Given 80 shade neighborhoods",C.fine80[0],"c"],["Given whole palettes",C.palette[0],"c"],["Given the product type",C.cat[0],"a"],["Product type and color families",C["cat+family"][0],"ac"],["Product type and 80 shades",C["cat+fine80"][0],"ac"],["Product type and 160 shades",C["cat+fine160"][0],"ac"],["Product type and whole palettes",C["cat+palette"][0],"ac"]]}];
 const W=1000,lw=300,rw=80,rh=26;let y=0;const lay=[];groups.forEach(g=>{lay.push({h:g.t,y});y+=40;g.rows.forEach(r=>{lay.push({r,y});y+=rh;});y+=24;});
 const x=d3.scaleLinear().domain([0,1]).range([lw,W-rw]);
 const s=d3.select("#models").append("svg").attr("viewBox",`0 0 ${W} ${y+20}`);
 s.append("g").selectAll("line").data([0,.25,.5,.75,1]).join("line").attr("x1",x).attr("x2",x).attr("y1",30).attr("y2",y).attr("stroke","#24211e");
 s.append("g").selectAll("text").data([0,.25,.5,.75,1]).join("text").attr("class","m-val").attr("x",x).attr("y",y+14).attr("text-anchor","middle").text(d=>pct(d));
 const col={b:"#4a4640",c:"#efe9df",a:"#9a9286",ac:"#cfc7ba"};
 for(const L of lay){const g=s.append("g").attr("transform",`translate(0,${L.y})`);
  if(L.h){g.append("text").attr("class","m-gh").attr("x",0).attr("y",28).text(L.h);continue;}
  const[lab,v,k]=L.r;g.append("text").attr("class","m-lab").attr("x",lw-12).attr("y",rh/2+4).attr("text-anchor","end").text(lab);
  g.append("rect").attr("x",lw).attr("y",5).attr("height",rh-10).attr("rx",2).attr("fill",col[k]).attr("width",0).transition().duration(900).attr("width",x(v)-lw);
  g.append("text").attr("class","m-val").attr("x",x(v)+8).attr("y",rh/2+4).text(pct(v));}
})();
})();
