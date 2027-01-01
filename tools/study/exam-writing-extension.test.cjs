const assert=require('node:assert/strict'), X=require('./exam-writing-extension.js'), B=require('./exam-writing-catalogue.json'), E=require('./exam-writing-extension.json');
const merged=X.merge(B,E), ids=new Set(merged.records.map(r=>r.id)), caseIds=new Set(E.cases.map(c=>c.id)), byId=new Map(merged.records.map(r=>[r.id,r]));
assert.equal(B.records.length,812);assert.equal(ids.size,1173);assert.equal(merged.records.length,ids.size);assert.equal(merged.packs.length,125);
for(const c of E.cases){assert.match(c.source,/^https:\/\//);assert.ok(c.publisher&&c.date&&c.limitation);for(const v of c.visuals){assert.ok(v.rows.length&&v.rows.every(r=>(typeof r[0]==='string'||typeof r[0]==='number')&&Number.isFinite(r[1])));assert.match(X.visual(v),/<table>/)}}
for(const r of E.records){assert.ok(r.prompt&&r.model&&r.annotations.length);assert.equal(r.annotations.map(a=>a.text).join('\n\n'),r.model);for(const id of r.caseIds||[])assert.ok(caseIds.has(id));if(r.category==='model'){assert.equal(r.versions.length,4);assert.ok(r.completeModel);assert.ok(r.annotations.length>=4);assert.match(X.comparison(r),/Highly developed/);assert.match(X.modelContent(r,'annotated'),/Evidence/)}if(r.paper==='geo-3')assert.equal(r.level,'HL');if(r.paper==='ess-1')assert.notEqual(r.category,'model');}
for(const p of E.packs){assert.equal(p.ids.length,3);for(const id of p.ids){const r=byId.get(id);assert.ok(r);assert.equal(r.paper,p.paper);assert.equal(r.subject,p.subject)}}
assert.equal(E.coverage.length,76);assert.ok(E.coverage.every(s=>s.explicitResourceIds.length));assert.equal(Object.keys(E.updates).length,672);
assert.equal(E.records.filter(r=>r.category==='model').length,63);assert.equal(E.records.filter(r=>r.category==='data').length,162);
assert.match(X.visual({kind:'bar',title:'<script>',units:'%',rows:[['<script>',20]]}),/&lt;script&gt;/);
console.log('V5.12.0: 1,173 unique records, 125 packs, 34 source contexts; annotations, charts, pack routes and coverage validated.');
