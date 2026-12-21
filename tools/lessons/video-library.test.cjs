"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const d=require("./video-library.json"),geo=require("./geo-syllabus-map.json"),content=require("../study/content.json"),curricula=[...require("./curriculum-geo.json").strands,...require("./curriculum-ess.json").strands];
const counts={"1.1":10,"1.2":18,"1.3":21,"2.1":30,"2.2":29,"2.3":25,"2.4":13,"2.5":13,"3.1":19,"3.2":13,"3.3":14,"4.1":14,"4.2":19,"4.3":16,"4.4":17,"5.1":21,"5.2":20,"6.1":9,"6.2":15,"6.3":14,"6.4":13,"7.1":21,"7.2":10,"7.3":9,"8.1":12,"8.2":13,"8.3":11,"HL.a":12,"HL.b":17,"HL.c":13};
test("covers every mapped Geography statement and all numbered 2026 ESS understandings",()=>{
 const g=d.entries.filter(x=>x.subject==="geography"),e=d.entries.filter(x=>x.subject==="ess");
 assert.equal(g.length,174);assert.equal(e.length,481);assert.equal(new Set(d.entries.map(x=>x.id)).size,655);
 for(const r of geo.records){const p=g.find(x=>x.id===r.id);assert.ok(p,r.id);for(const field of ["topic","strand","label","level"])assert.equal(p[field],r[field],r.id+" "+field)}
 for(const [prefix,n] of Object.entries(counts))for(let i=1;i<=n;i++)assert.equal(e.filter(x=>x.code===prefix+"."+i).length,1,prefix+"."+i);
 assert.equal(e.filter(x=>x.level==="HL").length,200);assert.equal(e.filter(x=>x.level==="SL/HL").length,281)
});
test("every point has two distinct, indexed direct video links and valid curriculum context",()=>{
 const topics=new Map(content.units.map(t=>[t.id,t])),strands=new Map(curricula.map(t=>[t.id,t]));
 const refs=new Set();for(const p of d.entries){assert.equal(topics.get(p.topic)?.subject,p.subject,p.id);assert.equal(strands.get(p.strand)?.topic,p.topic,p.id);assert.ok(p.label&&p.context);assert.notEqual(p.short,p.long,p.id);
 for(const id of [p.short,p.long,...(p.additional||[])]){refs.add(id);const v=d.videos[id];assert.ok(v&&v.title&&v.verification,p.id+" "+id);assert.match(id,/^[a-zA-Z0-9_-]{11}$/);assert.equal(v.id,id);assert.equal(v.watchUrl,"https://www.youtube.com/watch?v="+id);assert.equal(v.thumbnailUrl,"https://i.ytimg.com/vi/"+id+"/mqdefault.jpg");if(v.durationSeconds!==undefined&&v.durationSeconds!==null)assert.ok(Number.isInteger(v.durationSeconds)&&v.durationSeconds>0)}}
 assert.equal(refs.size,936);assert.equal(Object.keys(d.videos).length,refs.size);assert.equal(Object.values(d.videos).filter(v=>v.durationSeconds).length,45);assert.ok(Object.values(d.videos).every(v=>["Institutional","Established broadcaster","Educational publisher / specialist teacher","Independent / publisher unconfirmed"].includes(v.sourceType)))
});
test("core navigation and major study surfaces link the video library",()=>{const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8");for(const f of ["course-actions.js","student-sections.js","learning.js","../study/glossary.js","../news/case-library.js","curriculum.html","../study/exam.html"])assert.ok(read(f).includes("videos.html"),f);assert.ok(read("videos.html").includes('data-section="videos"'))});

test("targeted relevance corrections cover the identified ambiguous succession and classification searches",()=>{const get=code=>d.videos[d.entries.find(e=>e.code===code).short].title;assert.match(get("2.5.10"),/succession/i);assert.match(get("2.5.13"),/succession/i);assert.match(get("2.5.12"),/succession/i);assert.match(get("2.1.4"),/dichotomous/i);assert.match(get("2.1.9"),/ecological relationships/i);assert.match(get("4.3.11"),/upwelling/i)});

test("source review totals match library; supplementary links are distinct",()=>{
 for(const [subject,expected] of Object.entries(d.sourceReview)){
 const points=d.entries.filter(e=>e.subject===subject),trusted=id=>["Institutional","Established broadcaster"].includes(d.videos[id].sourceType);
 assert.equal(points.length,expected.points);
 assert.equal(points.filter(e=>[e.short,e.long,...(e.additional||[])].some(trusted)).length,expected.any_institutional_media);
 assert.equal(points.flatMap(e=>[e.short,e.long]).filter(trusted).length,expected.primary_institutional_media);
 for(const e of points){const all=[e.short,e.long,...(e.additional||[])];assert.equal(all.length,new Set(all).size,e.id)}
 }
});

test("fourth-review updates retain both slots, valid viewing focus and all syllabus entries",()=>{const improved=d.entries.filter(e=>e.reviewRound);assert.equal(improved.length,187);for(const e of improved){assert.ok(e.reviewViewing);for(const [id,note] of Object.entries(e.reviewViewing)){assert.ok([e.short,e.long,...(e.additional||[])].includes(id),e.id);assert.ok(note.length>15,e.id)}}assert.equal(d.version,"1.7.0")});

test("fifth review improves the remaining ecology and geography focus points",()=>{for(const code of ["2.1.28","2.4.8","2.4.9","3.1.14","g-b-1-s2","g-c-1-s2"]){const p=d.entries.find(e=>e.code===code);assert.match(p.reviewRound,/fifth/);assert.ok([p.short,p.long,...p.additional].some(id=>d.videos[id].sourceType==="Institutional"));}});

test("sixth review retains displaced videos and gives each formerly all-independent pair a primary institutional or broadcaster choice",()=>{const entries=d.entries.filter(e=>e.qualityAudit2026);assert.equal(entries.length,7);for(const e of entries){assert.ok(e.additional.includes(e.qualityAudit2026.previous));assert.ok([e.short,e.long].includes(e.qualityAudit2026.video));assert.ok(["Institutional","Established broadcaster"].includes(d.videos[e.qualityAudit2026.video].sourceType));}});

test("seventh review retains earlier links and improves publisher credibility without inventing runtimes",()=>{const entries=d.entries.filter(e=>e.qualityAudit560);assert.equal(entries.length,12);for(const e of entries){assert.ok(e.additional.includes(e.qualityAudit560.previous));assert.ok([e.short,e.long].includes(e.qualityAudit560.video));assert.ok(["Institutional","Established broadcaster"].includes(d.videos[e.qualityAudit560.video].sourceType));}assert.equal(d.entries.filter(e=>[e.short,e.long].some(id=>d.videos[id].sourceType==="Independent / publisher unconfirmed")).length,141);const p=d.entries.find(e=>e.id==="g-f-2-s4");assert.ok(p.externalViewing[0].url.startsWith("https://www.pbs.org/"));assert.equal(p.externalViewing[0].durationSeconds,3234);});
