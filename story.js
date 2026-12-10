(function(){
const F=window.FIND, M=window.PKG_META, FAMS=F.families, $=s=>document.querySelector(s);
const tip=$("#tip"), pct=x=>(x*100).toFixed(0)+"%", pct1=x=>(x*100).toFixed(1)+"%";
const show=(e,h)=>{tip.innerHTML=h;tip.style.opacity=1;tip.style.left=Math.min(e.clientX+14,innerWidth-300)+"px";tip.style.top=(e.clientY+14)+"px";};
const hide=()=>tip.style.opacity=0;
const NEUT=new Set(["white","grey","black"]);
let K="pass", D=F[K];
const V=M.validation;

function claimSummary(d){let tot=0,clear=0;for(const q in d.claims)for(const f of FAMS){tot++;if(d.claims[q].fam[f].clear)clear++;}return{tot,clear,chance:Math.round(tot*0.05)};}
function fillValues(){
  const cs=claimSummary(D);
  const vals={n:D.n.toLocaleString(),neutralPct:pct(D.neutral),greenPct:pct1(D.dom.green.p),greenAny:pct(D.presence.green),
    clearClaims:`${cs.clear} of ${cs.tot}`,V:D.cramersV.toFixed(2),greenN:D.greenN,omOk:`${M.colour_check.object_mask_ok} of ${M.colour_check.object_mask_n}`,
    luxN:F.pass.claims.luxury?F.pass.claims.luxury.n:"few",codedN:D.claims.naturalness.coded,strN:D.claims.strength?D.claims.strength.n:0,strBlack:D.claims.strength?pct(D.claims.strength.fam.black.obs):"",strBlackExp:D.claims.strength?pct(D.claims.strength.fam.black.exp):"",healthN:D.claims.health.n,natN:D.claims.naturalness.n,...(()=>{const cs=D.cats.map(c=>({c:c.cat.toLowerCase(),n:c.dom.white+c.dom.grey+c.dom.black,b:c.dom.brown})).sort((a,b)=>b.n-a.n);const br=cs.slice().sort((a,b)=>b.b-a.b).slice(0,4);return{mostNeutral:`${cs[0].c[0].toUpperCase()+cs[0].c.slice(1)} (${pct(cs[0].n)} neutral)`,leastNeutral:`${cs[cs.length-1].c} (${pct(cs[cs.length-1].n)})`,brownCats:br.slice(0,-1).map(x=>`${x.c} (${pct(x.b)})`).join(", ")+` and ${br[br.length-1].c} (${pct(br[br.length-1].b)})`,greenDark:(s=>s[0].toUpperCase()+s.slice(1))(D.gcat.slice(0,2).map(c=>c.cat.toLowerCase()).join(" and ")),greenLight:D.gcat.slice(-2).map(c=>c.cat.toLowerCase()).join(" and ")};})(),natGreen:pct(D.claims.naturalness.fam.green.obs),natGreenExp:pct(D.claims.naturalness.fam.green.exp)};
  document.querySelectorAll("[data-k]").forEach(el=>{if(vals[el.dataset.k]!=null)el.textContent=vals[el.dataset.k];});
}

// ---------- method ----------
let mEx=2,mStep=0;
function renderMethod(){
  const ex=F.method[mEx], base=`img/method/${mEx}_`;
  const src=[base+"photo.jpg",base+"cut.png",base+"quant.png"][mStep];
  $("#m-imgs").innerHTML=`<div class="m-frame ${mStep?"check":""}"><img src="${src}" alt="Pack photo, step ${mStep+1}"></div>`;
  const tot=d3.sum(ex.pal,d=>d[1]);
  $("#m-pal").innerHTML=mStep===2?`<div class="m-bar">${ex.pal.map(d=>`<div style="flex:${d[1]};background:${d[0]}" title="${d[0]} ${pct(d[1])} of pack"></div>`).join("")}</div>
    <div class="m-hexes">${ex.pal.slice(0,5).map(d=>`<span><i style="background:${d[0]}"></i>${d[0]} ${pct(d[1])}</span>`).join("")}</div>`:
    `<p class="sub">${mStep===0?"Everything in the frame, including background, would distort the color.":"Only the pixels inside the outline are kept."}</p>`;
  document.querySelectorAll(".m-steps button").forEach(b=>b.classList.toggle("on",+b.dataset.step===mStep));
  $("#m-pick").innerHTML=F.method.map((e,i)=>`<button class="${i===mEx?"on":""}" data-i="${i}"><img src="img/method/${i}_photo.jpg" alt=""></button>`).join("")+`<span class="sub">Try another pack</span>`;
  $("#m-pick").querySelectorAll("button").forEach(b=>b.onclick=()=>{mEx=+b.dataset.i;renderMethod();});
}
document.querySelectorAll(".m-steps button").forEach(b=>b.onclick=()=>{mStep=+b.dataset.step;renderMethod();});

// ---------- F1 family bars ----------
let f1w="p";
function renderF1(){
  const data=FAMS.map(f=>({f,v:D.dom[f][f1w],n:D.dom[f].n,hex:D.famhex[f]})).sort((a,b)=>b.v-a.v);
  const W=760,rowH=30,H=data.length*rowH+10,x=d3.scaleLinear().domain([0,d3.max(data,d=>d.v)]).range([0,W-200]);
  const svg=d3.select("#f1-chart").html("").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
  const g=svg.selectAll("g").data(data).join("g").attr("transform",(d,i)=>`translate(0,${i*rowH})`);
  g.append("text").attr("x",90).attr("y",19).attr("text-anchor","end").attr("class","lab").text(d=>d.f+(NEUT.has(d.f)?" ·":""));
  g.append("rect").attr("x",100).attr("y",5).attr("height",rowH-10).attr("rx",3).attr("fill",d=>d.hex).attr("width",d=>x(d.v))
   .attr("stroke",d=>d.f==="white"?"#cfc8bc":null)
   .on("mousemove",(e,d)=>show(e,`<b>${d.f}</b> leads on ${d.n} packs<br>${pct1(D.dom[d.f].p)} of products · ${pct1(D.dom[d.f].b)} of brands`)).on("mouseleave",hide);
  g.append("text").attr("x",d=>106+x(d.v)).attr("y",19).attr("class","val").text(d=>pct1(d.v));
  
  $("#f1-note").textContent=`Families marked with a dot are neutrals. Bar color is the average measured color of that family across all packs. The "grey" packs have a median lightness of ${D.greyL[1].toFixed(2)} on a 0 to 1 scale, so many are white packs photographed under store lighting. Product- and brand-weighted shares differ by at most ${pct1(d3.max(FAMS,f=>Math.abs(D.dom[f].p-D.dom[f].b)))}, so no single brand drives the pattern.`;
}
document.querySelectorAll("#f1-w button").forEach(b=>b.onclick=()=>{f1w=b.dataset.w;document.querySelectorAll("#f1-w button").forEach(x=>x.classList.toggle("on",x===b));renderF1();});

// ---------- F2 category uniforms ----------
const ORDER=["white","grey","black","brown","red","orange","yellow","green","teal","blue","purple","pink"];
function renderF2(){
  const cats=D.cats.map(c=>({...c,neut:c.dom.white+c.dom.grey+c.dom.black})).sort((a,b)=>b.neut-a.neut);
  const W=900,L=230,R=70,rowH=26,H=cats.length*rowH+30,x=d3.scaleLinear().domain([0,1]).range([L,W-R]);
  const svg=d3.select("#f2-chart").html("").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
  svg.append("text").attr("x",x(0)).attr("y",12).attr("class","axl").text("neutral lead");
  svg.append("text").attr("x",W-R).attr("y",12).attr("text-anchor","end").attr("class","axl").text("colored lead");
  const g=svg.selectAll("g.r").data(cats).join("g").attr("class","r").attr("transform",(d,i)=>`translate(0,${22+i*rowH})`);
  g.append("text").attr("x",L-10).attr("y",16).attr("text-anchor","end").attr("class","lab").text(d=>d.cat);
  g.append("text").attr("x",L-10).attr("y",16).attr("text-anchor","end").attr("class","labn").attr("dx",0).attr("dy",0);
  g.each(function(c){let acc=0;const gg=d3.select(this);
    for(const f of ORDER){const v=c.dom[f];if(!v)continue;
      gg.append("rect").attr("x",x(acc)+1).attr("y",3).attr("height",rowH-7).attr("width",Math.max(0,x(acc+v)-x(acc)-2)).attr("fill",D.famhex[f]).attr("stroke",f==="black"?"#4a4640":null)
        .on("mousemove",e=>show(e,`<b>${c.cat}</b> (${c.n} packs, ${c.brands} brands)<br>${f}: ${pct(v)} of packs (${Math.round(v*c.n)})<br>brand-weighted: ${pct(c.domb[f])}`)).on("mouseleave",hide);
      acc+=v;}
    gg.append("text").attr("x",W-R+8).attr("y",16).attr("class","val").text(pct(c.neut)+" neutral");});
  svg.append("line").attr("x1",x(0.5)).attr("x2",x(0.5)).attr("y1",18).attr("y2",H).attr("stroke","#ece6dc").attr("stroke-dasharray","2 3").attr("opacity",.5);
}

// ---------- F3 greens ----------
let f3cat=null;
function renderF3(){
  const gs=D.greens, gc=D.gcat;
  $("#f3-cats").innerHTML=[`<button class="${f3cat?"":"on"}" data-c="">All aisles</button>`].concat(gc.slice().sort((a,b)=>b.n-a.n).map(c=>`<button class="${f3cat===c.cat?"on":""}" data-c="${c.cat}"><i style="background:${c.hex}"></i>${c.cat} <small>${c.n}</small></button>`)).join("");
  $("#f3-cats").querySelectorAll("button").forEach(b=>b.onclick=()=>{f3cat=b.dataset.c||null;renderF3();});
  const W=900,H=380,m={l:50,r:20,t:14,b:40};
  const x=d3.scaleLinear().domain([0.03,d3.max(gs,d=>d[2])*1.04]).range([m.l,W-m.r]),y=d3.scaleLinear().domain([0.1,0.95]).range([H-m.b,m.t]);
  const svg=d3.select("#f3-chart").html("").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
  svg.append("g").attr("transform",`translate(0,${H-m.b})`).attr("class","ax").call(d3.axisBottom(x).ticks(6));
  svg.append("g").attr("transform",`translate(${m.l},0)`).attr("class","ax").call(d3.axisLeft(y).ticks(5));
  svg.append("text").attr("x",W-m.r).attr("y",H-6).attr("text-anchor","end").attr("class","axl").text("more colorful (chroma) →");
  svg.append("text").attr("x",m.l+6).attr("y",m.t+6).attr("class","axl").text("↑ lighter");
  const sorted=gs.slice().sort((a,b)=>(f3cat? (a[4]===f3cat)-(b[4]===f3cat):0));
  svg.selectAll("circle").data(sorted).join("circle").attr("cx",d=>x(d[2])).attr("cy",d=>y(d[1])).attr("r",d=>3+Math.sqrt(d[6])*9)
    .attr("fill",d=>d[0]).attr("stroke",d=>f3cat&&d[4]===f3cat?"#1b1a17":"#f6f3ee").attr("stroke-width",d=>f3cat&&d[4]===f3cat?1.6:1)
    .attr("opacity",d=>!f3cat||d[4]===f3cat?1:0.12)
    .on("mousemove",(e,d)=>{const p=window.PKG.find(x=>x.id===d[5]);show(e,`<span class="mono">${d[0]}</span> · ${d[4]}<br>${p?`${p.b}: ${p.n}`:""}<br>covers ${pct(d[6])} of the pack · L ${d[1]} · C ${d[2]}`);}).on("mouseleave",hide);
  if(f3cat){const c=gc.find(c=>c.cat===f3cat);if(c){svg.append("text").attr("x",W-m.r).attr("y",m.t+8).attr("text-anchor","end").attr("class","lab").text(`${f3cat}: ${c.n} packs, average green ${c.hex}`);}}
  $("#f3-strip").innerHTML=gc.map(c=>`<div class="${f3cat===c.cat?"on":""}"><i style="background:${c.hex}"></i><b>${c.cat}</b><span>${c.hex} · L ${c.L.toFixed(2)} · ${c.n} packs</span></div>`).join("");
}

// ---------- F4 claims ----------
let f4fam="black";
function renderF4(){
  $("#f4-fam").innerHTML=FAMS.map(f=>`<option ${f===f4fam?"selected":""}>${f}</option>`).join("");
  const qs=Object.entries(D.claims).map(([q,v])=>({q,...v,r:v.fam[f4fam]})).sort((a,b)=>b.n-a.n);
  const cs=claimSummary(D);
  $("#f4-sum").innerHTML=`Across all ${FAMS.length} families and ${qs.length} qualities, <b>${cs.clear} of ${cs.tot}</b> comparisons show a clear difference. At a 95% standard, chance alone would produce about ${cs.chance}.`;
  const W=900,L=210,R=110,rowH=40,H=qs.length*rowH+36;
  const mx=Math.min(1,Math.max(0.3,d3.max(qs,d=>Math.max(d.r.obs,d.r.exp+d.r.hi))*1.1));
  const x=d3.scaleLinear().domain([0,mx]).range([L,W-R]);
  const svg=d3.select("#f4-chart").html("").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
  svg.append("g").attr("transform",`translate(0,${H-24})`).attr("class","ax").call(d3.axisBottom(x).ticks(5).tickFormat(d3.format(".0%")));
  svg.append("text").attr("x",W-R).attr("y",H-28).attr("text-anchor","end").attr("class","axl").text(`share of packs with ${f4fam} covering ≥10% of the pack`);
  const hex=D.famhex[f4fam];
  const g=svg.selectAll("g.r").data(qs).join("g").attr("class","r").attr("transform",(d,i)=>`translate(0,${8+i*rowH})`);
  g.append("line").attr("x1",x(0)).attr("x2",W-R).attr("y1",14).attr("y2",14).attr("stroke","#e2dccf");
  g.append("text").attr("x",L-12).attr("y",12).attr("text-anchor","end").attr("class",d=>d.r.clear?"lab b":"lab").text(d=>d.q);
  g.append("text").attr("x",L-12).attr("y",26).attr("text-anchor","end").attr("class","labn").text(d=>`${d.n} packs · ${d.brands} brands`+(["health","naturalness","trust"].includes(d.q)?" · reliable":" · exploratory"));
  g.append("line").attr("x1",d=>x(Math.max(0,d.r.exp+d.r.lo))).attr("x2",d=>x(d.r.exp+d.r.hi)).attr("y1",14).attr("y2",14).attr("stroke","#1b1a17").attr("stroke-width",1.5);
  g.append("circle").attr("cx",d=>x(d.r.exp)).attr("cy",14).attr("r",7).attr("fill","#f6f3ee").attr("stroke","#1b1a17").attr("stroke-width",1.5);
  g.append("circle").attr("cx",d=>x(d.r.obs)).attr("cy",14).attr("r",7).attr("fill",hex).attr("stroke","#1b1a17").attr("stroke-width",1.2);
  g.append("text").attr("x",W-R+12).attr("y",18).attr("class",d=>d.r.clear?"val b":"val").text(d=>d.r.clear?(d.r.obs>d.r.exp?"clearly more":"clearly less"):"no clear gap");
  g.append("rect").attr("x",0).attr("y",0).attr("width",W).attr("height",rowH).attr("fill","transparent")
   .on("mousemove",(e,d)=>show(e,`<b>${d.q}</b>: ${d.n} packs state it (${d.brands} brands)<br>${f4fam} on ${pct(d.r.obs)} (${d.r.k} packs)<br>expected from their aisles: ${pct(d.r.exp)}<br>difference 95% interval: ${pct(d.r.lo)} to ${pct(d.r.hi)}`)).on("mouseleave",hide);
  $("#f4-note").innerHTML=`A pack counts as stating a quality when its claims were coded with it: by you in the blind review where you judged the pack, otherwise by the AI coder from the pack's text or greyscale photo. ${D.claims.naturalness.coded} of ${D.n} packs could be coded. "Expected" averages each aisle's rate over the aisles these packs come from, so the comparison is within aisle. A difference is marked clear when its 95% bootstrap interval excludes zero and at least 5 packs carry the color. Health, naturalness and trust are the reliably coded qualities; the rest are exploratory. Qualities with fewer than 25 packs are omitted.`;
}
if($("#f4-fam"))$("#f4-fam").onchange=e=>{f4fam=e.target.value;renderF4();};

// ---------- guide for spectrum ----------
function toLab(hex){const lin=c=>{c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)};const r=lin(parseInt(hex.slice(1,3),16)),g=lin(parseInt(hex.slice(3,5),16)),b=lin(parseInt(hex.slice(5,7),16));
 const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
 return[0.2104542553*l+0.793617785*m-0.0040720468*s,1.9779984951*l-2.428592205*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.808675766*s];}
function renderGuide(){
  const steps=[["A brown","brown","See whether brown belongs to one aisle."],["A green","green","Compare the aisles a green comes from with the brown's."],["A deep blue","blue","See which aisles carry it."],["A light neutral","white","Neutrals spread across every aisle, so they say the least about a product."]];
  $("#guide1").innerHTML=`<span class="ctl-label">Start here</span>`+steps.map(([t,f,h],i)=>`<button data-f="${f}" title="${h}"><i style="background:${D.famhex[f]}"></i>${i+1}. ${t}</button>`).join("");
  $("#guide1").querySelectorAll("button").forEach(b=>b.onclick=()=>{window.selectShadeLab&&window.selectShadeLab(toLab(D.famhex[b.dataset.f]));document.querySelectorAll("#guide1 button").forEach(x=>x.classList.toggle("on",x===b));document.getElementById("s1-detail").scrollIntoView({behavior:"smooth"});});
}

function renderAll(){D=F[K];fillValues();renderF2();}
document.addEventListener("pool",e=>{K=e.detail;renderAll();});
renderMethod();renderAll();
})();
