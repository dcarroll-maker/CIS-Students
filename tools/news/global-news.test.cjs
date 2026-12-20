const assert=require("node:assert/strict"),test=require("node:test");
const C=require("./global-news-core.js"),R=require("./research.js");
const curated=require("./curated-news.json").articles,feed=require("./news-data.json").articles,checked=require("./news-locations.json").locations,registry=require("./global-news-places.json"),topics=require("./topics.json");
test("all curated local stories are mapped, global stories are retained unlocated",()=>{
 const r=C.locate(curated,checked,registry);
 assert.equal(r.mappedStories+r.unmapped.length,curated.length);
 assert(r.mappedStories>=38);assert(r.unmapped.every(a=>a.place.toLowerCase().includes("global")));
 assert(r.points.every(C.validPoint));assert(r.points.some(p=>p.precision==="checked"));
 assert(r.points.some(p=>p.precision==="approximate"));
});
test("checked coordinates override an approximate registry, multiple locations preserve one story",()=>{
 const r=C.locate(curated,checked,registry);
 for(const p of checked){const m=r.points.find(x=>x.article.url===p.url);assert(m);assert.equal(m.lat,p.lat);assert.equal(m.precision,"checked")}
 const multi=r.points.filter(p=>p.article.place==="India, United Kingdom");assert.equal(multi.length,2);
 assert.equal(C.uniqueArticles(multi).length,1);
});
test("unknown locations are not guessed, feed URLs can be mapped explicitly",()=>{
 const rows=R.collection(curated,feed,"all").filter(a=>R.safe(a,topics));
 const result=C.locate(rows,checked,registry);
 assert.equal(result.mappedStories+result.unmapped.length,rows.length);
 assert(result.mappedStories>38);
 const unknown={url:"https://example.com/unknown",place:"Unverified",topics:["e-1"]};
 assert.equal(C.locate([unknown],checked,registry).unmapped.length,1);
 assert.equal(C.locate([unknown],checked,{places:{"unverified":[{lat:100,lon:0,place:"Invalid",scale:"Test"}]}}).points.length,0);
 console.log("Snapshot",rows.length,"stories;",result.mappedStories,"mapped;",result.points.length,"points;",result.unmapped.length,"unlocated");
});
test("pins cluster by distance and remain linked to unique original articles",()=>{
 const r=C.locate(curated,checked,registry);
 const groups=C.cluster(r.points,p=>({x:p.lon,y:p.lat}),10);
 assert.equal(groups.reduce((n,g)=>n+g.points.length,0),r.points.length);
 assert(groups.some(g=>g.points.length>1));
 assert.equal(C.cluster([],()=>({x:0,y:0})).length,0);
});
test("theme responds to selected syllabus topic",()=>{
 assert.equal(C.theme({topics:["e-3","g-res"]},"ess",""),"Ecosystems");
 assert.equal(C.theme({topics:["e-3","g-res"]},"geography",""),"Resources");
 assert.equal(C.theme({topics:["e-3","g-res"]},"ess","g-res"),"Resources");
});
test("future headline tagging is conservative and labelled, not a verified incident location",()=>{
 const a={title:"Hong Kong researchers compare pollution with Japan",url:"https://example.com/new",topics:["e-6"]};
 const r=C.locate([a],[],registry);
 assert.equal(r.points.length,2);
 assert(r.points.every(p=>p.precision==="headline"));
 assert.deepEqual(C.mentioned("A Georgian story without a mapped place",registry),[]);
 assert.deepEqual(C.mentioned("A French press coffee story", {mentions:[]}),[]);
 assert.equal(C.locate([{...a,curated:true,place:"Global"}],[],registry).points.length,0);
});

test("overlapping names do not add a misleading smaller location",()=>{const r=C.mentioned("South Sudan and Papua New Guinea",registry);assert(r.some(p=>p.place==="South Sudan"));assert(!r.some(p=>p.place==="Sudan"));assert(r.some(p=>p.place==="Papua New Guinea"));assert(!C.mentioned("Help us understand climate",registry).some(p=>p.place==="United States"));assert(C.mentioned("US climate policy",registry).some(p=>p.place==="United States"));});
