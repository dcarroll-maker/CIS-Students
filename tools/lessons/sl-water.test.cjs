const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const L=require('./lesson-core.js'),P=require('./publication-core.js');
const root=path.join(__dirname,'../..');
const cat=require('./catalogue.json');
const ids=['water-stores-drivers','water-flows-pathways','human-water-cycle-impacts','water-budget-sustainable-yield','water-security-equity-demand'];
for(const id of ids){
 const e=cat.find(x=>x.id===id);assert(e);assert.equal(e.level,'SL');
 const dir=path.join(root,'ess/published',id), m=JSON.parse(fs.readFileSync(path.join(dir,'lesson.json')));
 assert.deepEqual(L.validate(m),[]);P.check(e,m);
 assert.equal(m.resources.filter(x=>x.type==='pdf').length,4);
 assert.equal(m.resources.filter(x=>x.type==='document').length,4);
 assert.equal(m.resources.filter(x=>x.type==='video').length,2);
 assert.deepEqual(m.questions.map(q=>q.paper),['Paper 1','Paper 2']);
 assert(!JSON.stringify(m).includes('Teacher Answers'));
 assert(Object.values(m.sections).some(x=>x.includes(':::answer')));
 for(const r of m.resources.filter(x=>['pdf','graph','diagram'].includes(x.type))){
  assert(fs.existsSync(path.join(dir,new URL(r.url).pathname.split('/'+id+'/')[1])));
 }
}
assert.equal(new Set(cat.map(x=>x.id)).size,cat.length);
console.log('Five SL water lessons: catalogue, schema, resources and exam checks passed.');
