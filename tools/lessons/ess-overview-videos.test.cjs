"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const d=require("./ess-overview-videos.json"),html=fs.readFileSync(path.join(__dirname,"ess-overview-videos.html"),"utf8");
test("Mr Kremer current-syllabus videos cover every topic and subtopic and HL lenses",()=>{
assert.equal(d.channel,"https://www.youtube.com/@MrKremerScience");
assert.equal(d.playlist,"https://www.youtube.com/playlist?list=PLyuOk5nfmFpeXr3RdZeT6HTixf-3WMtK8");
assert.equal(new Set(d.videos.map(v=>v.id)).size,75);assert.equal(d.videos.length,86);
for(const [topic,n] of [3,5,3,4,2,4,3,3].entries()){assert.ok(d.videos.some(v=>v.code===String(topic+1)));for(let i=1;i<=n;i++)assert.ok(d.videos.some(v=>v.code===`${topic+1}.${i}`))}
for(const lens of ["HL.a","HL.b","HL.c"])assert.ok(d.videos.some(v=>v.code===lens&&v.level==="HL"&&v.start));
assert.equal(new Set(d.videos.map(v=>v.id+":"+(v.start||0))).size,d.videos.length);
for(const v of d.videos){assert.match(v.id,/^[a-zA-Z0-9_-]{11}$/);assert.ok(["SL","HL","SL/HL"].includes(v.level));assert.ok(html.includes("https://i.ytimg.com/vi/"+v.id+"/mqdefault.jpg"));assert.ok(html.includes("https://www.youtube.com/watch?v="+v.id+(v.start?"&amp;t="+v.start+"s":"")))}
assert.equal((html.match(/class="overview-video"/g)||[]).length,d.videos.length);
assert.ok(!d.videos.some(v=>["BkHNskEAuwk","7kKd8MpEkVk","yuNDc6cVU-A","vG1H9Sg4lBM"].includes(v.id)));
});
test("ESS-only nav integration and original video library remain separate",()=>{const course=fs.readFileSync(path.join(__dirname,"course-actions.js"),"utf8"),tabs=fs.readFileSync(path.join(__dirname,"student-sections.js"),"utf8");assert.match(course,/course==="ess"\?\[\["Syllabus Overview Videos"/);assert.match(tabs,/c.subject==="ess"&&!existing/);assert.ok(html.includes('href="videos.html?subject=ess"'));assert.ok(html.includes('id="level"'));});
