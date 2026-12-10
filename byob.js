(function(){
const M=window.PKG_META,ALL=window.PKG,Q=M.qualities,$=s=>document.querySelector(s);
const lin=c=>{c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
const gam=c=>{c=c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055;return Math.round(Math.max(0,Math.min(1,c))*255)};
function toHex(L,a,b){const l=Math.pow(L+0.3963377774*a+0.2158037573*b,3),m=Math.pow(L-0.1055613458*a-0.0638541728*b,3),s=Math.pow(L-0.0894841775*a-1.291485548*b,3);
 return"#"+[4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s].map(v=>gam(v).toString(16).padStart(2,"0")).join("").toUpperCase();}
const dE=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const cats=d3.rollups(ALL,v=>v.length,p=>p.c).filter(d=>d[1]>=15).sort((a,b)=>a[0].localeCompare(b[0]));
$("#b-cat").innerHTML=cats.map(([c,n])=>`<option>${c}</option>`).join("");$("#b-cat").value=cats.find(c=>c[0]==="Breakfast cereals")?"Breakfast cereals":cats[0][0];
let selQ=new Set(),altIdx=0;
function shape(c){c=c.toLowerCase();if(/soda|energy|sports/.test(c))return"can";if(/shampoo|conditioner|body wash|lotion|deodorant|mouthwash|plant based|fragrance/.test(c))return"bottle";
 if(/toothpaste|sunscreen|lip|hair styling/.test(c))return"tube";if(/yogurt|ice cream|protein powder|supplement|face/.test(c))return"tub";if(/chips|coffee/.test(c))return"bag";if(/chocolate|protein bar/.test(c))return"bar";return"box";}
const has=(p,q)=>p.q[Q.indexOf(q)]==="P";
function render(){
 const cat=$("#b-cat").value,inCat=ALL.filter(p=>p.c===cat);
 // quality buttons with counts within category
 const counts=Q.map(q=>[q,inCat.filter(p=>has(p,q)).length]).filter(d=>d[1]>=5).sort((a,b)=>b[1]-a[1]);
 for(const q of [...selQ])if(!counts.find(d=>d[0]===q))selQ.delete(q);
 $("#b-q").innerHTML=counts.map(([q,n])=>`<button data-q="${q}" class="${selQ.has(q)?"on":""}">${q} <small>${n}</small></button>`).join("");
 $("#b-q").querySelectorAll("button").forEach(b=>b.onclick=()=>{selQ.has(b.dataset.q)?selQ.delete(b.dataset.q):selQ.add(b.dataset.q);altIdx=0;render();});
 let set=inCat.filter(p=>[...selQ].every(q=>has(p,q))),mode="all";
 if(selQ.size>1&&set.length<5){set=inCat.filter(p=>[...selQ].some(q=>has(p,q)));mode="any";}
 const brands=d3.group(set,p=>p.bn),unk=inCat.filter(p=>p.q.split("").every(c=>c==="I")&&!p.h).length;
 let msg=selQ.size?`<b>${set.length}</b> ${cat.toLowerCase()} packs from <b>${brands.size}</b> brands state ${mode==="all"?"all":"<u>at least one</u>"} of: ${[...selQ].join(", ")}.`:`No quality chosen: palette from all <b>${set.length}</b> ${cat.toLowerCase()} packs (${brands.size} brands).`;
 if(mode==="any")msg+=` Fewer than 5 packs state every chosen quality together, so this combination is not supported.`;
 if(set.length<10)msg+=` <span class="badge warn">under 10 packs: too little evidence</span>`;
 msg+=` Numbers on the buttons count packs that make each claim.`;
 $("#b-n").innerHTML=msg;
 // brand-weighted, coverage-weighted clustering
 const cols=[];for(const[,arr]of brands)for(const p of arr)for(const c of p.pal)cols.push({lab:[c[1],c[2],c[3]],w:c[4]/arr.length,p});
 cols.sort((a,b)=>b.w-a.w);const cl=[];
 for(const c of cols){let k=cl.find(k=>dE(k.lab,c.lab)<0.07);if(!k){k={lab:c.lab.slice(),w:0,ps:new Set(),bs:new Set()};cl.push(k);}
  const t=k.w+c.w;k.lab=k.lab.map((v,i)=>(v*k.w+c.lab[i]*c.w)/t);k.w=t;k.ps.add(c.p);k.bs.add(c.p.bn);}
 cl.forEach(k=>k.hex=toHex(...k.lab));cl.sort((a,b)=>b.w-a.w);const W=d3.sum(cl,k=>k.w)||1;
 const top=cl.filter(k=>k.bs.size>=2).slice(0,6);if(!top.length){$("#b-mock").innerHTML="";$("#b-hex").innerHTML='<span class="empty">No packs match.</span>';$("#b-alt").innerHTML="";$("#b-refs").innerHTML="";return;}
 const pal=i=>{const d=top[i%top.length],rest=top.filter(k=>k!==d),s=rest[0]||d,acc=rest.slice(1).sort((a,b)=>Math.hypot(b.lab[1],b.lab[2])-Math.hypot(a.lab[1],a.lab[2]))[0]||s;return[d,s,acc];};
 const [D,S,A]=pal(altIdx);draw(shape(cat),D,S,A);
 $("#b-hex").innerHTML=[["dominant",D],["secondary",S],["accent",A]].map(([r,k])=>`<span title="${pct(k.w/W)} of weighted pack area; ${k.bs.size} brands"><i style="background:${k.hex}"></i>${k.hex} ${r}</span>`).join("");
 $("#b-alt").innerHTML=top.map((k,i)=>{const [a,b,c]=pal(i);return`<div class="alt" data-i="${i}">${[a,a,b,c].map(x=>`<div style="background:${x.hex}"></div>`).join("")}</div><div class="alt-l">${a.hex} leads · ${pct(a.w/W)} of weighted area · ${a.bs.size} brands</div>`}).join("");
 $("#b-alt").querySelectorAll(".alt").forEach(e=>e.onclick=()=>{altIdx=+e.dataset.i;render();});
 // refs: packs contributing to dominant, one per brand
 const seen=new Set(),refs=[...D.ps].filter(p=>!seen.has(p.bn)&&seen.add(p.bn)).slice(0,9);
 const g=M.grid,rf=d3.select("#b-refs").html("");
 for(const p of refs){const t=rf.append("div").attr("class","tile").node();t.style.backgroundImage=`url(img/${M.sprites[p.sp[0]]})`;t.style.backgroundSize=`${g*100}% ${g*100}%`;t.style.backgroundPosition=`${p.sp[1]/(g-1)*100}% ${p.sp[2]/(g-1)*100}%`;t.title=`${p.b}: ${p.n}`;}
}
const pct=x=>(x*100).toFixed(0)+"%";
function draw(sh,D,S,A){
 const ink=D.lab[0]>0.62?"#1b1a17":"#f6f3ee",name=($("#b-name").value||"Your brand").toUpperCase();
 const bodies={box:'<rect x="90" y="40" width="180" height="330" rx="6" fill="D"/><rect x="270" y="52" width="26" height="318" fill="S" opacity=".85"/><rect x="90" y="250" width="180" height="70" fill="S"/><circle cx="230" cy="210" r="30" fill="A"/>',
  can:'<rect x="105" y="60" width="150" height="300" rx="18" fill="D"/><rect x="115" y="45" width="130" height="18" rx="6" fill="#bbb"/><rect x="105" y="250" width="150" height="40" fill="S"/><rect x="105" y="295" width="150" height="10" fill="A"/>',
  bottle:'<rect x="155" y="30" width="50" height="40" rx="6" fill="A"/><path d="M150 70 h60 q50 30 50 80 v200 q0 20 -20 20 h-120 q-20 0 -20 -20 v-200 q0 -50 50 -80z" fill="D"/><rect x="100" y="250" width="160" height="60" fill="S"/>',
  tube:'<path d="M130 30 h100 l30 300 h-160z" fill="D"/><rect x="155" y="330" width="50" height="40" rx="4" fill="A"/><path d="M118 240 h124 l6 50 h-136z" fill="S"/>',
  tub:'<rect x="80" y="110" width="200" height="26" rx="6" fill="A"/><path d="M90 136 h180 l-16 220 h-148z" fill="D"/><path d="M98 250 h164 l-5 56 h-154z" fill="S"/>',
  bag:'<path d="M95 50 h170 l10 30 l-10 290 h-170 l-10 -290z" fill="D"/><rect x="95" y="40" width="170" height="16" fill="S"/><rect x="85" y="250" width="190" height="60" fill="S"/><circle cx="250" cy="200" r="22" fill="A"/>',
  bar:'<rect x="40" y="150" width="280" height="120" rx="4" fill="D"/><path d="M30 150 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 V150z M330 150 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 l-10 10 l10 10 V150z" fill="D"/><rect x="40" y="240" width="280" height="30" fill="S"/><circle cx="280" cy="190" r="18" fill="A"/>'};
 const geo={box:[150,140],can:[170,118],bottle:[190,128],tube:[150,100],tub:[200,138],bag:[150,140],bar:[205,230]}[sh],ty=geo[0],maxW=geo[1];
 const svg=d3.select("#b-mock");svg.html('<ellipse cx="180" cy="395" rx="120" ry="10" fill="rgba(0,0,0,.08)"/>'+bodies[sh].replace(/"D"/g,`"${D.hex}"`).replace(/"S"/g,`"${S.hex}"`).replace(/"A"/g,`"${A.hex}"`));
 function fit(t,max,min){let f=+t.attr("font-size");while(t.node().getComputedTextLength()>maxW&&f>min){f-=1;t.attr("font-size",f);}return t.node().getComputedTextLength()<=maxW;}
 const ws=name.split(" ");let lines=[name];
 const t1=svg.append("text").attr("x",180).attr("y",ty).attr("text-anchor","middle").attr("fill",ink).attr("font-family","Iowan Old Style,Georgia,serif").attr("font-weight",700).attr("font-size",34).text(name);
 if(!fit(t1,34,18)&&ws.length>1){const mid=Math.ceil(ws.length/2);lines=[ws.slice(0,mid).join(" "),ws.slice(mid).join(" ")];t1.text(lines[0]).attr("y",ty-14).attr("font-size",30);fit(t1,30,12);
  const t2=svg.append("text").attr("x",180).attr("y",ty+14).attr("text-anchor","middle").attr("fill",ink).attr("font-family","Iowan Old Style,Georgia,serif").attr("font-weight",700).attr("font-size",t1.attr("font-size")).text(lines[1]);fit(t2,+t1.attr("font-size"),10);}
 else fit(t1,34,8);
 let wl=[...selQ].slice(0,3);const sub=svg.append("text").attr("x",180).attr("y",(lines.length>1?ty+38:ty+24)).attr("text-anchor","middle").attr("fill",ink).attr("font-size",11).attr("letter-spacing","1.5");
 const setW=()=>sub.text((wl.length?wl.join(" · "):$("#b-cat").value).toUpperCase());setW();
 while(!fit(sub,11,8)&&wl.length>1){wl.pop();sub.attr("font-size",11);setW();}
 svg.selectAll("path,rect,circle").style("transition","fill .4s");}
$("#b-cat").onchange=()=>{altIdx=0;render();};$("#b-name").oninput=render;render();
})();
