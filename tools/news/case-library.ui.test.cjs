"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),L=require("./case-library-core.js");
const source=fs.readFileSync(path.join(__dirname,"case-library.js"),"utf8"),root=path.resolve(__dirname,"../..");
class N{
 constructor(tag,text=""){this.tagName=tag;this.children=[];this._text=text;this.value="";this.hidden=false;this.attrs={};this.href="";this.className="";this.classList={add(){},remove(){}}}
 set textContent(s){this._text=String(s);this.children=[]}get textContent(){return this._text+this.children.map(x=>typeof x==="string"?x:x.textContent).join(" ")}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children;this._text="";if(this.tagName==="select")this.value=children[0]?.value??""}
 setAttribute(k,v){this.attrs[k]=v}focus(){}scrollIntoView(){}
}
function descendants(n,p){return [...n.children.filter(x=>typeof x==="object").flatMap(x=>[...(p(x)?[x]:[]),...descendants(x,p)])]}
async function setup(search){
 const ids={};for(const id of ["curVersion","curSubject","curLevel","curTopic","curSearch","curStatus","curCounts","curGrid","curMore","curReset","curated-case","curated","curAudit","curAuditSummary","curAuditBody","curAuditFilter"])ids[id]=new N(["curSubject","curLevel","curTopic"].includes(id)?"select":"div");
 const location=new URL("https://school.example/tools/news/case-studies.html?"+search);
 const document={getElementById:id=>ids[id],createElement:t=>new N(t),createTextNode:t=>new N("#text",t),body:new N("body")},errors=[];
 const globals={URL,URLSearchParams,AbortSignal,document,location,history:{replaceState(){}},window:{CISCaseLibrary:L,print(){}},Option:class extends N{constructor(label,value){super("option",label);this.value=value}},fetch:async u=>{const f=path.join(root,new URL(u,location).pathname);return{ok:fs.existsSync(f),json:async()=>JSON.parse(fs.readFileSync(f,"utf8"))}},console:{error(...x){errors.push(x)}},Number,Map,Set};
 await vm.runInNewContext(source,globals);
 assert.deepEqual(errors,[]);assert.match(ids.curStatus.textContent,/matching case studies/);return ids
}
test("actual catalogue script populates filters and opens ESS case with exact Paper 1 and 2 links",async()=>{
 const ids=await setup("subject=ess&topic=e-4&level=SL");assert.equal(ids.curTopic.value,"e-4");
 ids.curSearch.value="Minamata";ids.curSearch.oninput();assert.equal(ids.curGrid.children.length,1);const b=descendants(ids.curGrid,x=>x.tagName==="button")[0];b.onclick();
 assert.match(ids["curated-case"].textContent,/4\.4 Water pollution/);assert.match(ids["curated-case"].textContent,/Systems, Perspectives, Sustainability/);
 const links=descendants(ids["curated-case"],x=>x.tagName==="a"&&x.textContent.startsWith("Practise this case"));assert.ok(links.length>=2);const u=new URL(links[0].href,"https://school.example/tools/news/");assert.equal(u.searchParams.get("topic"),"e-4");assert.equal(u.searchParams.get("case"),"minamata-mercury");assert.equal(u.searchParams.get("paper"),"Paper 1");
});
test("actual catalogue script loads linked Geography profile and hides HL-only groups at SL",async()=>{
 const ids=await setup("subject=geography&topic=g-pop&case=japan-ageing-2024&level=SL");
 assert.match(ids["curated-case"].textContent,/Place, Processes, Power, Possibilities/);assert.match(ids["curated-case"].textContent,/Geography syllabus-map statements/);const links=descendants(ids["curated-case"],x=>x.tagName==="a"&&x.textContent.startsWith("Practise this case"));assert.equal(new URL(links[0].href,"https://school.example/tools/news/").searchParams.get("topic"),"g-pop");
 assert.ok(!ids.curTopic.children.some(x=>x.value==="g-power"));
 ids.curLevel.value="HL";ids.curLevel.onchange();assert.ok(ids.curTopic.children.some(x=>x.value==="g-power"));
});

test("extended evidence is visible in an existing case without hiding historical data",async()=>{
 const ids=await setup("subject=geography&case=uk-electricity-decarbonisation");
 const panel=ids["curated-case"];
 assert.match(panel.textContent,/Extended case analysis/);
 assert.match(panel.textContent,/Current evidence \(separate from historical case data\)/);
 assert.match(panel.textContent,/2015 was 107,572 kt/);
 assert.ok(descendants(panel,x=>x.tagName==="a"&&x.textContent==="Read current primary source").some(x=>x.href.includes("iea.org")));
 assert.ok(descendants(panel,x=>x.tagName==="a"&&x.textContent==="Practise case-linked exam questions").length);
});

test("comparative workshop opens both original evidence sources and a functioning contrasting case link",async()=>{
 const ids=await setup("subject=geography&case=hong-kong-po-shan"),panel=ids["curated-case"];
 assert.match(panel.textContent,/Comparative case workshop/);
 assert.match(panel.textContent,/Original comparative exam-style question/);
 assert.match(panel.textContent,/site-specific geology, drainage, monitoring and exposure/);
 assert.equal(descendants(panel,x=>x.tagName==="a"&&x.textContent==="Open original evidence").length,2);
 const a=descendants(panel,x=>x.tagName==="a"&&x.textContent==="Explore comparison case")[0];assert.equal(new URL(a.href,"https://school.example/tools/news/").searchParams.get("case"),"oso-montecito-mass-movement");
});

test("revision panel and chart maintain actual source facts and explicit evidence limits",async()=>{
 const ids=await setup("subject=ess&case=noaa-mlo-co2"),panel=ids["curated-case"];
 assert.match(panel.textContent,/Exam-ready revision/);
 assert.match(panel.textContent,/315.98 ppm/);
 assert.match(panel.textContent,/Qualify the claim/);
 assert.match(panel.textContent,/Explore the observed data series/);
 assert.match(panel.textContent,/1959: 315.98 → 2025: 427.35 ppm/);
});
test("coverage audit exposes exact statements and transparent supplementary source activities",async()=>{
 const ids=await setup("subject=geography&topic=g-c");
 ids.curAudit.open=true;ids.curAudit.ontoggle();
 assert.match(ids.curAuditSummary.textContent,/mapped.*additional enquiry links/);
 assert.match(ids.curAuditBody.textContent,/Partial enquiry support; no specific case mapped/);
 assert.match(ids.curAuditBody.textContent,/Columbia Glacier, Alaska/);
 assert.ok(descendants(ids.curAuditBody,x=>x.tagName==="img"&&String(x.src).includes("assets.science.nasa.gov")).length===2);
});

test("original model answer and recall are available for both subjects, with a working alternative official source",async()=>{for(const subject of ["ess","geography"]){const ids=await setup("subject="+subject+"&case=london-ulez-2024"),panel=ids["curated-case"];assert.match(panel.textContent,/Reveal recall answers/);assert.match(panel.textContent,/Reveal original model response/);assert.match(panel.textContent,/Argument and evidence/);assert.match(panel.textContent,/Justified conclusion/);assert.ok(descendants(panel,x=>x.tagName==="a"&&x.textContent==="Alternative official ULEZ results PDF").some(x=>x.href.includes("london.gov.uk")));}});

test("case UI shows numbered ESS application and direct point video links",async()=>{const ids=await setup("subject=ess&case=minamata-mercury"),panel=ids["curated-case"];assert.match(panel.textContent,/Numbered ESS applications/);assert.match(panel.textContent,/2\.2\.18 · Persistent pollutants/);assert.ok(descendants(panel,x=>x.tagName==="a"&&x.textContent==="Watch point videos").some(x=>x.href.includes("point=ess-2-2-18")));});
