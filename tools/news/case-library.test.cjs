"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),L=require("./case-library-core.js");
const data=require("../lessons/research-evidence.json"),supp=require("./case-curriculum.json"),units=require("../study/content.json").units,gl=require("../lessons/geo-case-syllabus.json"),sm=require("../lessons/geo-syllabus-map.json"),geo=require("../lessons/curriculum-geo.json"),ess=require("../lessons/curriculum-ess.json"),concepts=require("../lessons/topic-concepts.json");
const M=L.build(data,supp,units,gl,sm,geo,ess,concepts);
test("all historical source records, legacy anchors and new cases retained without duplicate IDs",()=>{
 assert.equal(M.records.length,data.records.length+supp.legacy.length+supp.new.length);
 assert.equal(new Set(M.records.map(r=>r.id)).size,M.records.length);
 for(const r of data.records){const found=M.records.find(x=>r.id===x.id);assert.equal(found.evidence,r.evidence);assert.equal(found.source,r.source);assert.deepEqual(found.rows,r.rows)}
});
test("all topic groups have cases, all ESS strands and HL lenses have explicit valid mappings",()=>{
 for(const t of units)assert.ok(M.records.some(r=>r.topics.includes(t.id)),t.id);
 const ids=new Set(M.records.flatMap(r=>r.essStrands.map(s=>s.id)));
 for(const s of ess.strands){assert.ok(ids.has(s.id),s.id);assert.ok(supp.essApplications[s.id],s.id)}
 for(const [id,links] of Object.entries(supp.essLinks)){assert.ok(M.records.some(r=>r.id===id),id);for(const l of links)assert.ok(M.strandMap.has(l),id+" "+l)}
});
test("all existing Geography statement mappings resolve and are retained",()=>{
 for(const l of gl.records){const r=M.records.find(x=>x.id===l.id);assert.ok(r,l.id);assert.ok(l.statements.every(id=>r.geoStatements.some(s=>s.id===id)),l.id)}
 for(const r of M.records)for(const t of r.topics)assert.ok(M.topicMap.has(t),t)
});
test("subject, SL/HL, cross-subject, topic and multiword search filters",()=>{
 const filter=(subject,topic,level,query)=>M.records.filter(r=>L.matches(r,{subject,topic,level,query},M));
 assert.ok(filter("ess","e-2","SL","yellowstone").some(r=>r.id==="yellowstone-wolves"));
 assert.ok(filter("ess","e-4","SL","Minamata").some(r=>r.id==="minamata-mercury"));
 assert.ok(filter("geography","g-a","HL","Singapore").some(r=>r.id==="singapore-newater"));
 assert.equal(filter("ess","e-law","SL","").length,0);
 assert.ok(filter("ess","e-law","HL","").length>0);
 assert.equal(filter("geography","g-power","SL","").length,0);
 assert.equal(filter("geography","e-4","HL","").length,0);
 assert.ok(filter("geography","","","Hong Kong transport").length>0);
 assert.equal(filter("ess","","","not-a-case-123").length,0);
});
test("every curated topic routes to real syllabus and correct exam paper and level",()=>{
 
 for(const t of units){
  for(const lev of ["SL","HL"]){
   if(t.level==="HL"&&lev==="SL")continue;
   const example=M.records.find(r=>r.topics.includes(t.id));const options=L.caseExamLinks(example,t,lev);
   for(const a of options){
    const u=new URL(a.url,"https://school.example/tools/news/");assert.equal(u.pathname,"/tools/study/exam.html");assert.equal(u.searchParams.get("topic"),t.id);assert.equal(u.searchParams.get("subject"),t.subject);assert.equal(u.searchParams.get("level"),lev);assert.equal(u.searchParams.get("paper"),a.paper);
    const q=L.questionFor(example,t,a.paper);assert.equal(q.id,u.searchParams.get("question"));assert.equal(u.searchParams.get("case"),example.id);assert.equal(q.marks,null);assert.ok(q.prompt&&q.stimulus&&q.caseId);assert.ok(q.level===lev||q.level==="SL/HL");
   }
   const u=new URL(L.syllabusURL(t,lev),"https://school.example/tools/news/");assert.equal(u.pathname,"/tools/lessons/curriculum.html");assert.equal(u.searchParams.get("topic"),t.id);
  }
 }
});
test("new evidence distinguishes policy targets from observations; URLs are HTTPS",()=>{
 for(const r of M.records){assert.ok(L.safeURL(r.source));assert.ok(r.evidence);assert.ok(r.limit,r.id)}
 assert.match(M.records.find(r=>r.id==="biodiversity-30x30").kind,/target/);
 assert.equal(L.safeURL("javascript:alert(1)"),"");
});
test("every individual case has an exact unmarked question route for every mapped topic/paper",()=>{
 let count=0;for(const r of M.records)for(const id of r.topics){const t=M.topicMap.get(id);for(const lev of (t.level==="HL"?["HL"]:["SL","HL"])){for(const a of L.caseExamLinks(r,t,lev)){const u=new URL(a.url,"https://school.example/tools/news/"),q=L.questionFor(r,t,a.paper);assert.equal(q.caseId,r.id);assert.equal(q.topic,t.id);assert.equal(q.id,u.searchParams.get("question"));assert.equal(q.marks,null);assert.ok(q.prompt.length>10&&q.stimulus.includes(r.title));count++}}}assert.ok(count>400);
});

test("extended case dossiers and news briefs preserve original evidence and resolve real case connections",()=>{
 const R=require("./research.js"),topics=require("./topics.json"),news=require("./curated-news.json").articles,byId=new Map(M.records.map(r=>[r.id,r]));
 const briefs=news.filter(a=>a.brief);
 assert.equal(briefs.length,22);
 assert.equal(M.records.filter(r=>r.depth).length,18);
 assert.equal(new Set(news.map(a=>a.url)).size,news.length);
 for(const a of briefs){assert.ok(R.safe(a,topics),a.url);assert.equal(R.sourceKind(a.source),"evidence");assert.equal(R.access(a.source),"preferred");for(const key of ["evidence","process","perspectives","limitation","question"])assert.ok(a.brief[key].length>=35,key);for(const id of a.brief.caseIds){assert.ok(byId.get(id)?.comparison,id);assert.ok(a.brief.cases.find(c=>c.id===id)?.title,id)}}
 for(const r of M.records.filter(r=>r.depth)){const d=r.depth;for(const key of ["analysis","responses","evaluation","question","currentContext"])assert.ok(d[key].length>=35,key);assert.ok(briefs.some(a=>a.url===d.source&&a.date===d.sourceDate));for(const id of d.compare)assert.ok(byId.has(id),id)}
});

test("each of the 140 cases has an individually authored comparative question and valid contrasting case",()=>{
 const byId=new Map(M.records.map(r=>[r.id,r]));
 assert.equal(M.records.length,140);assert.equal(Object.keys(supp.comparisons).length,M.records.length);
 assert.equal(new Set(M.records.map(r=>r.comparison.question)).size,140);
 for(const r of M.records){assert.ok(r.comparison.question.length>=60,r.id);assert.ok(byId.has(r.comparison.compareId),r.id);assert.notEqual(r.comparison.compareId,r.id);assert.ok(byId.get(r.comparison.compareId).evidence);for(const x of r.comparison.context||[]){assert.ok(L.safeURL(x.url),r.id);assert.ok(x.evidence&&x.limitation&&x.source&&x.date)}}
 assert.equal(M.records.filter(r=>r.comparison.context?.length).length,55);
});

test("exam-ready revision uses original dated facts and qualifiers for every case",()=>{
 for(const r of M.records){const v=L.revision(r);assert.equal(v.fact,r.evidence);assert.equal(v.source,r.source);assert.equal(v.qualification,r.limit);assert.ok(v.date&&v.mechanism&&v.judgement&&v.practice,r.id)}
});
test("coverage audit distinguishes direct mappings, supplementary enquiry links and remaining gaps",()=>{
 const g=L.auditCoverage(M,{subject:"geography"}),e=L.auditCoverage(M,{subject:"ess"});
 assert.equal(g.length,174);assert.equal(e.length,30);
 assert.equal(g.filter(x=>x.cases.length>0).length,135);
 assert.equal(g.filter(x=>x.status==="enquiry").length,39);
 assert.equal(g.filter(x=>x.status==="gap").length,0);
 assert.ok(e.every(x=>x.cases.length>0));
 assert.ok(L.auditCoverage(M,{subject:"geography",level:"SL"}).every(x=>x.level!=="HL"));
 const caseIds=new Set(M.records.map(r=>r.id));
 assert.equal(M.enquiries.length,41);
 for(const en of M.enquiries){assert.ok(L.safeURL(en.url));assert.ok(en.activity&&en.question&&en.limit&&en.checked);for(const id of en.cases)assert.ok(caseIds.has(id),id);for(const id of en.statements)assert.ok(M.statementMap.has(id));for(const id of en.strands)assert.ok(M.essStrands.some(s=>s.id===id));for(const im of en.images||[])assert.ok(L.safeURL(im.url)&&im.alt&&im.caption)}
});
test("only comparable annual numeric extracted observations are charted",()=>{
 const plotted=M.records.filter(r=>L.series(r));assert.equal(plotted.length,8);
 for(const r of plotted){const s=L.series(r);assert.equal(s.points.length,r.rows.length);assert.equal(s.unit,r.unit);assert.equal(s.source,r.source);assert.deepEqual(s.points.map(p=>p.value),r.rows.map(row=>row[1]))}
 assert.equal(L.series(M.records.find(r=>r.id==="unhcr-displacement-2026")),null);
 assert.equal(L.series({rows:[["2025",1],["2026",2],["2027",3]],unit:"people",kind:"projection"}),null);
});

test("model responses preserve original case questions and provide four writing stages",()=>{const rows=M.records.filter(r=>r.examModel);assert.equal(rows.length,12);for(const r of rows){assert.ok(r.comparison?.question);for(const k of ["claim","analysis","evaluation","judgement"])assert.ok(r.examModel[k].length>40);}});

test("numbered ESS case applications point to genuine entries and preserve syllabus scope",()=>{const v=require("../lessons/video-library.json"),points=new Map(v.entries.map(x=>[x.id,x]));let n=0;for(const r of M.records)for(const x of r.essPoints){const e=points.get(x.id);assert.ok(e&&e.subject==="ess");for(const k of ["code","label","topic","strand","level"])assert.equal(x[k],e[k]);assert.ok(r.essStrands.some(s=>s.id===x.strand));assert.ok(x.application.length>30);n++}assert.equal(n,156);assert.equal(new Set(M.records.flatMap(r=>r.essPoints.map(x=>x.id))).size,126);});
