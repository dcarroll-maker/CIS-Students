"use strict";
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.CISGlossary=api;})(typeof globalThis!=="undefined"?globalThis:this,()=>{
const normalized=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const subjects=new Set(["geography","ess"]);
function clean(data, raw={}){
 const group=data.groups.find(g=>g.id===raw.topic), strand=data.strands.find(s=>s.id===raw.strand);
 let subject=subjects.has(raw.subject)?raw.subject:"";
 if(!subject&&group)subject=group.subject;
 const topic=group&&(!subject||group.subject===subject)?group.id:"";
 return {subject,topic,strand:strand&&strand.topic===topic?strand.id:"",level:["SL","HL","HL-only"].includes(raw.level)?raw.level:"",q:String(raw.q||"").slice(0,160),letter:/^[A-Z]$/.test(raw.letter||"")?raw.letter:"",mode:raw.mode==="recall"?"recall":"reference"};
}
function filter(data, f){
 const words=normalized(f.q).split(" ").filter(Boolean);
 const labels=new Map(data.groups.map(x=>[x.id,x.label]));
 const ss=new Map(data.strands.map(x=>[x.id,x.label]));
 return data.entries.filter(x=>(!f.subject||x.subject===f.subject)&&(!f.topic||x.topic===f.topic)&&(!f.strand||x.strands.includes(f.strand))&&(!f.level|| (f.level==="SL"?x.level==="SL/HL":f.level==="HL-only"?x.level==="HL":true))&&(!f.letter||normalized(x.term).charAt(0).toUpperCase()===f.letter)&&words.every(w=>normalized([x.term,x.definition,...x.aliases,labels.get(x.topic),...x.strands.map(s=>ss.get(s))].join(" ")).includes(w))).sort((a,b)=>a.term.localeCompare(b.term,"en",{sensitivity:"base"})||a.topic.localeCompare(b.topic));
}
function params(f){const p=new URLSearchParams();for(const k of ["subject","topic","strand","level","q","letter","mode"])if(f[k]&&(k!=="mode"||f[k]!=="reference"))p.set(k,f[k]);return p.toString()}
function destination(page,x,group){let p=new URLSearchParams({subject:x.subject});if(group.syllabus)p.set("topic",x.topic);if(x.level==="HL")p.set("level","HL");return page+"?"+p.toString();}
function validate(data){if(!data||!Array.isArray(data.groups)||!Array.isArray(data.entries)||!Array.isArray(data.strands))throw Error("Invalid glossary");const g=new Map(data.groups.map(x=>[x.id,x])),s=new Map(data.strands.map(x=>[x.id,x])),ids=new Set();for(const e of data.entries){if(ids.has(e.id)||!g.has(e.topic)||g.get(e.topic).subject!==e.subject||!["SL/HL","HL"].includes(e.level)||!e.term||!e.definition||!e.sources.length||e.strands.some(x=>s.get(x)?.topic!==e.topic))throw Error("Invalid glossary entry: "+e.id);ids.add(e.id)}return data}
return {clean,filter,params,destination,validate};
});
