"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict"),P=require("./publication-core.js"),L=require("./lesson-core.js");
const root=path.resolve(__dirname,"../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const cat=JSON.parse(read("tools/lessons/catalogue.json")),context={window:{}};vm.runInNewContext(read("tools/lessons/catalogue-data.js"),context,{timeout:1000});
assert.equal(JSON.stringify(context.window.CISPublishedCatalogue),JSON.stringify(cat),"Catalogue JSON and JS differ");
assert.equal(P.cleanCatalogue(cat).length,cat.length,"Invalid or duplicate catalogue entry");
const required=["tools/lessons/notes.js","tools/lessons/publication-core.js","tools/lessons/published-data.js","tools/lessons/view.js","tools/study/index.html","tools/study/exam.html","tools/study/assessment.html","tools/study/my-learning.html","tools/study/strand-revision.json","tools/study/mock.html","tools/study/progress.html"];
for(const p of required)assert.ok(fs.statSync(path.join(root,p)).isFile(),"Missing dependency: "+p);
let external=0,local=0;
for(const e of cat){const prefix=e.subject+"/published/"+e.id+"/",m=JSON.parse(read(prefix+"lesson.json"));P.check(e,m);assert.deepEqual(L.validate(m),[],prefix+" invalid");assert.ok(fs.existsSync(path.join(root,prefix,"index.html")),prefix+" missing lesson page");for(const r of m.resources){const u=new URL(r.url);if(u.origin==="https://dcarroll-maker.github.io"&&u.pathname.startsWith("/CIS-Students/")){const dest=path.resolve(root,decodeURIComponent(u.pathname.slice("/CIS-Students/".length)));assert.ok(dest.startsWith(root+path.sep)&&fs.existsSync(dest),"Missing published local resource: "+r.title);local++}else external++}}
console.log("Verified "+cat.length+" approved catalogue entries, "+required.length+" shared dependencies and "+local+" internal asset paths. "+external+" external resources require provider/student-account verification.");
const manifest=JSON.parse(read("tools/lessons/classroom-catalogue.json")), models=require("./investigation-core.js");
const strands=[...JSON.parse(read("tools/lessons/curriculum-geo.json")).strands,...JSON.parse(read("tools/lessons/curriculum-ess.json")).strands];
assert.equal(manifest.strands.length,strands.length);
assert.equal(new Set(manifest.strands.map(s=>s.id)).size,strands.length);
assert.ok(manifest.strands.every(s=>strands.some(x=>x.id===s.id&&x.topic===s.topic&&x.level===s.level)));
assert.deepEqual(manifest.models,models.models.map(({id,topic,title})=>({id,topic,title})));
let modelScenarios=0;for(const m of models.models)for(const mode of ["min","max","value"]){const values=Object.fromEntries(m.variables.map(v=>[v.name,v[mode]]));const d=models.calculate(m.id,values);assert.ok(d.rows.every(r=>r.every(Number.isFinite)));modelScenarios++}
const sample="https://dcarroll-maker.github.io/CIS-Students/tools/lessons/curriculum.html?subject=geography&topic=g-climate&level=SL&model=climate-energy&v-flux=340#investigations";
const e=new URL(L.embedUrl(sample,"interactive"));assert.equal(e.searchParams.get("view"),"model");assert.equal(e.searchParams.get("v-flux"),"340");assert.equal(L.embedUrl(sample.replace("dcarroll-maker.github.io","other.github.io"),"interactive"),"");assert.equal(L.embedUrl(sample.replace("#investigations","&token=secret#investigations"),"interactive"),"");assert.equal(L.embedUrl(sample,"reading"),"");
const page=read("tools/lessons/curriculum.html");for(const id of ["classroomCatalogue","prescribedAudit","shareModelScenario","scenarioStatus"])assert.ok(page.includes('id="'+id+'"'));
console.log("Verified "+manifest.strands.length+" classroom strands, "+manifest.models.length+" model links and "+modelScenarios+" parameter scenarios.");

const shared=JSON.parse(read("tools/lessons/shared-resources.json"));assert.equal(shared.schema,1);assert.equal(new Set(shared.records.map(r=>r.id)).size,shared.records.length);for(const r of shared.records){const u=new URL(r.href,"https://dcarroll-maker.github.io/CIS-Students/");assert.equal(u.origin,"https://dcarroll-maker.github.io");assert.ok(u.pathname.startsWith("/CIS-Students/"));let f=path.resolve(root,u.pathname.slice("/CIS-Students/".length));assert.ok(f.startsWith(root+path.sep));if(fs.statSync(f).isDirectory())f=path.join(f,"index.html");assert.ok(fs.statSync(f).isFile(),r.id);assert.ok(r.source&&r.status&&r.purpose);if(r.type==="Interactive model"){const m=models.models.find(m=>m.id===u.searchParams.get("model"));assert.ok(m&&m.topic===r.topic,r.id);assert.equal(r.status,"Modelled, not observed")}}assert.equal(shared.records.filter(r=>r.type==="Interactive model").length,models.models.length);console.log("Verified "+shared.records.length+" shared academic resources and their local destinations.");
