"use strict";
function runRound(stock, requests) {
 const req=requests.reduce((x,y)=>x+y,0);const caught=Math.min(stock,req), survives=stock-caught, adds=Math.min(40-survives,Math.floor(survives/2));return {start:stock,requested:req,catch:caught,recruits:adds,end:survives+adds};
}
if(typeof module!=="undefined") module.exports={runRound};
if(typeof document!=="undefined"){
 const ids=["a","b","c","d"],form=document.querySelector("#form"),status=document.querySelector("#status"),results=document.querySelector("#results"),plot=document.querySelector("#plot"),advance=document.querySelector("#advance"),download=document.querySelector("#download");let rows=[],stock=40;
 function refresh(){status.textContent="Round "+rows.length+" of 6. Stock: "+stock+" fish. Total catch: "+rows.reduce((s,r)=>s+r.catch,0)+" fish.";results.replaceChildren();rows.forEach((r,i)=>{const tr=document.createElement("tr");[i+1,r.start,r.requested,r.catch,r.recruits,r.end].forEach(n=>{const td=document.createElement("td");td.textContent=n;tr.append(td)});results.append(tr)});
  const svg=(tag,attrs,text)=>{let x=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attrs).forEach(([k,v])=>x.setAttribute(k,v));if(text!==undefined)x.textContent=text;plot.append(x)};plot.replaceChildren();for(let i=0;i<=4;i++){let y=175-i*37;svg("line",{x1:42,y1:y,x2:610,y2:y,stroke:"#a9a9a9"});svg("text",{x:5,y:y+4,fill:"currentColor","font-size":11},i*10)};for(let i=0;i<=6;i++)svg("text",{x:42+i*94,y:195,fill:"currentColor","font-size":11},i);svg("text",{x:300,y:215,fill:"currentColor","font-size":11},"Round");svg("polyline",{points:[40,...rows.map(r=>r.end)].map((s,i)=>(42+i*94)+","+(175-s*3.7)).join(" "),fill:"none",stroke:"#27716a","stroke-width":4});advance.disabled=rows.length===6;download.disabled=rows.length===0;}
 form.addEventListener("submit",e=>{e.preventDefault();if(rows.length>=6)return;let req=ids.map(id=>Number(document.getElementById(id).value));if(req.some(n=>!Number.isInteger(n)||n<0||n>10))return;let r=runRound(stock,req);rows.push(r);stock=r.end;refresh()});
 document.getElementById("cooperate").onclick=()=>ids.forEach(id=>document.getElementById(id).value=2);
 document.getElementById("reset").onclick=()=>{rows=[];stock=40;refresh()};
 download.onclick=()=>{const blob=new Blob(["Round,Start,Requested,Catch,Recruits,End\n"+rows.map((r,i)=>[i+1,r.start,r.requested,r.catch,r.recruits,r.end].join(",")).join("\n")],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="shared-fish-stock.csv";a.click();URL.revokeObjectURL(url)};refresh();
}
