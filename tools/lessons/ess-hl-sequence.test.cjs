"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),s=require("./ess-hl-sequence.json"),depth=require("./ess-hl-depth.json");
const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0);
test("official hour allocation and exact total period budget",()=>{
assert.deepEqual(s.groups.map(g=>[g.slHours,g.hlHours]),[[16,16],[22,35],[13,26],[12,25],[8,15],[10,23],[10,18],[9,15],[0,5],[0,7],[0,5]]);
assert.equal(sum(s.groups,g=>g.slHours)+50,150);assert.equal(sum(s.groups,g=>g.hlHours)+50,240);
assert.equal(sum(Object.values(s.experimentalHours),x=>x),50);
assert.equal(s.periodMinutes,50);assert.equal(s.lessons.length,108);assert.equal(sum(s.lessons,l=>l.minutes),5400);
assert.deepEqual(s.groups.map(g=>g.periods),[0,16,16,15,8,15,10,8,6,8,6]);
for(const g of s.groups)assert.equal(s.lessons.filter(l=>l.group===g.id).length,g.periods);
const lens=s.lessons.filter(l=>l.group.startsWith("HL."));assert.equal(lens.length,20);
assert.equal(sum(s.lessons,l=>l.lensMinutes),20);
assert.equal(sum(lens,l=>l.minutes)+20,17*60);
assert.equal(sum(s.lessons.filter(l=>!l.group.startsWith("HL.")),l=>l.minutes-l.lensMinutes),73*60);
assert.equal(s.foundation.minutes,0);
});
test("every existing focus has a planned period or shared Foundation mapping",()=>{
const focus=new Map(depth.records.flatMap(r=>r.focus.map(f=>[f.id,{...f,unit:r.code}]))),used=new Set([s.foundation.focusId]);
for(const [i,l] of s.lessons.entries()){assert.equal(l.period,i+1);assert.equal(l.id,"hl-period-"+String(i+1).padStart(3,"0"));assert.equal(l.minutes,50);assert.ok(l.focusIds.length);assert.ok(l.task.length>70);assert.ok(l.sourceKeys.length);const refs=new Set();for(const id of l.focusIds){const f=focus.get(id);assert.ok(f,id);assert.equal(f.unit,l.unit);f.references.forEach(r=>refs.add(r));used.add(id)}assert.deepEqual([...new Set(l.references)].sort(),[...refs].sort());assert.ok(!("stimulus" in l));}
assert.equal(used.size,124);assert.deepEqual([...used].sort(),[...focus.keys()].sort());assert.ok(s.lessons.some(l=>l.references.includes("2.4.6")));assert.ok(s.lessons.some(l=>l.references.includes("6.4.6")));assert.ok(s.lessons.slice(0,3).every(l=>l.group.startsWith("HL.")));assert.ok(s.lessons.slice(50).some(l=>l.group.startsWith("HL.")));
});
test("real-evidence source library and source policy are present",()=>{
assert.ok(Object.keys(s.sources).length>=40);for(const v of Object.values(s.sources)){assert.equal(new URL(v.url).protocol,"https:");assert.ok(v.label);assert.match(v.reviewed,/^\d{4}-\d{2}-\d{2}$/)}for(const l of [...s.lessons,s.foundation])for(const k of l.sourceKeys)assert.ok(s.sources[k],k);assert.ok(s.sources.deepbay&&s.sources.kenya);assert.ok(s.sourcePolicy.includes("observ"));assert.ok(s.auditNotes.length>=5);assert.ok(!JSON.stringify(depth.records.flatMap(r=>r.focus)).includes("400/7000"));
});
