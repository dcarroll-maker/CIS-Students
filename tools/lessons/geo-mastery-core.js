"use strict";
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.CISGeoMastery=factory()})(typeof globalThis!=="undefined"?globalThis:this,()=>{
const DAYS={again:1,developing:3,secure:7},DAY=86400000;
function build({statements=[],lessons=[],topics=[],cases=[],caseMap=[],dossiers=[],workshops=[],diagrams=[],strands=[]}){
const out=[],sm=new Map(statements.map(s=>[s.id,s])),seen=new Set();
function add(id,topic,kind,prompt,answer,statementIds=[],caseId=""){if(!topic||!prompt||!answer||seen.has(id))return;seen.add(id);out.push({id,topic,kind,prompt,answer,statementIds,caseId})}
for(const s of statements){const l=lessons.find(x=>x.id===s.id);if(l)add("statement-"+s.id,s.topic,"Concept",l.question,l.answer,[s.id])}
for(const t of topics)for(const [i,q] of (t.questions||[]).entries())add(t.id+"-q"+(i+1),t.id,"Concept",q.prompt,q.answer);
for(const s of strands){const ids=statements.filter(x=>x.strand===s.id).map(x=>x.id);add("mastery-term-"+s.id,s.topic,"Terminology","Define "+s.term,s.definition,ids);add("mastery-strand-"+s.id,s.topic,"Concept",s.question,s.answer,ids)}
for(const c of cases){const ids=caseMap.find(x=>x.id===c.id)?.statements||[],byTopic=new Map();for(const id of ids){const s=sm.get(id);if(s){if(!byTopic.has(s.topic))byTopic.set(s.topic,[]);byTopic.get(s.topic).push(id)}}for(const [topic,st] of byTopic){const base="mastery-case-"+c.id+"-"+topic;add(base+"-place",topic,"Case location","Locate the case: "+c.title,c.place,st,c.id);add(base+"-evidence",topic,"Case evidence","Recall one dated piece of evidence from "+c.title,c.date+" · "+c.evidence,st,c.id);add(base+"-process",topic,"Case explanation","Explain a geographical mechanism illustrated by "+c.title,c.reasoning,st,c.id);add(base+"-limit",topic,"Case evaluation","Identify a limitation when using evidence from "+c.title,c.limit,st,c.id);add(base+"-apply",topic,"Case application",c.title+" — "+c.task,c.guidance,st,c.id)}}
for(const d of dossiers){const byTopic=new Map();for(const id of d.statements){const s=sm.get(id);if(s){if(!byTopic.has(s.topic))byTopic.set(s.topic,[]);byTopic.get(s.topic).push(id)}}for(const [topic,ids] of byTopic)for(const [i,f] of d.facts.entries())add("mastery-dossier-"+d.id+"-"+topic+"-"+i,topic,"Case evidence",d.title+" — "+f.q,f.a,ids,f.source)}
for(const w of workshops){const ss=statements.filter(s=>s.strand===w.id);if(ss.length)add("mastery-skill-"+w.id,ss[0].topic,"Data and skills",w.stimulus.kind+"\n"+w.stimulus.headers.join(" | ")+"\n"+w.stimulus.rows.map(r=>r.join(" | ")).join("\n")+"\n"+w.task,w.answer,ss.map(s=>s.id))}
for(const d of diagrams){const ss=statements.filter(s=>s.topic===d.topic);add("mastery-diagram-"+d.topic,d.topic,"Process diagram",d.question,d.answer,ss.map(s=>s.id));if(d.steps.length>2){const n=1;add("mastery-diagram-"+d.topic+"-gap",d.topic,"Process diagram","Complete the missing stage: "+d.steps.map((v,i)=>i===n?"[missing step]":v).join(" → "),d.steps[n],ss.map(s=>s.id))}}
return out}
function valid(r){return r&&Object.hasOwn(DAYS,r.rating)&&Number.isFinite(r.due)}
function summary(cards,ratings={},now=Date.now()){let attempted=0,secure=0,due=0,needs=0;for(const c of cards){const r=ratings[c.id];if(!valid(r))continue;attempted++;if(r.rating==="secure")secure++;if(r.rating==="again")needs++;if(r.due<=now)due++}return{total:cards.length,attempted,secure,due,needs,unseen:cards.length-attempted}}
function queue(cards,ratings={},mode="recommended",now=Date.now()){const group=c=>{const r=ratings[c.id];if(!valid(r))return 2;if(r.due<=now)return r.rating==="again"?0:1;return r.rating==="again"?3:4};return cards.filter(c=>{const g=group(c);return mode==="due"?g<2:mode==="weak"?g===0||g===3:mode==="new"?g===2:mode==="all"?true:g<=2}).map((c,i)=>({c,i,g:group(c)})).sort((a,b)=>a.g-b.g||(a.g<2?(ratings[a.c.id].due-ratings[b.c.id].due):0)||a.i-b.i).map(x=>x.c)}
function rating(r,now=Date.now()){if(!Object.hasOwn(DAYS,r))throw Error("Unknown confidence rating");return{rating:r,due:now+DAYS[r]*DAY}}
return{build,summary,queue,rating,DAYS}
});

