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