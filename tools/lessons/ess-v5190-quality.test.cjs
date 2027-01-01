"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("./lesson-core.js");
const root=path.resolve(__dirname,"../..");
const cat=require("./catalogue.json").filter(e=>e.subject==="ess");
test("published ESS records have valid exam practice for both papers, safe approved resources and matched catalogue metadata",()=>{
  assert.ok(cat.length>=60);
  for(const entry of cat){
    const folder=path.join(root,"ess","published",entry.id),x=JSON.parse(fs.readFileSync(path.join(folder,"lesson.json"),"utf8"));
    assert.deepEqual(C.validate(x),[],entry.id);
    assert.equal(x.syllabus,entry.syllabus);
    assert.ok(x.questions.some(q=>q.paper==="Paper 1")&&x.questions.some(q=>q.paper==="Paper 2"),entry.id);
    assert.ok(x.resources.some(r=>r.type==="video"),entry.id);
    const html=fs.readFileSync(path.join(folder,"index.html"),"utf8");
    assert.ok(!/"teacher"\s*:\s*"https?:/i.test(html),entry.id);
    const pdf=x.resources.find(r=>r.id==="quality-paper1-pdf");
    if(pdf){const file=path.join(folder,"assets",pdf.url.split("/").pop());assert.ok(fs.readFileSync(file).subarray(0,4).equals(Buffer.from("%PDF")));assert.ok(x.resources.some(r=>r.id==="quality-paper1-doc"));}
  }
});
test("legacy upgrade no longer injects teacher document links or auto-plays duplicate video previews",()=>{const js=fs.readFileSync(path.join(__dirname,"ess-upgrade.js"),"utf8");assert.ok(!js.includes("m.teacher"));assert.ok(js.includes("primaryVideo"));assert.ok(!C.markschemes.ess);});

test("legacy lesson layouts do not access removed markscheme anchors or expose teacher links",()=>{for(const entry of cat){const p=path.join(root,"ess","published",entry.id,"lesson-layout.js");if(!fs.existsSync(p))continue;const js=fs.readFileSync(p,"utf8");assert.ok(!js.includes('querySelector("#markscheme")'),entry.id);assert.ok(!js.includes("Teacher-only guide and formal markscheme"),entry.id);assert.doesNotThrow(()=>new Function(js),entry.id);}const record=require("../../ess/published/iucn-risk-priorities/lesson.json");assert.ok(record.resources.some(r=>r.id==="video"&&r.type==="video"));});
