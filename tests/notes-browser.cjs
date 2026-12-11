"use strict";
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const root=path.resolve(__dirname,".."),prefix="/CIS-Students/";
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith(prefix)){res.writeHead(404);return res.end()}let f=path.resolve(root,decodeURIComponent(u.pathname.slice(prefix.length)));if(f!==root&&!f.startsWith(root+path.sep))throw Error("bad path");if(fs.statSync(f).isDirectory())f=path.join(f,"index.html");res.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream","Cache-Control":"no-store"});fs.createReadStream(f).pipe(res)}catch{res.writeHead(404);res.end()}});
(async()=>{let browser;try{await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port+prefix;browser=await chromium.launch({headless:true,...(process.env.CIS_CHROME?{executablePath:process.env.CIS_CHROME}:{})});const cat=JSON.parse(fs.readFileSync(path.join(root,"tools/lessons/catalogue.json")));const expected=["Lessons","Data Resources","GIS","EE","IA","Notes","NEWS"];
for(const subject of ["geography","ess"]){
 const entries=cat.filter(x=>x.subject===subject),first=entries[0];assert(first,"Missing real published fixture");const manifest=JSON.parse(fs.readFileSync(path.join(root,subject,"published",first.id,"lesson.json")));
 const page=await browser.newPage({viewport:{width:1440,height:950}});await page.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const selector=subject==="geography"?'nav[aria-label="Student navigation"] > button, nav[aria-label="Student navigation"] > a':"#v75-app .v75-sidebar > .v75-nav-item";
 await page.goto(base+subject+"/",{waitUntil:"domcontentloaded"});await page.locator(selector).first().waitFor({state:"visible"});
 const labels=await page.locator(selector).evaluateAll(nodes=>nodes.filter(x=>getComputedStyle(x).display!=="none").map(x=>x.textContent.trim()));
 assert.deepEqual(labels,[...expected.slice(0,1),...(subject==="geography"?["Year 11 Geography"]:[]),...expected.slice(1),"Assessment & Exams","Revision","My Learning",...(subject==="ess"?["Skills & Resources"]:[])],subject+" consolidated navigation order");
 await page.locator(selector).filter({hasText:/^Assessment & Exams$/}).click();await page.getByRole("link",{name:"Full mock examinations",exact:true}).waitFor();assert.equal(await page.getByRole("link",{name:"Exam question bank",exact:true}).count(),1);
 await page.locator(selector).filter({hasText:/^Revision$/}).click();await page.getByRole("link",{name:"Revision centre · retrieval and topic checklists",exact:true}).waitFor();
 await page.locator(selector).filter({hasText:/^My Learning$/}).click();await page.getByRole("link",{name:"Assessment progress",exact:true}).waitFor();
 await page.locator(selector).filter({hasText:/^Data Resources$/}).click();await page.getByRole("link",{name:"Data explorer · compare countries and indicators",exact:true}).waitFor();
 if(subject==="ess"){await page.locator(selector).filter({hasText:/^Skills & Resources$/}).click();await page.getByRole("button",{name:"Systems thinking",exact:true}).click();await page.getByRole("heading",{name:"Systems thinking",exact:true}).first().waitFor();}
 await page.locator(selector).filter({hasText:/^EE$/}).click();const exemplarLink=page.getByRole("link",{name:"Open annotated EE exemplar library",exact:true});await exemplarLink.waitFor();assert.equal(await exemplarLink.getAttribute("href"),"../tools/study/ee-exemplars-"+subject+".html");
 const exemplarPage=await browser.newPage({viewport:{width:390,height:844}});await exemplarPage.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());await exemplarPage.goto(base+"tools/study/ee-exemplars-"+subject+".html");await exemplarPage.getByRole("heading",{name:/EE exemplar library/}).waitFor();assert.equal(await exemplarPage.locator("article.exemplar").count(),subject==="geography"?4:2);assert.match(await exemplarPage.locator("article.exemplar .score").first().innerText(),subject==="geography"?/32\/34/:/30\/34/);assert.equal(await exemplarPage.locator("article.exemplar .primary").count(),subject==="geography"?4:2);assert.ok(await exemplarPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),"EE mobile overflow");await exemplarPage.getByRole("link",{name:subject==="ess"?"Return to ESS EE":"Return to Geography EE",exact:true}).click();await exemplarPage.getByRole("link",{name:"Open annotated EE exemplar library",exact:true}).waitFor();await exemplarPage.goto(base+"tools/study/ee.html?subject="+subject);await exemplarPage.waitForFunction(s=>document.getElementById("authenticEEExemplars").getAttribute("href")==="ee-exemplars-"+s+".html",subject);await exemplarPage.close();
 await page.locator(selector).filter({hasText:/^Notes$/}).click();const library=page.locator("#cis-notes-root");await library.getByRole("heading",{name:"Lesson Notes",exact:true}).waitFor();
 assert.equal(await library.locator("article.cn-card").count(),entries.length);
 await library.locator("article.cn-card").filter({has:page.getByRole("heading",{name:first.title,exact:true})}).getByRole("button",{name:"Read notes"}).click();
 const reader=library.locator("[data-cn-reader]");await reader.getByRole("heading",{name:first.title,exact:true}).waitFor();
 const actual=await reader.locator(":scope > p").allTextContents();assert.deepEqual(actual,manifest.sections.notes.split(/\n\s*\n/).filter(x=>x.trim()));
 const download=page.waitForEvent("download");await reader.getByRole("button",{name:"Download notes (.txt)"}).click();const file=await download;assert.equal(file.suggestedFilename(),first.id+"-notes.txt");
 await page.locator(selector).filter({hasText:/^Lessons$/}).click();assert.equal(await page.locator("#cis-notes-root").count(),0);
 await page.goto(base+subject+"/?section=notes",{waitUntil:"domcontentloaded"});await page.locator("#cis-notes-root article.cn-card").first().waitFor({state:"visible"});
 // A new approved lesson is recognised from the existing planner catalogue without a second notes index.
 const extra={...first,id:"notes-test-fixture",title:"Synthetic new notes fixture"};
 await page.route("**/tools/lessons/catalogue-data.js",r=>r.fulfill({contentType:"text/javascript",body:"window.CISPublishedCatalogue="+JSON.stringify([...cat,extra])+";"}));
 await page.route("**/"+subject+"/published/notes-test-fixture/lesson.json",r=>r.fulfill({contentType:"application/json",body:JSON.stringify({...manifest,id:extra.id,title:extra.title,sections:{...manifest.sections,notes:"Synthetic newly published notes."}})}));
 await page.reload({waitUntil:"domcontentloaded"});const synthetic=page.locator("#cis-notes-root .cn-card").filter({hasText:extra.title});await synthetic.waitFor({state:"visible"});await synthetic.getByRole("button",{name:"Read notes"}).click();await page.getByText("Synthetic newly published notes.",{exact:true}).waitFor({state:"visible"});
 const classPage=await browser.newPage({viewport:{width:390,height:844}});await classPage.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());await classPage.goto(base+subject+"/published/"+first.id+"/");await classPage.getByRole("button",{name:"Classroom mode",exact:true}).click();assert.equal(await classPage.locator("#lesson .lesson-section:visible").count(),1);assert.equal(await classPage.locator("#markscheme").isVisible(),false);await classPage.getByRole("button",{name:"Next",exact:true}).click();assert.match(await classPage.locator("[data-classroom-toolbar]").innerText(),/2 \/ 9/);await classPage.getByRole("button",{name:"Exit classroom mode",exact:true}).click();assert.equal(await classPage.locator("#markscheme").isVisible(),true);await classPage.close();
 console.log(subject+": navigation, Notes route, source fidelity, download, direct link and newly published catalogue entry passed");
 await page.close();
}
const y=await browser.newPage({viewport:{width:390,height:844}});await y.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());await y.goto(base+"geography/year-11/");await y.getByRole("link",{name:"Open lesson",exact:true}).click();assert.equal(await y.locator('iframe[src*="LSBcWSK3dyE"]').count(),1);await y.getByRole("button",{name:"Classroom mode",exact:true}).click();assert.equal(await y.locator("main#main > section:visible").count(),1);for(let n=0;n<3;n++)await y.getByRole("button",{name:"Next",exact:true}).click();await y.getByRole("button",{name:"Enlarge visual",exact:true}).click();await y.locator("dialog.cis-visual-dialog").waitFor({state:"visible"});assert.ok(await y.locator("dialog img").evaluate(async im=>{await im.decode();return im.naturalWidth>0}));await y.getByRole("button",{name:"Close enlarged visual",exact:true}).click();await y.getByRole("button",{name:"Start timer",exact:true}).click();assert.match(await y.locator("[data-classroom-toolbar] output").innerText(),/[45]:[0-5][0-9]/);await y.getByRole("button",{name:"Exit classroom mode",exact:true}).click();assert.equal(await y.locator("main#main > section:visible").count(),8);await y.close();console.log("Year 11 classroom navigation, original graph enlargement and timer verified.");

for(const subject of ["geography","ess"]){
 const e=await browser.newPage({viewport:{width:390,height:844}});
 const missing=[];
 e.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url())});
 await e.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await e.goto(base+"tools/exemplars/"+subject+"/");
 assert.equal(await e.getByRole("link",{name:"Study exemplar →",exact:true}).count(),13);
 const links=await e.getByRole("link",{name:"Study exemplar →",exact:true}).evaluateAll(as=>as.map(a=>a.href));
 assert.equal(new Set(links).size,13);
 for(const href of links){
   const response=await e.goto(href);
   assert.equal(response.status(),200);
   assert.equal(await e.locator("h1").count(),1);
   assert.equal(await e.locator(".annotation").count()>0,true);
   assert.equal(await e.locator('link[href="../exemplars.css"]').count(),1);
   const layout=await e.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,hero:getComputedStyle(document.querySelector(".hero")).backgroundColor}));
   assert.ok(layout.width<=layout.viewport+2,"Mobile horizontal overflow on "+href);
   assert.notEqual(layout.hero,"rgba(0, 0, 0, 0)");
   if(href.includes("/cer-")){
     assert.equal(await e.locator(".cer-grid .cer").count(),3);
     await e.getByText("Compare with a weaker response",{exact:true}).click();
     assert.ok(await e.locator("details[open]").count());
   }
   if(href.includes("/ia-")){
     assert.ok(await e.locator("table").count());
     assert.ok(await e.locator("figure svg").count());
     assert.match(await e.locator(".intro").innerText(),/invented|simulated/i);
   }
   const local=await e.locator('a[href]:not([href^="http"]):not([href^="#"])').evaluateAll(as=>[...new Set(as.map(a=>a.href.split("#")[0]))]);
   for(const url of local){if(!url.startsWith(base))throw Error("Exemplar link outside site");const response=await e.request.get(url);assert.ok(response.ok(),"Broken exemplar link "+url)}
 }
 for(const guide of ["cer-guide.html","command-terms.html"]){const response=await e.goto(base+"tools/exemplars/"+subject+"/"+guide);assert.equal(response.status(),200);assert.equal(await e.locator("h1").count(),1);if(guide==="cer-guide.html"){assert.equal(await e.locator(".guide-step").count(),4);assert.equal(await e.locator(".link-back").count(),1);await e.getByText("Reveal the suggested answer",{exact:true}).click();assert.equal(await e.locator("details[open]").count(),1)}else{assert.equal(await e.locator(".command-card").count(),20);await e.getByText("Show suggested response or approach",{exact:true}).first().click();assert.equal(await e.locator("details[open]").count(),1)}}
 assert.deepEqual(missing,[]);
 await e.close();
 console.log(subject+": all thirteen exemplar pages, mobile layout, internal links and CER comparisons verified.");
}

const ap=await browser.newPage({viewport:{width:390,height:844}});await ap.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());await ap.goto(base+"tools/exemplars/academy.html?subject=ess&model=short-foundation");await ap.getByText("Link back to the question",{exact:true}).waitFor({state:"visible"});assert.equal(await ap.locator(".quality").count(),3);assert.equal(await ap.locator(".card").count(),21);await ap.getByRole("button",{name:"DP Geography",exact:true}).click();assert.equal(await ap.locator(".card").count(),23);await ap.getByRole("button",{name:"Writing workshops",exact:true}).click();await ap.getByRole("button",{name:"Check order",exact:true}).waitFor();await ap.getByRole("button",{name:"Check order",exact:true}).click();await ap.getByText("Not yet. Begin with the claim and finish with the link.",{exact:true}).waitFor();await ap.locator('textarea').first().fill("A local practice claim");await ap.reload();await ap.locator('textarea').first().waitFor();assert.equal(await ap.locator('textarea').first().inputValue(),"A local practice claim");const dl=ap.waitForEvent("download");await ap.getByRole("button",{name:"Download this workshop",exact:true}).click();assert.match((await dl).suggestedFilename(),/workshop\.txt$/);await ap.getByRole("button",{name:"IA & EE pathways",exact:true}).click();assert.equal(await ap.locator(".research-path .model-part").count(),16);await ap.getByRole("button",{name:"Case evidence",exact:true}).click();assert.equal(await ap.locator("#academyContent .model-part").count(),7);assert.ok(await ap.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await ap.close();console.log("Academy models, subject filters, workshops, local response recovery, download, research pathways and evidence verified.");
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
