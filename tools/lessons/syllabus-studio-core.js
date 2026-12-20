"use strict";
(function(root){
const key="cis-syllabus-studio-v1",levels=["","SL","HL","HL-only"];
const matches=(p,f={})=>(!f.subject||p.subject===f.subject)&&(!f.topic||p.topic===f.topic)&&(f.level!=="SL"||p.level!=="HL")&&(f.level!=="HL-only"||p.level==="HL")&&(!f.q||String(p.code+" "+p.label).toLowerCase().includes(f.q.toLowerCase().trim()));
const filter=(rows,f)=>rows.filter(p=>matches(p,f));
function clean(raw){const result={};for(const [id,v] of Object.entries(raw||{}).slice(0,2000)){if(!/^[a-zA-Z0-9._-]{1,100}$/.test(id)||!v||typeof v!=="object")continue;result[id]={confidence:[0,1,2,3].includes(v.confidence)?v.confidence:0,done:v.done===true}}return result}
function read(storage){try{return clean(JSON.parse(storage.getItem(key)||"{}"))}catch{return {}}}
function save(storage,progress,id,state){const next=clean({...progress,[id]:state});storage.setItem(key,JSON.stringify(next));return next}
function stats(points,progress){return {total:points.length,done:points.filter(p=>progress[p.id]?.done).length,confident:points.filter(p=>progress[p.id]?.confidence===3).length,review:points.filter(p=>progress[p.id]?.confidence===1).length}}
const cell=x=>'"'+String(x??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
function csv(rows){return rows.map(r=>r.map(cell).join(",")).join("\r\n")}
function progressCSV(points,state){return csv([["Subject","Syllabus point","Learning cue","Level","Confidence 0–3","Practice completed"],...points.map(p=>[p.subject,p.code,p.label,p.level,state[p.id]?.confidence||0,state[p.id]?.done?"Yes":"No"])])}
function audit(points,geo,notes){const exact=new Set((geo||[]).map(r=>r.id)),broad=new Set((notes||[]).map(r=>r.id));return points.map(p=>({...p,coverage:exact.has(p.id)?"Point explanation":broad.has(p.strand)?"Subtopic notes":"Linked viewing only"}))}
const api={key,levels,matches,filter,clean,read,save,stats,csv,progressCSV,audit};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.CISStudio=api;
})(typeof globalThis!=="undefined"?globalThis:this);