(function(){
const M=window.PKG_META, ALL=window.PKG, E=window.EX, PR=window.PRED;
const QA=M.qualities, QS=E.QS, FAMS=E.FAMS, HEX=E.famhex;
const $=s=>document.querySelector(s), tip=$("#tip");
const pct=x=>Math.round(x*100)+"%";
function show(e,h){tip.innerHTML=h;tip.style.opacity=1;const w=tip.offsetWidth,hh=tip.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y+hh>innerHeight-8)y=e.clientY-hh-14;tip.style.left=x+"px";tip.style.top=y+"px";}
function hide(){tip.style.opacity=0;}
const sw=h=>`<i class="tsw" style="background:${h}"></i>`;
function lin(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
function gam(c){c=c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055;return Math.round(Math.max(0,Math.min(1,c))*255);}
function toHex(L,a,b){const l=Math.pow(L+0.3963377774*a+0.2158037573*b,3),m=Math.pow(L-0.1055613458*a-0.0638541728*b,3),s=Math.pow(L-0.0894841775*a-1.291485548*b,3);
 return"#"+[4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s].map(v=>gam(v).toString(16).padStart(2,"0")).join("").toUpperCase();}
const dE=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function fam(L,a,b){const C=Math.hypot(a,b);let h=Math.atan2(b,a)*180/Math.PI;if(h<0)h+=360;
 if(C<0.03)return L>0.85?"white":(L<0.3?"black":"grey");if(h>=20&&h<95&&L<0.55)return"brown";
 if(h>=350||h<40)return L>0.75?"pink":"red";if(h<75)return"orange";if(h<120)return"yellow";if(h<170)return"green";if(h<220)return"teal";if(h<290)return"blue";if(h<330)return"purple";return"pink";}
const ink=hex=>{const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return(0.299*r+0.587*g+0.114*b)>150?"#1b1a17":"#f6f3ee";};
function tileBg(el,p){const g=M.grid;el.style.backgroundImage=`url(img/${M.sprites[p.sp[0]]})`;el.style.backgroundSize=`${g*100}% ${g*100}%`;el.style.backgroundPosition=`${p.sp[1]/(g-1)*100}% ${p.sp[2]/(g-1)*100}%`;}
// claims per pack (final codes: your blind codes where you judged the pack, otherwise Claude's)
const QI=QS.map(q=>QA.indexOf(q));
ALL.forEach(p=>{p.coded=p.q.split("").some(c=>c!=="I");p.cl=QS.filter((q,k)=>p.q[QI[k]]==="P");});
const CODED=ALL.filter(p=>p.coded&&p.cl.length);
const BASEQ={};QS.forEach(q=>BASEQ[q]=CODED.filter(p=>p.cl.includes(q)).length/CODED.length);
const CATN=d3.rollup(ALL,v=>v.length,p=>p.c);


/* ===== 01 Method tabs and the claims reading ===== */
(function(){
 document.querySelectorAll(".m-tabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".m-tabs button").forEach(x=>x.classList.toggle("on",x===b));
  $("#m-colors").hidden=b.dataset.t!=="colors";$("#m-claims").hidden=b.dataset.t!=="claims";});
 const EX=[
  {i:0,fields:[["Brand","Jarritos"],["Name","Mandarin Natural Flavor Soda"],["Labels","natural flavors; no caffeine"]],thin:true,ev:[["naturalness","natural flavor, 100% sugar"]]},
  {i:1,fields:[["Brand","Royal Dansk"],["Name","Danish Butter Cookies"],["Labels","none recorded"]],thin:true,ev:[["nostalgia","Danish butter cookies in a royal tin"],["indulgence","butter cookies"],["luxury","royal crest and tin"],["naturalness","no preservatives"]]},
  {i:2,fields:[["Brand","Harmless Harvest"],["Name","Plain Coconut Yogurt"],["Claims","Fair trade; USDA Organic"],["Read from the photo","NIC (tt NUT"]],thin:false,ev:[["naturalness","USDA Organic"],["trust","Fair trade and organic certification"]]}];
 let ex=2,step=0;
 function render(){
  const E=EX[ex],img=`img/method/${E.i}_photo.jpg`,v=d3.select("#c-view").html("");
  if(step===0){const card=v.append("div").attr("class","c-card");card.append("div").attr("class","c-k").text("The record for this pack");
   for(const [k,val] of E.fields)card.append("div").attr("class","c-f").html(`<span>${k}</span><b>${val}</b>`);
   v.append("p").attr("class","sub").text(E.thin?"Too few words to code reliably, so this pack was read from its photo.":"Enough words to code, so this pack was read from its record.");}
  else if(step===1){v.append("div").attr("class","m-frame").html(`<img class="grey" src="${img}" alt="Pack photo in greyscale">`);
   v.append("p").attr("class","sub").text(E.thin?"The photo the claims were read from, with its colors removed.":"Not needed for this pack, whose record already held enough words.");}
  else{const c=v.append("div").attr("class","c-codes");for(const [q,why] of E.ev)c.append("div").attr("class","c-code").html(`<span class="code P">${q}</span><span>${why}</span>`);
   v.append("p").attr("class","sub").text(`Read from the ${E.thin?"greyscale photo":"record"}. Every coded pack carries its evidence in the same way.`);}
  document.querySelectorAll("#c-steps button").forEach(b=>b.classList.toggle("on",+b.dataset.step===step));
  $("#c-pick").innerHTML=EX.map((e,k)=>`<button class="${k===ex?"on":""}" data-i="${k}"><img src="img/method/${e.i}_photo.jpg" alt=""></button>`).join("")+`<span class="sub">Try another pack</span>`;
  $("#c-pick").querySelectorAll("button").forEach(b=>b.onclick=()=>{ex=+b.dataset.i;render();});
 }
 document.querySelectorAll("#c-steps button").forEach(b=>b.onclick=()=>{step=+b.dataset.step;render();});
 render();
 const V=M.validation,rows=["health","naturalness","trust","indulgence","purity"].filter(q=>V[q]&&V[q].p!=null);
 $("#c-agree").innerHTML=`<div class="ag-h"><span></span><span>Precision</span><span>Recall</span></div>`+rows.map(q=>`<div class="ag"><span>${q}</span>${["p","r"].map(k=>`<span class="ag-b"><i style="width:${V[q][k]*100}%"></i><em>${V[q][k].toFixed(2)}</em></span>`).join("")}</div>`).join("")+
  `<p class="sub">Precision is the share of the AI's codes that the author also gave. Recall is the share of the author's codes that the AI also found.</p>`;
})();

/* ===== 03 Claims by product type ===== */
(function(){
 const SEC={};for(const p of ALL)SEC[p.c]=p.s;
 const cats=E.cats.slice().sort((a,b)=>d3.ascending(SEC[a],SEC[b])||d3.descending(E.catq[a].n,E.catq[b].n));
 const W=1100,lw=210,top=100,cw=(W-lw)/QS.length,rh=24,h=top+cats.length*rh+6;
 const s=d3.select("#cq-chart").append("svg").attr("viewBox",`0 0 ${W} ${h}`);
 const col=d3.scaleLinear().domain([0,1]).range(["#221f1c","#ece6dc"]).interpolate(d3.interpolateLab);
 s.append("g").selectAll("text").data(QS).join("text").attr("class","lab").attr("transform",(d,i)=>`translate(${lw+i*cw+cw/2},${top-8}) rotate(-40)`).text(d=>d);
 const g=s.append("g").selectAll("g").data(cats).join("g").attr("transform",(d,i)=>`translate(0,${top+i*rh})`);
 g.append("text").attr("class","lab").attr("x",lw-10).attr("y",rh/2+4).attr("text-anchor","end").text(d=>d);
 g.each(function(ct){const r=d3.select(this),Q=E.catq[ct];
  r.selectAll("rect").data(QS).join("rect").attr("x",(q,i)=>lw+i*cw+1).attr("y",1).attr("width",cw-2).attr("height",rh-2).attr("rx",2).attr("fill",q=>col(Q.q[q]))
   .on("mousemove",(e,q)=>show(e,`<b>${ct}</b><br>${pct(Q.q[q])} of ${Q.n} coded packs claim ${q}<br><span class="m">${pct(BASEQ[q])} across all coded packs</span>`)).on("mouseleave",hide);
  r.selectAll("text.v").data(QS.filter(q=>Q.q[q]>=0.5)).join("text").attr("class","v").attr("pointer-events","none").attr("x",q=>lw+QS.indexOf(q)*cw+cw/2).attr("y",rh/2+4).attr("text-anchor","middle").attr("font-size",11).attr("fill","#121110").text(q=>pct(Q.q[q]));});
})();

/* ===== palette clustering shared by 04 ===== */
function clusterPal(packs,thr){
 const cols=[];for(const p of packs){const t=d3.sum(p.pal,c=>c[4])||1;for(const c of p.pal)cols.push({lab:[c[1],c[2],c[3]],w:c[4]/t});}
 cols.sort((a,b)=>b.w-a.w);const cl=[];
 for(const c of cols){let k=cl.find(k=>dE(k.lab,c.lab)<thr);if(!k){k={lab:c.lab.slice(),w:0};cl.push(k);}const t=k.w+c.w;k.lab=k.lab.map((v,i)=>(v*k.w+c.lab[i]*c.w)/t);k.w=t;}
 const W=d3.sum(cl,k=>k.w)||1;cl.forEach(k=>{k.share=k.w/W;k.hex=toHex(...k.lab);k.f=fam(...k.lab);});return cl.sort((a,b)=>b.w-a.w);}
function famShare(packs){const o=Object.fromEntries(FAMS.map(f=>[f,0]));let T=0;for(const p of packs){const t=d3.sum(p.pal,c=>c[4])||1;for(const c of p.pal){o[fam(c[1],c[2],c[3])]+=c[4]/t;}T++;}for(const f of FAMS)o[f]/=T||1;return o;}

/* ===== 06 What each promise looks like: words drive a waffle ===== */
(function(){
 const ORDER=["white","grey","black","brown","red","orange","yellow","green","teal","blue","purple","pink"];
 const COLS=25,ROWS=8,N=COLS*ROWS,CS=22,GAP=2;
 const cats=[...CATN].filter(d=>d[1]>=40).map(d=>d[0]).sort();
 $("#pw-cat").innerHTML=`<option value="">All product types</option>`+cats.map(c=>`<option>${c}</option>`).join("");
 let pinned=null,shown=undefined;
 const minN=ct=>ct?12:25;
 function scope(){const ct=$("#pw-cat").value;return{ct,pool:CODED.filter(p=>!ct||p.c===ct)};}
 function cells(packs){
  const cl=clusterPal(packs,0.07);const tot=d3.sum(cl,k=>k.share);
  cl.forEach(k=>{k.exact=k.share/tot*N;k.n=Math.floor(k.exact);});
  let rem=N-d3.sum(cl,k=>k.n);cl.slice().sort((a,b)=>(b.exact-b.n)-(a.exact-a.n)).slice(0,rem).forEach(k=>k.n++);
  cl.sort((a,b)=>ORDER.indexOf(a.f)-ORDER.indexOf(b.f)||b.lab[0]-a.lab[0]);
  const out=[];for(const k of cl)for(let i=0;i<k.n;i++)out.push(k);return out;}
 const W=COLS*(CS+GAP),H=ROWS*(CS+GAP);
 const wsvg=d3.select("#pw-waffle").append("svg").attr("viewBox",`0 0 ${W} ${H}`);
 const rects=wsvg.selectAll("rect").data(d3.range(N)).join("rect").attr("x",i=>Math.floor(i/ROWS)*(CS+GAP)).attr("y",i=>(i%ROWS)*(CS+GAP)).attr("width",CS).attr("height",CS).attr("rx",3).attr("fill","#24211e");
 const fsvg=d3.select("#pw-fam").append("svg").attr("viewBox",`0 0 520 ${ORDER.length*26+8}`);
 function draw(q,instant){
  const {ct,pool}=scope();const sel=q?pool.filter(p=>p.cl.includes(q)):pool,rest=q?pool.filter(p=>!p.cl.includes(q)):pool;
  const cs=cells(sel);
  rects.data(cs.map(k=>({k}))).transition().duration(instant?0:450).delay((d,i)=>instant?0:Math.floor(i/ROWS)*12).attr("fill",d=>d.k.hex);
  rects.on("mousemove",(e,d)=>show(e,`${sw(d.k.hex)}<b>${d.k.hex}</b> · ${d.k.f}<br>${pct(d.k.share)} of the area of these packs`)).on("mouseleave",hide);
  const a=famShare(sel),b=famShare(ct||q?(q?rest:pool):CODED);
  const x=d3.scaleLinear().domain([0,Math.max(0.45,d3.max(ORDER,f=>Math.max(a[f],b[f])))]).range([0,330]);
  const g=fsvg.selectAll("g.f").data(ORDER).join(en=>{const g=en.append("g").attr("class","f");g.append("text").attr("class","lab").attr("x",64).attr("y",17).attr("text-anchor","end");g.append("rect").attr("class","bg").attr("x",74).attr("y",5).attr("height",16).attr("rx",2).attr("fill","#24211e");g.append("rect").attr("class","v").attr("x",74).attr("y",5).attr("height",16).attr("rx",2);g.append("line").attr("class","t").attr("y1",1).attr("y2",25).attr("stroke","#ece6dc").attr("stroke-width",2);g.append("text").attr("class","val").attr("y",17);return g;}).attr("transform",(f,i)=>`translate(0,${4+i*26})`);
  g.select("text.lab").text(f=>f);g.select("rect.bg").attr("width",x.range()[1]);
  g.select("rect.v").attr("fill",f=>HEX[f]).attr("stroke",f=>f==="black"?"#4a4640":null).transition().duration(instant?0:450).attr("width",f=>x(a[f]));
  g.select("line.t").style("opacity",q?1:0).transition().duration(instant?0:450).attr("x1",f=>74+x(b[f])).attr("x2",f=>74+x(b[f]));
  g.select("text.val").attr("x",74+x.range()[1]+10).text(f=>{if(!q)return pct(a[f]);const d=Math.round((a[f]-b[f])*100);return `${pct(a[f])}  ${d>0?"+":d<0?"−":"±"}${Math.abs(d)} pts`;});
  g.on("mousemove",(e,f)=>show(e,`${sw(HEX[f])}<b>${f}</b><br>${pct(a[f])} of the area of ${q?`packs claiming ${q}`:"these packs"}${q?`<br><span class="m">${pct(b[f])} of the area of the other packs</span>`:""}`)).on("mouseleave",hide);
  // headline
  const where=ct?` ${ct.toLowerCase()}`:"";
  let h;
  if(!q){const neu=a.white+a.grey+a.black;h=`Across ${sel.length.toLocaleString()} coded${where} packs, white, grey and black cover ${pct(neu)} of the pack area.`;}
  else{const R=ORDER.map(f=>({f,a:a[f],b:b[f],r:(a[f]+0.01)/(b[f]+0.01)}));const up=R.filter(r=>r.a>=0.03).sort((p,q2)=>q2.r-p.r)[0],dn=R.filter(r=>r.b>=0.03).sort((p,q2)=>p.r-q2.r)[0];
   const other=ct?`other${where}`:"other packs";
   if(up&&up.r>=1.3){h=`${sel.length} packs that claim <b>${q}</b> give ${up.r.toFixed(1)} times as much of their area to ${up.f} as ${other}`;if(dn&&dn.r<=0.75)h+=`, and ${dn.r.toFixed(1)} times as much to ${dn.f}`;h+=".";}
   else h=`${sel.length} packs that claim <b>${q}</b> look much like ${other}, with no color family taking more than 1.3 times its usual share.`;}
  $("#pw-head").innerHTML=h;
  // example packs
  const seen=new Set(),ex=[];for(const p of d3.shuffle(sel.slice()))if(!seen.has(p.bn)){seen.add(p.bn);ex.push(p);if(ex.length>=10)break;}
  const pk=d3.select("#pw-packs").html("");pk.append("div").attr("class","pw-pl").text(q?`Some of the packs that claim ${q}`:"Some of these packs");
  const row=pk.append("div").attr("class","pw-row");
  for(const p of ex){const t=row.append("div").attr("class","tile");tileBg(t.node(),p);t.on("mousemove",e=>show(e,`<b>${p.b||"(no brand)"}</b><br>${p.n||""}<br><span class="m">${p.c}</span><br>Claims: ${p.cl.join(", ")}`)).on("mouseleave",hide);}
 }
 function words(){
  const {ct,pool}=scope();
  const rows=QS.map(q=>({q,n:pool.filter(p=>p.cl.includes(q)).length,r:pool.filter(p=>!p.cl.includes(q)).length})).filter(d=>d.n>=minN(ct)&&d.r>=10).sort((a,b)=>b.n-a.n);
  if(pinned&&!rows.find(d=>d.q===pinned))pinned=null;
  const W2=d3.select("#pw-words").html("");
  W2.append("button").attr("class","pw-w all"+(pinned?"":" on")).html(`${ct?"All "+ct.toLowerCase():"All packs"} <small>${pool.length}</small>`).on("mouseenter",()=>{draw(null);}).on("mouseleave",()=>draw(pinned)).on("click",()=>{pinned=null;words();draw(null);});
  for(const d of rows)W2.append("button").attr("class","pw-w"+(pinned===d.q?" on":"")).html(`${d.q} <small>${d.n}</small>`)
   .on("mouseenter",()=>draw(d.q)).on("mouseleave",()=>draw(pinned)).on("click",()=>{pinned=pinned===d.q?null:d.q;words();draw(pinned);});
  const hidden=QS.length-rows.length;if(hidden)W2.append("span").attr("class","pw-hid").text(`${hidden} claim${hidden>1?"s":""} made by too few${ct?" "+ct.toLowerCase():""} packs to show`);
 }
 $("#pw-cat").onchange=()=>{words();draw(pinned,true);};
 words();draw(null,true);
})();

/* ===== 05 Spectrum with side panel ===== */
(function(){
 const HB=36,LB=16,L0=0.15,L1=0.95,CN=0.035,NC=2,R=0.06,MC=0.10;
 const bins=new Map();
 for(const p of ALL)for(const c of p.pal){if(c[4]<0.05)continue;const L=c[1],C=Math.hypot(c[2],c[3]);const li=Math.max(0,Math.min(LB-1,Math.floor((L-L0)/(L1-L0)*LB)));
  let hi;if(C<CN)hi=-1;else{let h=Math.atan2(c[3],c[2])*180/Math.PI;if(h<0)h+=360;hi=Math.floor(h/360*HB);}
  const k=hi+"|"+li;let o=bins.get(k);if(!o){o={hi,li,w:0,L:0,a:0,b:0,ids:new Set()};bins.set(k,o);}o.w+=c[4];o.L+=c[1]*c[4];o.a+=c[2]*c[4];o.b+=c[3]*c[4];o.ids.add(p.id);}
 const cells=[...bins.values()].map(o=>({hi:o.hi,li:o.li,n:o.ids.size,lab:[o.L/o.w,o.a/o.w,o.b/o.w]}));cells.forEach(c=>c.hex=toHex(...c.lab));
 const cs=24,W=(HB+NC+1)*cs,H=LB*cs,sz=d3.scaleSqrt().domain([1,d3.max(cells,c=>c.n)]).range([13,cs-1]);
 const svg=d3.select("#spectrum").append("svg").attr("viewBox",`0 0 ${W} ${H+18}`).attr("tabindex",0);
 const X=c=>c.hi<0?cs/2:(c.hi+NC+1)*cs+cs/2,Y=c=>(LB-1-c.li)*cs+cs/2;
 svg.selectAll("rect").data(cells).join("rect").attr("x",c=>X(c)-sz(c.n)/2).attr("y",c=>Y(c)-sz(c.n)/2).attr("width",c=>sz(c.n)).attr("height",c=>sz(c.n)).attr("rx",2).attr("fill",c=>c.hex);
 const hov=svg.append("rect").attr("fill","none").attr("stroke","#bdb5a8").attr("stroke-width",1).attr("width",cs).attr("height",cs).attr("rx",3).style("pointer-events","none").style("opacity",0);
 const ring=svg.append("rect").attr("fill","none").attr("stroke","#fff").attr("stroke-width",2).attr("width",cs).attr("height",cs).attr("rx",3).style("pointer-events","none");
 [["red",0],["yellow",90],["green",150],["blue",250],["purple",310]].forEach(([t,h])=>svg.append("text").attr("x",(h/10+NC+1)*cs).attr("y",H+14).attr("fill","#8b8378").attr("font-size",10).text(t));
 svg.append("text").attr("x",0).attr("y",H+14).attr("fill","#8b8378").attr("font-size",10).text("neutral");
 let pinned=null,shown=null;
 const near=e=>{const[px,py]=d3.pointer(e,svg.node());return d3.least(cells,c=>Math.hypot(X(c)-px,Y(c)-py));};
 function preview(c){if(c===shown)return;shown=c;hov.attr("x",X(c)-cs/2).attr("y",Y(c)-cs/2).style("opacity",c===pinned?0:1);requestAnimationFrame(()=>render(c));}
 function pin(c){pinned=c;ring.attr("x",X(c)-cs/2).attr("y",Y(c)-cs/2);hov.style("opacity",0);shown=null;preview(c);}
 svg.on("mousemove",e=>preview(near(e))).on("mouseleave",()=>{hov.style("opacity",0);if(pinned)preview(pinned);}).on("click",e=>pin(near(e)));
 svg.on("keydown",e=>{const c0=pinned;if(!c0)return;const dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:1,ArrowDown:-1}[e.key]||0;if(!dx&&!dy)return;e.preventDefault();
  const tx=(c0.hi<0?-NC:c0.hi)+dx,ty=c0.li+dy;const c=cells.find(k=>(k.hi<0?-NC:k.hi)===tx&&k.li===ty)||d3.least(cells,k=>Math.hypot((k.hi<0?-NC:k.hi)-tx,k.li-ty)*(k===c0?99:1));if(c)pin(c);});
 function render(c){
  const m=[];for(const p of ALL){let best=null;for(const d of p.pal){if(d[4]<MC)continue;const dd=dE(c.lab,[d[1],d[2],d[3]]);if(dd<=R&&(!best||dd<best.d))best={d:dd,hex:d[0]};}if(best)m.push({p,...best});}
  m.sort((a,b)=>a.d-b.d);const ps=m.map(x=>x.p),coded=ps.filter(p=>p.coded&&p.cl.length),brands=new Set(ps.map(p=>p.bn));
  $("#d-swatch").style.background=c.hex;$("#d-hex").textContent=c.hex;
  $("#d-counts").textContent=`${ps.length} packs · ${brands.size} brands`;
  $("#d-pin").textContent=c===pinned?"Pinned. Click another shade to change.":"Preview. Click to pin.";
  if(coded.length<10){$("#readout").textContent=coded.length?`Only ${coded.length} packs with coded claims carry this shade, too few to describe.`:"No packs with coded claims carry this shade.";$("#readout2").textContent="";}
  const rows=QS.map(q=>{const k=coded.filter(p=>p.cl.includes(q)).length;return{q,k,s:coded.length?k/coded.length:0,b:BASEQ[q]};}).filter(r=>r.k>0).sort((a,b)=>b.s-a.s);
  if(coded.length>=10){
   $("#readout").innerHTML=`Packs in this shade most often claim <b>${rows.slice(0,3).map(r=>`${r.q} (${pct(r.s)})`).join(", ")}</b>.`;
   const ups=rows.filter(r=>r.k>=5&&r.s/r.b>=1.3).sort((a,b)=>b.s/b.b-a.s/a.b).slice(0,2),dns=rows.filter(r=>r.b>=0.1&&r.s/r.b<=0.75).sort((a,b)=>a.s/a.b-b.s/b.b).slice(0,1);
   const zero=QS.filter(q=>BASEQ[q]>=0.1&&!rows.find(r=>r.q===q));
   const r2=x=>(x.s/x.b).toFixed(1)+"×";
   let t=ups.length?"Compared with the average pack, "+ups.map(r=>`${r.q} is ${r2(r)} as common here`).join(" and "):"No claim is clearly more common here than on the average pack";
   if(dns.length)t+=`, while ${dns[0].q} is ${r2(dns[0])} as common`;else if(zero.length)t+=`, while none of these packs claim ${zero[0]}`;
   $("#readout2").textContent=t+`. Based on ${coded.length} packs with coded claims.`;
  }
  const qb=d3.select("#qbars").html("");
  if(coded.length>=10){const mx=Math.max(d3.max(rows,r=>Math.max(r.s,r.b))||0.01,0.5);
   for(const r of rows.slice(0,7)){const d=qb.append("div").attr("class","sq");d.append("span").attr("class","sq-l").text(r.q);
    const bar=d.append("span").attr("class","sq-b");bar.append("i").style("width",(r.s/mx*100)+"%");bar.append("b").style("left",(r.b/mx*100)+"%");d.append("span").attr("class","sq-n").text(pct(r.s));
    d.on("mousemove",e=>show(e,`<b>${r.q}</b><br>${r.k} of ${coded.length} packs in this shade (${pct(r.s)})<br><span class="m">${pct(r.b)} of all coded packs (tick)</span>`)).on("mouseleave",hide);}
   qb.append("div").attr("class","sq-key").html(`<span><i></i>packs in this shade</span><span><b></b>all coded packs</span>`);}
  const cc=d3.rollups(ps,v=>v.length,p=>p.c).sort((a,b)=>b[1]-a[1]).slice(0,3);
  $("#cats1").innerHTML=ps.length?"Mostly "+cc.map(([k,n])=>`<b>${k.toLowerCase()}</b> ${pct(n/ps.length)}`).join(", "):"";
  const seen=new Set(),first=[],rest=[];for(const x of m)(seen.has(x.p.bn)?rest:first).push(x),seen.add(x.p.bn);
  const sh=d3.select("#shelf").html("");
  for(const x of first.concat(rest).slice(0,12)){const t=sh.append("div").attr("class","tile");tileBg(t.node(),x.p);t.append("i").attr("class","chip").style("background",x.hex);
   t.on("mousemove",e=>show(e,`<b>${x.p.b||"(no brand)"}</b><br>${x.p.n||""}<br><span class="m">${x.p.c}</span>${x.p.cl.length?`<br>Claims: ${x.p.cl.join(", ")}`:""}`)).on("mouseleave",hide);}
 }
 pin(d3.greatest(cells.filter(c=>c.hi>=0),c=>c.n));
})();

/* ===== 06 Game ===== */
const RES={a:[0,0],c:[0,0],r:[0,0]};
(function(){
 const big=[...CATN].filter(d=>d[1]>=20).map(d=>d[0]);
 const POOL=ALL.filter(p=>p.om&&p.pal.filter(c=>c[4]>=0.03).length>=2&&big.includes(p.c));
 const CL=POOL.filter(p=>p.coded&&p.cl.length);
 const cats=[...new Set(POOL.map(p=>p.c))];
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 let deck=[],ri=0;
 function newGame(){
  const A=shuffle(POOL.slice()),C=shuffle(CL.slice());deck=[];const used=new Set();
  const take=arr=>{let p;do p=arr.pop();while(p&&used.has(p.id));used.add(p.id);return p;};
  ["a","c","r","a","c","r","a","c","r","a"].forEach(t=>{
   if(t==="a"){const p=take(A),w=new Set(p.c.toLowerCase().split(" ")),ok=c=>c!==p.c&&!c.toLowerCase().split(" ").some(x=>w.has(x));
    deck.push({t,p,right:p.c,opts:shuffle([p.c,...shuffle(cats.filter(ok)).slice(0,3)])});}
   else if(t==="c"){const p=take(C),right=p.cl[Math.floor(Math.random()*p.cl.length)];
    deck.push({t,p,right,opts:shuffle([right,...shuffle(QS.filter(q=>!p.cl.includes(q)&&BASEQ[q]>=0.04)).slice(0,3)])});}
   else{const p=take(C),others=shuffle(CL.filter(x=>x!==p&&!x.cl.some(q=>p.cl.includes(q))&&!used.has(x.id))).slice(0,3);
    deck.push({t,p,right:p.id,opts:shuffle([p,...others]).map(x=>x.id),packs:Object.fromEntries([p,...others].map(x=>[x.id,x]))});}
  });
  ri=0;for(const k in RES)RES[k]=[0,0];render();document.dispatchEvent(new Event("gamescore"));}
 $("#g-new").onclick=newGame;
 function strip(sel,p,big){const pal=p.pal.filter(c=>c[4]>=0.03),tot=d3.sum(pal,c=>c[4]);const s=sel.append("div").attr("class",big?"g-comp":"g-mini");
  for(const c of pal){const d=s.append("div").style("flex",c[4]/tot).style("background",c[0]);if(big&&c[4]/tot>=0.07)d.append("span").style("color",ink(c[0])).text(pct(c[4]/tot));}}
 const label={a:"Aisle",c:"Claim",r:"Palette"};
 function render(rv){
  const R=deck[ri],p=R.p;
  $("#g-round").textContent=`Round ${ri+1} of ${deck.length}`;
  const tot=RES.a[0]+RES.c[0]+RES.r[0],n=RES.a[1]+RES.c[1]+RES.r[1];$("#g-score").textContent=`Score ${tot}/${n}`;
  $("#g-split").textContent=`Aisle ${RES.a[0]}/${RES.a[1]} · Claim ${RES.c[0]}/${RES.c[1]} · Palette ${RES.r[0]}/${RES.r[1]}`;
  const L=d3.select("#g-left").html("");
  if(R.t==="r"){L.append("div").attr("class","g-lbl").text("This pack claims to be");L.append("div").attr("class","g-claims").html(p.cl.map(q=>`<span class="code P">${q}</span>`).join(""));}
  else{L.append("div").attr("class","g-lbl").text("A real pack's measured colors, by share of the pack");strip(L,p,true);}
  $("#g-q").textContent={a:"What kind of product is this?",c:"Which of these does the product claim to be?",r:"Which of these is its pack?"}[R.t];
  const O=d3.select("#g-opts").html("").classed("pal-opts",R.t==="r");
  for(const o of R.opts){const b=O.append("button");if(R.t==="r")strip(b,R.packs[o],false);else b.text(o);const n=b.node();
   if(rv){n.disabled=true;if(o===R.right)n.classList.add("right");else if(o===rv.pick)n.classList.add("wrong");}
   else n.onclick=()=>{RES[R.t][1]++;if(o===R.right)RES[R.t][0]++;document.dispatchEvent(new Event("gamescore"));render({pick:o});};}
  const V=d3.select("#g-reveal").html("");if(!rv)return;
  const box=V.append("div").attr("class","rv"),ph=box.append("div").attr("class","photo");tileBg(ph.node(),p);
  const t=box.append("div");const ok=rv.pick===R.right;
  t.append("div").attr("class","verdict").text(ok?"Right.":R.t==="a"?`Not quite. It was ${R.right.toLowerCase()}.`:R.t==="c"?`Not quite. It claims ${R.right}.`:"Not quite. It was the highlighted palette.");
  t.append("div").attr("class","nm").text(p.n||"(no product name)");t.append("div").attr("class","meta").text(`${p.b||"(no brand)"} · ${p.c}`);
  if(p.cl.length){t.append("div").attr("class","lbl").text("Claims to be");t.append("div").attr("class","codes").html(p.cl.map(q=>`<span class="code P">${q}</span>`).join(""));}
  const lead=p.pal[0],lf=fam(lead[1],lead[2],lead[3]),cq=E.catq[p.c];
  let fact="";
  if(R.t==="a"){const inCat=ALL.filter(x=>x.c===p.c),sh=inCat.filter(x=>fam(x.pal[0][1],x.pal[0][2],x.pal[0][3])===lf).length/inCat.length,all=ALL.filter(x=>fam(x.pal[0][1],x.pal[0][2],x.pal[0][3])===lf).length/ALL.length;
   fact=`${sw(HEX[lf])}Led by ${lf}. ${pct(sh)} of ${p.c.toLowerCase()} packs are led by ${lf}, against ${pct(all)} of all packs.`;}
  else if(cq){const q=R.t==="c"?R.right:p.cl[0];fact=`${pct(cq.q[q])} of ${p.c.toLowerCase()} packs claim ${q}, against ${pct(BASEQ[q])} of all packs.`;}
  if(fact)t.append("p").attr("class","fact").html(fact);
  if(ri<deck.length-1)V.append("button").attr("class","next").text("Next round →").on("click",()=>{ri++;render();});
  else V.append("p").attr("class","verdict").text(`Final score ${tot}/${n}. See how it compares in the next section.`);
 }
 newGame();
})();

/* ===== 07 What color gives away ===== */
(function(){
 const A=PR.aisle,C=PR.claim;
 const groups=[
  {t:"Predicting the product type, from four options",k:"a",rows:[["Picking at random",A.chance,"base"],["Model that knows only which types are common",A.freq,"base"],["Model given the pack's colors",A.color,"color"]]},
  {t:"Predicting a claim the pack makes, from four options",k:"c",rows:[["Picking at random",C.chance,"base"],["Model that knows only which claims are common",C.freq,"base"],["Model given the pack's colors",C.color,"color"],["Model given the product type",C.aisle,"aisle"],["Model given the product type and colors",C.aisle_color,"color"]]}];
 function draw(){
  const W=1100,lw=330,rw=170,rh=30,gh=40;let y=0;const layout=[];
  groups.forEach(g=>{layout.push({type:"h",g,y});y+=gh;g.rows.forEach(r=>{layout.push({type:"r",g,r,y});y+=rh;});const you=RES[g.k==="a"?"a":"c"];layout.push({type:"you",g,you,y});y+=rh+26;});
  const x=d3.scaleLinear().domain([0,1]).range([lw,W-rw]);
  const s=d3.select("#pred-chart").html("").append("svg").attr("viewBox",`0 0 ${W} ${y}`);
  s.append("g").selectAll("line").data([0,.25,.5,.75,1]).join("line").attr("x1",x).attr("x2",x).attr("y1",30).attr("y2",y-20).attr("stroke","#2a2723");
  s.append("g").selectAll("text").data([0,.25,.5,.75,1]).join("text").attr("class","small").attr("x",x).attr("y",y-4).attr("text-anchor","middle").text(d=>pct(d));
  for(const L of layout){const g=s.append("g").attr("transform",`translate(0,${L.y})`);
   if(L.type==="h"){g.append("text").attr("class","gh").attr("x",0).attr("y",26).text(L.g.t);continue;}
   if(L.type==="you"){const [k,n]=L.you;g.append("text").attr("class","lab").attr("x",lw-12).attr("y",rh/2+4).attr("text-anchor","end").attr("font-weight",600).text("You, in the game");
    if(n){g.append("rect").attr("x",lw).attr("y",6).attr("height",rh-12).attr("width",x(k/n)-lw).attr("rx",2).attr("fill","none").attr("stroke","#ece6dc").attr("stroke-width",1.5).attr("stroke-dasharray","4 3");
     g.append("text").attr("class","val").attr("x",x(k/n)+8).attr("y",rh/2+4).text(`${pct(k/n)} (${k} of ${n})`);}
    else g.append("text").attr("class","small").attr("x",lw+4).attr("y",rh/2+4).text("Play some rounds above to add your score");continue;}
   const [lab,v,kind]=L.r;
   g.append("text").attr("class","lab").attr("x",lw-12).attr("y",rh/2+4).attr("text-anchor","end").text(lab);
   g.append("rect").attr("x",lw).attr("y",6).attr("height",rh-12).attr("width",x(v)-lw).attr("rx",2).attr("fill",kind==="base"?"#4a4640":kind==="aisle"?"#9a9286":"#ece6dc");
   g.append("text").attr("class","val").attr("x",x(v)+8).attr("y",rh/2+4).text(pct(v));}
  // annotations: what colour adds
  const ann=[[groups[0],A.color-A.freq,2,1],[groups[1],C.color-C.freq,2,1],[groups[1],C.aisle_color-C.aisle,4,3]];
  ann.forEach(([g,d,i,j])=>{const L1=layout.find(L=>L.type==="r"&&L.g===g&&L.r===g.rows[i]),L0=layout.find(L=>L.type==="r"&&L.g===g&&L.r===g.rows[j]);
   const xx=W-rw+20,y0=L0.y+rh/2,y1=L1.y+rh/2,v=Math.round(d*100);
   s.append("path").attr("d",`M${xx-6},${y0} H${xx} V${y1} H${xx-6}`).attr("fill","none").attr("stroke","#9a9286");
   s.append("text").attr("class","ann").attr("x",xx+8).attr("y",(y0+y1)/2+4).text(`${v>0?"+":v<0?"−":""}${Math.abs(v)} pts from color`);});
  d3.select("#pred-key").html(`<span>Each model is a logistic regression that learned from four fifths of the packs and was scored on the remaining fifth, rotating until every pack had been scored once, using ${A.n.toLocaleString()} packs for product type and ${C.n.toLocaleString()} for claims. The model sees each pack's colors as the share of its area in each of the twelve color families, together with its overall lightness and intensity. Only the last row in each group comes from your rounds in the game.</span>`);
 }
 document.addEventListener("gamescore",draw);draw();
})();
})();
