const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const L=require('./lesson-core.js'),P=require('./publication-core.js');
const root=path.join(__dirname,'../..'),cat=require('./catalogue.json');
const ids=['freshwater-supply-strategies','water-scarcity-comparison','domestic-water-conservation','water-efficient-food-production','national-water-management-singapore'];
for(let i=0;i<ids.length;i++){
 const id=ids[i],e=cat.find(x=>x.id===id);assert(e);assert.equal(e.level,'SL');assert(e.syllabus.includes('4.2.'+(i+4)));
 const dir=path.join(root,'ess/published',id),m=JSON.parse(fs.readFileSync(path.join(dir,'lesson.json')));
 assert.deepEqual(L.validate(m),[]);P.check(e,m);
 assert.equal(m.resources.filter(x=>x.type==='pdf').length,i===4?8:7);
 assert.equal(m.resources.filter(x=>x.type==="document").length,i===4?8:7);
 assert.equal(m.resources.filter(x=>x.type==='video').length,2);
 assert.deepEqual(m.questions.map(q=>q.paper),['Paper 1','Paper 2']);
 assert(!m.resources.some(x=>/teacher|markscheme|answer.key/i.test(x.title)));
 assert(Object.values(m.sections).some(x=>x.includes(':::answer')));
 assert(m.sections.apply.includes('Weak response to improve:'));
 for(const r of m.resources.filter(x=>['pdf','graph','diagram'].includes(x.type)))assert(fs.existsSync(path.join(dir,new URL(r.url).pathname.split('/'+id+'/')[1])));
}
assert.equal(new Set(cat.map(x=>x.id)).size,cat.length);
console.log('Five SL water security lessons: catalogue, SL alignment, resources, writing, assessment and privacy checks passed.');
