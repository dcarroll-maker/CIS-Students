"use strict";
const clamp=x=>Math.max(0,Math.min(100,x));
function simulate(nut,temp,mix){
 let n=12,a=8,d=2,o=85,records=[{step:0,n,a,d,o}];
 for(let step=1;step<=20;step++){
  let growth=Math.min(n,.22*n*(1-a/100)),death=.16*a,decay=Math.min(d,.14*d*(.6+temp/10));
  n=clamp(n+nut-growth-.035*n);a=clamp(a+growth-death);d=clamp(d+death-decay);
  o=clamp(o+(.025+.016*mix)*(100-o)+.04*a-2.7*decay-.35);
  records.push({step,n,a,d,o});
 }
 return records;
}
if(typeof module!=="undefined")module.exports={simulate};
if(typeof document!=="undefined"){
 const ids=["nut","temp","mix"],$=x=>document.getElementById(x),val=x=>Number($(x).value),plot=$("plot");let data=[],settings=[];
 function svg(tag,attrs,t){const p=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))p.setAttribute(k,v);if(t!==undefined)p.textContent=t;plot.append(p)}
 function render(){plot.replaceChildren();for(let i=0;i<=100;i+=20){const y=255-i*2.15;svg("line",{x1:55,y1:y,x2:695,y2:y,stroke:"#ddd"});svg("text",{x:12,y:y+4,fill:"#333","font-size":12},i)}for(let i=0;i<=20;i+=5)svg("text",{x:53+i*32,y:277,fill:"#333","font-size":12},i);svg("text",{x:337,y:295,"font-size":12,fill:"#333"},"Model step");
 for(const [k,col] of [["a","#246b50"],["d","#8e4733"],["o","#215ea4"]])if(data.length)svg("polyline",{points:data.map(r=>[55+r.step*32,255-r[k]*2.15].join(",")).join(" "),fill:"none",stroke:col,"stroke-width":3});
 $("rows").replaceChildren();data.forEach(r=>{const tr=document.createElement("tr");[r.step,r.n,r.a,r.d,r.o].forEach((v,j)=>{const td=document.createElement("td");td.textContent=j?v.toFixed(1):v;tr.append(td)});$("rows").append(tr)});
 $("csv").disabled=!data.length;
 }
 for(const id of ids)$(id).oninput=()=>{$(id+"v").value=val(id);};
 $("run").onclick=()=>{settings=ids.map(val);data=simulate(...settings);$("status").textContent="Peak algae: "+Math.max(...data.map(x=>x.a)).toFixed(1)+"; minimum oxygen: "+Math.min(...data.map(x=>x.o)).toFixed(1)+" (illustrative indices).";render()};
 $("reset").onclick=()=>{ids.forEach((id,j)=>{$(id).value=[4,5,4][j];$(id+"v").value=$(id).value});data=[];$("status").textContent="Set your variables, then run the model.";render()};
 $("csv").onclick=()=>{const csv="step,nutrient_index,algal_index,organic_matter_index,oxygen_index,input,temperature_setting,mixing_setting\n"+data.map(r=>[r.step,r.n,r.a,r.d,r.o,...settings].join(",")).join("\n");let a=document.createElement("a");const u=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.href=u;a.download="eutrophication-model.csv";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};render();
}
