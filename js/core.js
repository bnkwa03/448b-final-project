// Shared data and helpers for the article
window.K=(function(){
 const M=window.PKG_META, V=window.V5;
 const QA=M.qualities, QS=V.QS;
 const $=s=>document.querySelector(s);
 const pct=x=>Math.round(x*100)+"%";
 const tip=document.getElementById("tip");
 function show(e,h){tip.innerHTML=h;tip.style.opacity=1;move(e);}
 function move(e){const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-16;if(y+h>innerHeight-8)y=Math.max(8,e.clientY-h-16);tip.style.left=x+"px";tip.style.top=y+"px";}
 function hide(){tip.style.opacity=0;}
 function lin(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
 function gam(c){c=c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055;return Math.round(Math.max(0,Math.min(1,c))*255);}
 function toLab(hex){const r=lin(parseInt(hex.slice(1,3),16)),g=lin(parseInt(hex.slice(3,5),16)),b=lin(parseInt(hex.slice(5,7),16));
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return[0.2104542553*l+0.793617785*m-0.0040720468*s,1.9779984951*l-2.428592205*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.808675766*s];}
 function toHex(L,a,b){const l=Math.pow(L+0.3963377774*a+0.2158037573*b,3),m=Math.pow(L-0.1055613458*a-0.0638541728*b,3),s=Math.pow(L-0.0894841775*a-1.291485548*b,3);
  return"#"+[4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s].map(v=>gam(v).toString(16).padStart(2,"0")).join("").toUpperCase();}
 const dE=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 function fam(L,a,b){const C=Math.hypot(a,b);let h=Math.atan2(b,a)*180/Math.PI;if(h<0)h+=360;
  if(C<0.03)return L>0.85?"white":(L<0.3?"black":"grey");if(h>=20&&h<95&&L<0.55)return"brown";
  if(h>=350||h<40)return L>0.75?"pink":"red";if(h<75)return"orange";if(h<120)return"yellow";if(h<170)return"green";if(h<220)return"teal";if(h<290)return"blue";if(h<330)return"purple";return"pink";}
 const FAMS=["white","grey","black","brown","red","orange","yellow","green","teal","blue","purple","pink"];
 const ink=hex=>{const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return(0.299*r+0.587*g+0.114*b)>145?"#141210":"#f3eee6";};
 function tile(el,p){const g=M.grid;el.style.backgroundImage=`url(img/${M.sprites[p.sp[0]]})`;el.style.backgroundSize=`${g*100}% ${g*100}%`;el.style.backgroundPosition=`${p.sp[1]/(g-1)*100}% ${p.sp[2]/(g-1)*100}%`;}
 const sw=h=>`<i class="sw" style="background:${h}"></i>`;
 // packs
 const QI=QS.map(q=>QA.indexOf(q));
 const ALL=window.PKG.map(p=>{const lead=p.pal[0];const f=V.packs[p.id]||{};
  return Object.assign(p,{coded:p.q.split("").some(c=>c!=="I"),cl:QS.filter((q,k)=>p.q[QI[k]]==="P"),lead:lead[0],leadLab:[lead[1],lead[2],lead[3]],leadFam:fam(lead[1],lead[2],lead[3]),
   L:f.L,C:f.C,warm:f.warm,season:f.s,hue:((Math.atan2(lead[3],lead[2])*180/Math.PI)+360)%360,chroma:Math.hypot(lead[2],lead[3])});});
 const BYID=new Map(ALL.map(p=>[p.id,p]));
 const CODED=ALL.filter(p=>p.coded&&p.cl.length);
 const BASEQ=V.base;
 function packTip(e,p,extra){show(e,`<div class="ph" data-id="${p.id}"></div><b>${p.b||"(no brand)"}</b><br>${p.n||""}<br><span class="m">${p.c}</span><br>${p.pal.slice(0,4).map(c=>sw(c[0])).join("")}<span class="m mono">${p.lead}</span>${p.cl.length?`<br>Claims ${p.cl.join(", ")}`:""}${extra||""}`);
  const ph=tip.querySelector(".ph");if(ph)tile(ph,p);}
 function famHexes(){const o={};const F=window.FIND&&window.FIND.pass?window.FIND.pass.famhex:null;return F;}
 return{M,V,QA,QS,$,pct,show,move,hide,toLab,toHex,dE,fam,FAMS,ink,tile,sw,ALL,BYID,CODED,BASEQ,packTip,FAMHEX:famHexes()};
})();
