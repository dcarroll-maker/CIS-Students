"use strict";(function(g){
const levelOK=(l,level)=>!level||level==="HL"||level==="SL"&&l!=="HL"||level==="HL-only"&&l==="HL";
const scope=(r,f)=>(!f.subject||r.subject===f.subject)&&(!f.topic||r.topic===f.topic)&&levelOK(r.level,f.level)&&(!f.q||String(r.code+" "+r.label+" "+(r.explanation||"")).toLowerCase().includes(f.q.toLowerCase().trim()));
function build(entries,geo,ess){const byId=new Map([...geo,...ess].map(r=>[r.id,r]));return entries.map(p=>({...p,...byId.get(p.id)}))}
function groupedCases(records,topics){const t=new Set(topics),map=new Map();for(const r of records){if(!r.topics.some(x=>t.has(x))||!Array.isArray(r.coords)||r.coords.length!==2||!r.coords.every(Number.isFinite)||Math.abs(r.coords[0])>90||Math.abs(r.coords[1])>180)continue;const key=r.coords.join(",");if(!map.has(key))map.set(key,{coords:r.coords,records:[]});map.get(key).records.push(r)}return [...map.values()]}
function csv(rows){return rows.map(r=>r.map(x=>'"'+String(x??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(",")).join("\r\n")}
const api={levelOK,scope,build,groupedCases,csv};if(typeof module!=="undefined"&&module.exports)module.exports=api;else g.CISConnected=api;
})(typeof globalThis!=="undefined"?globalThis:this);