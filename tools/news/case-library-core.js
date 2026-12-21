"use strict";
(function(root){
  const geoExtension={
    "global-climate-ar6":["g-climate-1","g-climate-2","g-risk-1"],
    "yellowstone-wolves":["g-e-2","g-e-4"],
    "hong-kong-po-shan":["g-d-3","g-d-4","g-g-3"],
    "singapore-newater":["g-a-3","g-a-4","g-res-3","g-g-4"],
    "pinatubo-1991":["g-d-1","g-climate-1"],"hk-waste-2024":["g-res-3","g-g-4"],
    "great-barrier-reef":["g-b-3","g-b-4","g-e-4"],"montreal-protocol":["g-power-1","g-risk-3"],
    "us-acid-rain":["g-res-2","g-res-3","g-risk-3"],"hk-annual-temperature":["g-climate-2","g-g-3"],
    "hk-public-transport":["g-g-4"],"london-congestion-charge":["g-g-3","g-g-4"],
    "minamata-mercury":["g-a-3","g-f-2"],"gbr-coral-cover-2025":["g-b-3","g-climate-2","g-e-2"],
    "mount-st-helens-recovery":["g-d-1","g-d-4"],"antarctic-ozone-2024":["g-power-1","g-risk-3"],
    "biodiversity-30x30":["g-b-4","g-power-1"],"ireland-migration-2025":["g-pop-2","g-pop-3","g-dev-1","g-g-2"],"panama-canal-drought-2024":["g-a-3","g-a-4","g-res-3","g-power-2","g-risk-1","g-climate-2"]
  };
  const idOk=x=>typeof x==="string"&&/^[a-z0-9-]+$/.test(x);
  const subjectOf=x=>x.startsWith("g-")?"geography":"ess";
  const uniq=a=>[...new Set(a)];
  const safeURL=u=>{try{const x=new URL(u);return x.protocol==="https:"&&!x.username&&!x.password?x.href:""}catch{return ""}};
  function build(base,supplement,units,geoLinks,statements,geoStrands,essStrands,concepts){
    if(supplement.schema!==1||!Array.isArray(base.records)||!Array.isArray(units))throw Error("Invalid case library data");
    const topicMap=new Map(units.map(t=>[t.id,t])), strandMap=new Map([...geoStrands.strands,...essStrands.strands].map(s=>[s.id,s])), statementMap=new Map(statements.records.map(s=>[s.id,s])),geoMap=new Map(geoLinks.records.map(s=>[s.id,s.statements])),conceptMap=new Map(concepts.map(s=>[s.topic,s]));
    const all=[...base.records.map(r=>({...r,origin:"Existing source-linked data bank"})),...supplement.legacy.map(r=>({...r,origin:"Existing shared evidence article"})),...supplement.new.map(r=>({...r,origin:"New publisher-checked case"}))], seen=new Set();
    const records=all.map(r=>{
      if(!idOk(r.id)||seen.has(r.id)||!safeURL(r.source)||!r.title||!r.evidence)throw Error("Invalid or duplicate case: "+r.id);
      seen.add(r.id);
      const es=(supplement.essLinks[r.id]||[]).map(id=>strandMap.get(id)).filter(Boolean);
      const gs=uniq([...(geoMap.get(r.id)||[]),...(supplement.geoStatementLinks?.[r.id]||[])]).map(id=>statementMap.get(id)).filter(Boolean);
      const extended=[...(geoExtension[r.id]||[]),...(supplement.geoLinks?.[r.id]||[])].map(id=>strandMap.get(id)).filter(Boolean);
      const topics=uniq([...(r.topics||[]),...es.map(s=>s.topic),...gs.map(s=>s.topic),...extended.map(s=>s.topic)]).filter(id=>topicMap.has(id));
      return {...r,depth:supplement.depth?.[r.id]||null,comparison:supplement.comparisons?.[r.id]||null,examModel:supplement.examModels?.[r.id]||null,sourceAlternative:supplement.sourceAlternatives?.[r.id]||null,revisionJudgement:supplement.revisionJudgements?.[r.id]||r.management||null,topics,essStrands:es,essPoints:supplement.essPointLinks?.[r.id]||[],geoPointApplications:supplement.geoPointApplications?.[r.id]||{},geoStatements:gs,geoStrands:extended,concepts:topics.map(id=>conceptMap.get(id)).filter(Boolean)};
    });
    return {records,units,topicMap,strandMap,statementMap,essStrands:essStrands.strands,enquiries:supplement.enquiries||[],essApplications:supplement.essApplications,version:supplement.version};
  }
  function revision(r){return {title:r.title,place:r.place,date:r.date,fact:r.evidence,mechanism:r.reasoning,judgement:r.revisionJudgement||r.management||"",qualification:r.limit,source:r.source,practice:r.comparison?.question||r.task||""}}
  // Only like-for-like annual numeric observations qualify for a line chart. Do not chart mixed category values, bounds, targets or projections.
  function series(r){
    const rows=r.rows;if(!Array.isArray(rows)||rows.length<3||!r.unit||/projection|target|limit|year of opening/i.test(r.kind||""))return null;
    if(!rows.every(x=>/^\d{4}$/.test(String(x[0]))&&typeof x[1]==="number"&&Number.isFinite(x[1])))return null;
    const points=rows.map(x=>({year:Number(x[0]),value:x[1]}));if(points.some((p,i)=>i>0&&p.year<=points[i-1].year))return null;
    return {points,unit:r.unit,kind:r.kind,uncertainty:!!r.uncertainty,source:r.source}
  }
  function auditCoverage(model,filters={}){
    const source=[...model.essStrands.map(s=>({...s,subject:"ess",label:s.title})),...[...model.statementMap.values()].map(s=>({...s,subject:"geography"}))];
    return source.filter(s=>(!filters.subject||s.subject===filters.subject)&&(!filters.level||filters.level==="HL"||s.level!=="HL")&&(!filters.topic||s.topic===filters.topic)).map(s=>{
      const cases=model.records.filter(r=>(s.subject==="ess"?r.essStrands:r.geoStatements).some(x=>x.id===s.id));
      const enquiries=model.enquiries.filter(e=>(s.subject==="ess"?e.strands:e.statements).includes(s.id));
      return {...s,cases,enquiries,status:cases.length>1?"multiple":cases.length===1?"single":enquiries.length?"enquiry":"gap"}
    })
  }
  function matches(record,filters,model){
    const ts=record.topics.filter(id=>{const t=model.topicMap.get(id);return t&&(!filters.subject||t.subject===filters.subject)&&(!filters.level||filters.level==="HL"||t.level!=="HL")});
    if(!ts.length||filters.topic&&!ts.includes(filters.topic))return false;
    const q=(filters.query||"").toLowerCase().trim().split(/\s+/).filter(Boolean);
    const index=[record.title,record.place,record.evidence,record.reasoning,record.depth?.analysis,record.depth?.currentContext,record.comparison?.question,record.stakeholders,record.management,record.limit,record.date,record.concepts.map(c=>c.nodes.join(" ")).join(" "),record.essStrands.map(s=>s.title+" "+s.term).join(" "),record.geoStatements.map(s=>s.label).join(" "),ts.map(id=>model.topicMap.get(id).label).join(" "),...ts,record.id].join(" ").toLowerCase();
    return q.every(w=>index.includes(w));
  }
  function topicsFor(record,filters,model){return record.topics.map(id=>model.topicMap.get(id)).filter(t=>t&&(!filters.subject||t.subject===filters.subject)&&(!filters.level||filters.level==="HL"||t.level!=="HL")&&(!filters.topic||t.id===filters.topic));}
  function levelFor(t,level){return t.level==="HL"||level==="HL"?"HL":"SL"}
  function paperFor(t){return t.subject==="ess"?"Paper 2":t.level==="HL"?"Paper 3":/^g-[a-g]$/.test(t.id)?"Paper 1":"Paper 2"}
  function query(t,level,extra={}){return new URLSearchParams({subject:t.subject,topic:t.id,level:levelFor(t,level),...extra}).toString()}
  function examLinks(t,level){return (t.subject==="ess"?["Paper 1","Paper 2"]:[paperFor(t)]).map(p=>({paper:p,url:"../study/exam.html?"+query(t,level,{paper:p})}))}
  function syllabusURL(t,level){return "../lessons/curriculum.html?"+query(t,level)}
  function linkToCase(r,t,level){return "case-studies.html?"+query(t,level,{case:r.id})+"#curated-case"}
  function questionFor(r,t,paper){
    if(!r.topics.includes(t.id)||!examLinks(t,t.level).some(a=>a.paper===paper))return null;
    const structured=t.subject==="ess"&&paper==="Paper 2",global=t.subject==="geography"&&paper==="Paper 3";
    const original=/^(Calculate|Explain|Evaluate|Discuss|Compare|Contrast|Analyse|Examine|Describe|Suggest|Identify|Outline|State|Define|Distinguish|Assess)\b/i.test(r.task||"")?r.task:null;
    const prompt=structured?"Discuss what the case of "+r.title+" reveals about "+t.label.split(" · ").at(-1)+". Apply a relevant environmental mechanism, use the evidence, evaluate its limitations and justify a management or further research priority.":global?"Discuss how the case of "+r.title+" illustrates global interactions, power or uneven outcomes in "+t.label.split(" · ").at(-1)+". Compare a contrasting named example and reach a supported judgement.":(original||"Explain the main process in this case using the evidence provided. Identify one limitation of the evidence for interpreting the outcome.");
    const command=structured?"Discuss":(/^(Calculate|Explain|Evaluate|Discuss|Compare|Contrast|Analyse|Examine|Describe|Suggest|Identify|Outline|State|Define)\b/.exec(prompt)?.[1]||"Explain");
    const stimulus=[r.title,r.place,r.date,r.kind,r.evidence,...(r.rows||[]).slice(-12).map(row=>row[0]+" | "+row[1]+" "+(r.unit||""))].filter(Boolean).join("\n");
    return {id:"case-"+t.id+"-"+r.id+"-"+paper.toLowerCase().replace(" ","-"),caseId:r.id,topic:t.id,subject:t.subject,level:t.level,paper,command,marks:null,prompt,stimulus,source:r.source,comparativePractice:r.comparison?{prompt:r.comparison.question,model:r.examModel}:null,practiceGuidance:(structured?"ESS Paper 2: connect inputs, outputs, feedback or stakeholder decisions; use evidence to support a balanced conclusion. ":global?"Geography Paper 3: connect power, scale and global interactions; contrast uneven outcomes. ":t.subject==="ess"?"ESS Paper 1: interpret units, dates and the stimulus; distinguish observation from inference and show calculation working. ":"Geography: identify place and scale; explain a spatial pattern or process rather than only describing evidence. ")+"Self-check: use dated evidence, explain a mechanism, qualify uncertainty or alternatives, and make a justified conclusion where the command term requires it. This is original unmarked practice, not an IB markscheme.",origin:"Original case-linked practice · "+r.title,practiceType:"Original unmarked case practice"};
  }
  function caseExamLinks(r,t,level){
    return examLinks(t,level).map(({paper})=>{const q=questionFor(r,t,paper);return {paper,question:q.id,url:"../study/exam.html?"+query(t,level,{paper,case:r.id,question:q.id})}});
  }
  async function loadModel(fetchJSON,newsPath){
    const l=new URL("../lessons/",newsPath),study=new URL("../study/",newsPath);
    const [base,supp,content,geoLinks,statements,geo,ess,concepts]=await Promise.all([fetchJSON(new URL("research-evidence.json",l)),fetchJSON(new URL("case-curriculum.json?v=5.9.0",newsPath)),fetchJSON(new URL("content.json",study)),fetchJSON(new URL("geo-case-syllabus.json?v=2.2",l)),fetchJSON(new URL("geo-syllabus-map.json",l)),fetchJSON(new URL("curriculum-geo.json",l)),fetchJSON(new URL("curriculum-ess.json",l)),fetchJSON(new URL("topic-concepts.json",l))]);
    return build(base,supp,content.units,geoLinks,statements,geo,ess,concepts);
  }
  const api={build,revision,series,auditCoverage,matches,topicsFor,levelFor,paperFor,examLinks,syllabusURL,linkToCase,safeURL,subjectOf,questionFor,caseExamLinks,loadModel};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.CISCaseLibrary=api;
})(typeof globalThis!=="undefined"?globalThis:this);
