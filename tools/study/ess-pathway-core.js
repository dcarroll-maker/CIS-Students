(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ESSPathway=factory()})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
const ratings=["Not rated","Revisit","Practising","Confident"];
function rows(d,level){const all=d.groups.flatMap(([unit,title,common,last])=>Array.from({length:last},(_,i)=>({id:unit+"."+(i+1),unit,title,level:i<common?"SL/HL":"HL"}))).concat(d.special.map(([id,unit,title])=>({id,unit,title,level:"HL"})));return all.filter(x=>level==="HL"||x.level==="SL/HL")}
function links(d,id,level){if(level!=="HL")return [];const alias={"1.3.19-HL":"1.3.19","2.4.6-HL":"2.4.6","6.4.6-HL":"6.4.6","2.2-PRACT-HL":"2.2.25","4.4-BOD-HL":"4.4.14","4.4-BIOTIC-HL":"4.4.14","4.4-WQI-HL":"4.4.15"};return d.periods.filter(p=>p.refs.includes(alias[id]||id))}
function ordered(d,level,topic,q,saved,filter){const priority=x=>({Revisit:0,Practising:1,"Not rated":2,Confident:3}[saved[x.id]||"Not rated"]??2);return rows(d,level).filter(x=>(!topic||x.unit===topic)&&(!q||(x.id+" "+x.title).toLowerCase().includes(q.toLowerCase()))&&(!filter||(saved[x.id]||"Not rated")===filter)).map((r,i)=>({r,i})).sort((a,b)=>priority(a.r)-priority(b.r)||a.i-b.i).map(x=>x.r)}
function nums(a){if(a.some(x=>typeof x!=="number"||!Number.isFinite(x)||x<0))throw Error("Enter non-negative finite numbers.");return a}
function integer(a){nums(a);if(a.some(x=>!Number.isInteger(x)))throw Error("Use whole counts.");return a}
function productivity(g,r){nums([g,r]);return g-r}
function bottles(i,l,d,h){nums([i,l,d,h]);if(h<=0||d>i||l<d)throw Error("Use a positive time and internally consistent light/dark oxygen readings.");return {net:(l-i)/h,resp:(i-d)/h,gross:(l-d)/h}}
function bod(i,f){nums([i,f]);if(f>=i||f<=0)throw Error("Simple undiluted calculation requires oxygen depletion and non-zero residual DO. Check the full protocol.");return i-f}
function lincoln(a,b,m){integer([a,b,m]);if(!a||!b||!m||m>Math.min(a,b))throw Error("Recaptured marks must be between 1 and both sample counts.");return a*b/m}
function simpson(counts){integer(counts);const n=counts.reduce((s,v)=>s+v,0),den=counts.reduce((s,v)=>s+v*(v-1),0);if(n<2||den<=0)throw Error("Reciprocal index is undefined for these counts.");return n*(n-1)/den}
function dependency(y,w,o){integer([y,w,o]);if(!w)throw Error("Working-age count must be positive.");return 100*(y+o)/w}
function efficiency(a,b){nums([a,b]);if(a<=0||b>a)throw Error("Use a positive input and a transfer no greater than input.");return 100*b/a}
function decoupling(g0,g1,e0,e1){nums([g0,g1,e0,e1]);if(!g0||!e0)throw Error("Baseline values must be positive.");const g=100*(g1/g0-1),e=100*(e1/e0-1);return{g,e,type:g<=0?"No positive economic growth; do not classify by this simplified rule":e<0?"Absolute decoupling":e===0?"Impact stable with economic growth":e<g?"Relative decoupling":"No decoupling in this comparison"}}
function wqi(scores,weights){nums(scores);nums(weights);if(scores.length!==weights.length||!scores.length||scores.some(x=>x>100)||!weights.some(x=>x>0))throw Error("Use equal-length 0–100 normalised scores and non-negative weights.");return scores.reduce((s,v,i)=>s+v*weights[i],0)/weights.reduce((a,b)=>a+b,0)}
return{ratings,rows,links,ordered,productivity,bottles,bod,lincoln,simpson,dependency,efficiency,decoupling,wqi}});
