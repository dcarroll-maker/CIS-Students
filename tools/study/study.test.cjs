"use strict";const test=require("node:test"),assert=require("node:assert/strict"),C=require("./study-core.js"),D=require("./data-core.js"),content=require("./content.json"),catalogue=require("./data-catalogue.json");const u=content.units,q=[...u.flatMap(x=>x.questions),...content.dataQuestions];
test("24 categories, unique questions and two definitions per category",()=>{assert.equal(u.length,24);assert.equal(new Set(q.map(x=>x.id)).size,q.length);assert.ok(u.every(x=>x.terms.length>=2));assert.equal(q.length,72)});
test("SL excludes HL topics and Paper 3",()=>{const a=C.filter(q,{subject:"geography",level:"SL"});assert.ok(a.length>0);assert.ok(a.every(x=>x.paper!=="Paper 3"&&x.level!=="HL"));assert.ok(C.filter(q,{subject:"ess"}).every(x=>x.paper!=="Paper 3"));assert.ok(C.filter(q,{subject:"ess",level:"SL"}).every(x=>!["e-law","e-eth","e-econ"].includes(x.topic)))});
test("paper and command filters compose",()=>{const a=C.filter(q,{subject:"ess",paper:"Paper 1",command:"Calculate",marks:"2"});assert.equal(a.length,1);assert.match(a[0].stimulus,/Illustrative/)});
test("published lesson mapping and validated questions",()=>{const l={id:"albedo",subject:"geography",syllabus:"Paper 2 • Core Unit 2: Global climate",approved:true,questions:[{level:"SL/HL",paper:"Paper 2",command:"Explain",marks:4,prompt:"Explain the effect."}]};assert.equal(C.topicFor(l,u),"g-climate");assert.equal(C.lessonQuestions(l,u).length,1);assert.equal(C.lessonQuestions({...l,approved:false},u).length,0)});
test("self-rated progress and deadline-based timer",()=>{assert.deepEqual(C.progress(u.slice(0,2),{[u[0].id]:3,[u[1].id]:1}),{total:2,reviewed:2,confident:1});assert.equal(C.countdown(10000,8500),2);assert.equal(C.countdown(10000,11000),0)});
test("World Bank URL validates codes and range",()=>{assert.match(D.requestURL(["CHN","HKG"],"SP.POP.TOTL",2000,2025),/country\/CHN;HKG\/indicator\/SP.POP.TOTL\?/);assert.throws(()=>D.requestURL(["../"],"SP.POP.TOTL",2000,2025));assert.throws(()=>D.requestURL(["CHN"],"SP.POP.TOTL",2025,2000));assert.equal(catalogue.indicators.length,15)});
test("data preserves zero and null, rejects unrelated observations, leaves gaps",()=>{const x=(year,value,country="CHN")=>({countryiso3code:country,country:{value:"China"},date:String(year),indicator:{id:"SP.POP.TOTL"},value});const r=D.parse([{pages:1,lastupdated:"2026-11-01"},[x(2000,0),x(2002,null),x(2001,4,"USA")]],["CHN"],"SP.POP.TOTL",2000,2002);assert.equal(r.rows.length,2);assert.deepEqual(D.series(r.rows,["CHN"],2000,2002)[0].points.map(p=>p.value),[0,null,null]);assert.ok(D.bounds(r.rows));assert.equal(D.bounds([{value:null}]),null)});
test("export includes source, units and join codes, escapes formulas",()=>{const s=D.csv([{country:"CHN",name:"=unsafe",year:2020,value:null}],{code:"SP.POP.TOTL",label:"Total population",unit:"People",updated:"2026-11-01",retrieved:"2026-12-09"});assert.match(s,/World Bank World Development Indicators/);assert.match(s,/"iso3"/);assert.match(s,/"'=unsafe"/);assert.match(s,/"People"/)});

test("original assessment sets have unique questions, valid topics, papers and marks",()=>{
 const packs=require("./assessment-packs.json").packs, ids=new Set(q.map(x=>x.id));assert.ok(packs.length>=23);assert.ok(packs.flatMap(p=>p.questions).length>=72);assert.equal(new Set(packs.map(p=>p.id)).size,packs.length);
 for(const p of packs){assert.ok(u.some(t=>t.id===p.topic&&t.subject===p.subject));assert.ok(p.questions.length);assert.ok(p.rows.every(r=>r.length===p.headers.length));if(p.paper==="Paper 3")assert.equal(p.level,"HL");if(p.subject==="ess")assert.notEqual(p.paper,"Paper 3");for(const x of p.questions){assert.ok(!ids.has(x.id));ids.add(x.id);assert.ok(Number.isInteger(x.marks)&&x.marks>0);assert.ok(typeof x.guidance==="string"&&x.guidance.trim().length>0);assert.ok(C.commands[x.command],x.command)}const marks=p.questions.map(q=>q.marks);if(/^practice-\d+$/.test(p.id)){if(p.subject==="ess"&&p.paper==="Paper 2")assert.deepEqual(marks,[4,7,9]);if(p.paper==="Paper 3")assert.deepEqual(marks,[12,16]);if(p.subject==="geography"&&p.paper==="Paper 1")assert.equal(marks.reduce((a,b)=>a+b,0),20)}else{assert.match(p.id,/^(geo|ess)-practice-/);assert.ok(marks.every(m=>m<=16));assert.match(p.stimulus,/synthetic data/i)}}
});

test("full-length mock totals match every subject, level and paper, including all possible option choices",()=>{
 const M=require("./mock-core.js"),data=require("./mock-papers.json");
 const combinations=(a,n)=>n===0?[[]]:a.flatMap((v,i)=>combinations(a.slice(i+1),n-1).map(r=>[v,...r]));
 for(const subject of Object.keys(M.formats))for(const level of Object.keys(M.formats[subject]))for(const paper of Object.keys(M.formats[subject][level])){
  const s=M.spec(data,subject,level,paper),c=s.choices[0];
  const selections=c?combinations(c.options,c.count):[[]];
  for(const options of selections){const ids=c?{[c.id]:options.map(o=>o.id)}:{},essays=Object.fromEntries(options.filter(o=>o.choices).map(o=>[o.id,o.choices[0].id]));const p=M.build(s,ids,essays);assert.equal(p.questions.reduce((n,q)=>n+q.marks,0),s.marks);assert.equal(p.minutes,M.formats[subject][level][paper][0]);if(c)assert.throws(()=>M.build(s,{},{}));if(options.some(o=>o.choices)){const other=Object.fromEntries(options.filter(o=>o.choices).map(o=>[o.id,o.choices[1].id]));assert.equal(M.build(s,ids,other).marks,s.marks)}}
 }
});
test("79 original strand questions cover all 24 categories and preserve subject/level filters",()=>{
 const b=require("./strand-questions.json").questions;assert.equal(b.length,79);assert.equal(new Set(b.map(q=>q.id)).size,b.length);assert.equal(new Set(b.map(q=>q.topic)).size,24);assert.ok(b.every(q=>u.some(t=>t.id===q.topic&&t.subject===q.subject)&&q.practiceGuidance.trim()));assert.ok(C.filter(b,{subject:"geography",level:"SL"}).every(q=>q.paper!=="Paper 3"));assert.ok(C.filter(b,{q:"biogeochemical"}).some(q=>q.topic==="e-2"));
});
test("annotated examples have three distinct response levels and both subjects",()=>{const m=require("./model-answers.json").examples;assert.equal(m.length,6);assert.ok(m.every(x=>x.versions.length===3&&x.versions.every(v=>v.response&&v.annotation)));assert.equal(new Set(m.map(x=>x.subject)).size,2)});

test("expanded revision content covers all 24 units with 120 total baseline terms and 48 misconception checks",()=>{
 const a=require("./revision-content.json").topics;assert.equal(a.length,24);assert.deepEqual(new Set(a.map(t=>t.id)),new Set(u.map(t=>t.id)));assert.equal(a.flatMap(t=>t.terms).length+u.flatMap(t=>t.terms).length,120);assert.equal(a.flatMap(t=>t.checks).length,48);assert.equal(new Set(a.flatMap(t=>t.checks).map(c=>c.id)).size,48);assert.ok(a.every(t=>t.summary&&t.application&&t.map.length>=3&&t.checks.some(c=>c.answer)&&t.checks.some(c=>!c.answer)));
});
test("revision scheduling, validation and due-card ordering",()=>{
 const R=require("./revision-core.js"),now=1700000000000,day=86400000;
 const first=R.schedule(null,true,now);assert.equal(first.due,now+day);assert.equal(first.interval,1);
 const second=R.schedule(first,true,now+day);assert.equal(second.interval,2);
 const missed=R.schedule(second,false,now+day);assert.equal(missed.due,now+day);assert.equal(missed.interval,0);
 assert.deepEqual(R.order([{id:"a"},{id:"b"}],{a:first},now,true).map(c=>c.id),["b"]);
 assert.deepEqual(R.clean({skills:{good:3,bad:4},checks:{a:{correct:true,attempts:1}},cards:{invalid:{due:"x",interval:2}}}).skills,{good:3});
 const p=R.priority({id:"g-pop"},{cards:[{topic:"g-pop",id:"x"}],checks:[{topic:"g-pop",id:"m"}],skills:[{topic:"g-pop",id:"s"}]},R.clean({checks:{m:{correct:false,attempts:1}}}),{"g-pop":.4},now);assert.equal(p.weight,8);
});
test("approved lesson revision retains exact notes and parses explicit teacher vocabulary only",()=>{
 const R=require("./revision-core.js"),entry={id:"example",subject:"ess"};
 const l={schema:1,id:"example",subject:"ess",approved:true,title:"Test",level:"SL/HL",syllabus:"Topic 2.2",sections:{notes:"First paragraph.\n\nSecond paragraph.",background:"Learning objective: Explain energy.\n\nKey terms: energy – capacity to do work; biomass – living material.\n\nConcepts: systems."},questions:[{prompt:"Explain energy transfer.",marks:4,paper:"Paper 2",level:"SL/HL"}]};
 const x=R.lesson(l,entry);assert.equal(x.notes,l.sections.notes);assert.equal(x.terms.length,2);assert.equal(x.terms[1].definition,"living material");assert.equal(x.questions.length,1);assert.throws(()=>R.lesson({...l,approved:false},entry));assert.throws(()=>R.lesson({...l,subject:"geography"},entry));
});

test("detailed revision records align with each knowledge point",()=>{
 const source=require("./strand-questions.json").questions,details=require("./strand-revision.json").items;
 assert.equal(details.length,79);assert.deepEqual(new Set(details.map(d=>d.id)),new Set(source.map(d=>d.id)));
 for(const d of details){const q=source.find(q=>q.id===d.id);assert.equal(d.topic,q.topic);assert.equal(d.level,q.level);assert.ok(d.term&&d.definition&&d.misconception&&d.caseTask&&d.chain.length>=2)}
});
test("publication completion detects changes to approved notes",()=>{
 const P=require("../lessons/publication-core.js"),entry={subject:"geography",id:"sample",title:"Lesson",level:"SL/HL",syllabus:"Unit 2"},manifest={...entry,schema:1,approved:true,sections:{notes:"Original"},questions:[],resources:[]};
 assert.equal(P.cleanCatalogue([entry,entry]).length,1);
 assert.throws(()=>P.check(entry,{...manifest,approved:false}));
 assert.throws(()=>P.check(entry,{...manifest,title:"Mismatch"}));
 const records={"geography/sample":{signature:P.signature(manifest),done:true,updated:"2026-12-10T00:00:00Z"}};
 assert.equal(P.status(entry,manifest,records),"Completed");assert.equal(P.status(entry,{...manifest,sections:{notes:"Revised"}},records),"Lesson updated — revisit");
 assert.equal(P.status(entry,manifest,{}),"Not completed");
});

test("144 additional academy questions are valid, distinct, syllabus linked and marked",()=>{
 const A=require("./academy-core.js"),b=require("./academy-questions.json").questions;assert.equal(b.length,144);assert.equal(new Set(b.map(x=>x.id)).size,144);assert.ok(b.every(q=>A.valid(q)&&u.some(t=>t.id===q.topic&&t.subject===q.subject)&&q.difficulty));
 for(const subject of ["geography","ess"])for(const level of ["SL","HL"]){const p=A.assemble(b,{subject,level,topics:[]},20);assert.equal(p.reduce((n,q)=>n+q.marks,0),20);assert.equal(new Set(p.map(q=>q.id)).size,p.length);assert.ok(p.every(q=>q.subject===subject&&(q.level===level||q.level==="SL/HL")))}
 assert.throws(()=>A.assemble(b,{subject:"ess",level:"SL",paper:"Paper 3"},20));
});
test("skill diagnostic records are bounded, separate missing evidence and replace question results",()=>{
 const A=require("./academy-core.js"),q=require("./academy-questions.json").questions[0],data={},storage={getItem:k=>data[k],setItem:(k,v)=>data[k]=v};
 A.record(storage,"question:"+q.id,q,1);A.record(storage,"question:"+q.id,q,2);assert.equal(Object.keys(A.read(storage)).length,1);assert.equal(A.profile(A.read(storage),q.subject,"SL")[0].rate,1);assert.ok(A.profile(A.read(storage),q.subject,"SL").some(x=>x.rate===null));assert.throws(()=>A.record(storage,"question:"+q.id,q,q.marks+1));
});
test("mock recovery retains deadline, validates paper fingerprint and ends expired exams",()=>{
 const M=require("./mock-core.js"),d=require("./mock-papers.json"),s=M.spec(d,"ess","SL","Paper 1"),p=M.build(s,{},{}),start=1700000000000;
 const x={schema:1,attemptId:"mock-fixture",subject:"ess",level:"SL",paper:"Paper 1",chosen:{},essays:{},mode:"exam",started:start,deadline:start+3600000,fingerprint:M.fingerprint(p),answers:{[p.questions[0].id]:"Saved answer"},scores:{},flags:{},finished:false};
 assert.equal(M.restore(d,x,start+1000).answers[p.questions[0].id],"Saved answer");assert.equal(M.restore(d,x,start+3600001).finished,true);assert.throws(()=>M.restore(d,{...x,deadline:start+7200000},start+1000));assert.throws(()=>M.restore(d,{...x,fingerprint:"different"},start+1000));assert.equal(M.restore(d,{...x,mode:"practice"},start+7200000).finished,false);
});

test("alternate full mock collection matches every paper and possible option selection",()=>{
 const M=require("./mock-core.js"),data=require("./mock-papers-b.json");
 const combos=(a,n)=>n===0?[[]]:a.flatMap((v,i)=>combos(a.slice(i+1),n-1).map(r=>[v,...r]));
 for(const subject of Object.keys(M.formats))for(const level of Object.keys(M.formats[subject]))for(const paper of Object.keys(M.formats[subject][level])){
  const s=M.spec(data,subject,level,paper),c=s.choices[0];
  for(const options of c?combos(c.options,c.count):[[]])for(let variant=0;variant<2;variant++){
   const chosen=c?{[c.id]:options.map(o=>o.id)}:{},essays=Object.fromEntries(options.filter(o=>o.choices).map(o=>[o.id,o.choices[variant].id]));assert.equal(M.build(s,chosen,essays).marks,s.marks)
  }
 }
});

test("Hong Kong urban IA lab rejects duplicate site IDs and handles missing data, ties and sound-energy averaging",()=>{
 const C=require("../ia/hk-urban-core.js"),h=C.columns.join(","),csv=h+"\nS1,1,10,60,0.5,15\nS2,2,20,65,1,20\nS3,3,20,70,1.5,25\nS4,4,,75,2,30";
 const rows=C.parseCSV(csv),r=C.analyse(rows,"traffic_per_min","pm25_ug_m3");assert.equal(r.n,3);assert.equal(r.excluded,1);assert.ok(Math.abs(r.spearman-Math.sqrt(3)/2)<1e-10);assert.deepEqual(C.ranks([3,1,1]),[3,1.5,1.5]);
 assert.throws(()=>C.parseCSV(csv+"\nS1,1,10,60,0.5,15"));assert.throws(()=>C.parseCSV(h+"\nS1,1,10,60,0.5,101"));
 assert.ok(Math.abs(C.energyMean([60,70],[300,300])-67.40362689494243)<1e-8);
 const sources=require("../ia/hk-urban-sources.json").sources,templates=require("../ia/hk-urban-templates.json").templates;
 assert.equal(sources.length,18);assert.ok(sources.every(s=>s.url.startsWith("https://")&&s.download&&s.limit));assert.equal(templates.length,9);assert.deepEqual(templates.find(t=>t.filename==="site-summary.csv").headers,C.columns);
});
