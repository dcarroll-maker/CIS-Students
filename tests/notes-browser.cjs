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
 assert.deepEqual(labels,[...expected,"Assessment & Exams","Revision","My Learning",...(subject==="ess"?["Skills & Resources"]:[])],subject+" consolidated navigation order");
 await page.locator(selector).nth(7).click();await page.getByRole("link",{name:"Full mock examinations",exact:true}).waitFor();assert.equal(await page.getByRole("link",{name:"Exam question bank",exact:true}).count(),1);
 await page.locator(selector).nth(8).click();await page.getByRole("link",{name:"Revision centre · retrieval and topic checklists",exact:true}).waitFor();
 await page.locator(selector).nth(9).click();await page.getByRole("link",{name:"Assessment progress",exact:true}).waitFor();
 await page.locator(selector).nth(1).click();await page.getByRole("link",{name:"Data explorer · compare countries and indicators",exact:true}).waitFor();
 if(subject==="ess"){await page.locator(selector).nth(10).click();await page.getByRole("button",{name:"Systems thinking",exact:true}).click();await page.getByRole("heading",{name:"Systems thinking",exact:true}).first().waitFor();}
 await page.locator(selector).nth(3).click();const exemplarLink=page.getByRole("link",{name:"Open annotated EE exemplar library",exact:true});await exemplarLink.waitFor();assert.equal(await exemplarLink.getAttribute("href"),"../tools/study/ee-exemplars-"+subject+".html");
 const exemplarPage=await browser.newPage({viewport:{width:390,height:844}});await exemplarPage.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());await exemplarPage.goto(base+"tools/study/ee-exemplars-"+subject+".html");await exemplarPage.getByRole("heading",{name:/EE exemplar library/}).waitFor();assert.equal(await exemplarPage.locator("article.exemplar").count(),subject==="geography"?4:2);assert.match(await exemplarPage.locator("article.exemplar .score").first().innerText(),subject==="geography"?/32\/34/:/30\/34/);assert.equal(await exemplarPage.locator("article.exemplar .primary").count(),subject==="geography"?4:2);assert.ok(await exemplarPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),"EE mobile overflow");await exemplarPage.getByRole("link",{name:subject==="ess"?"Return to ESS EE":"Return to Geography EE",exact:true}).click();await exemplarPage.getByRole("link",{name:"Open annotated EE exemplar library",exact:true}).waitFor();await exemplarPage.goto(base+"tools/study/ee.html?subject="+subject);await exemplarPage.waitForFunction(s=>document.getElementById("authenticEEExemplars").getAttribute("href")==="ee-exemplars-"+s+".html",subject);await exemplarPage.close();
 await page.locator(selector).nth(5).click();const library=page.locator("#cis-notes-root");await library.getByRole("heading",{name:"Lesson Notes",exact:true}).waitFor();
 assert.equal(await library.locator("article.cn-card").count(),entries.length);
 await library.locator("article.cn-card").filter({has:page.getByRole("heading",{name:first.title,exact:true})}).getByRole("button",{name:"Read notes"}).click();
 const reader=library.locator("[data-cn-reader]");await reader.getByRole("heading",{name:first.title,exact:true}).waitFor();
 const actual=await reader.locator(":scope > p").allTextContents();assert.deepEqual(actual,manifest.sections.notes.split(/\n\s*\n/).filter(x=>x.trim()));
 const download=page.waitForEvent("download");await reader.getByRole("button",{name:"Download notes (.txt)"}).click();const file=await download;assert.equal(file.suggestedFilename(),first.id+"-notes.txt");
 await page.locator(selector).nth(0).click();assert.equal(await page.locator("#cis-notes-root").count(),0);
 await page.goto(base+subject+"/?section=notes",{waitUntil:"domcontentloaded"});await page.locator("#cis-notes-root article.cn-card").first().waitFor({state:"visible"});
 // A new approved lesson is recognised from the existing planner catalogue without a second notes index.
 const extra={...first,id:"notes-test-fixture",title:"Synthetic new notes fixture"};
 await page.route("**/tools/lessons/catalogue-data.js",r=>r.fulfill({contentType:"text/javascript",body:"window.CISPublishedCatalogue="+JSON.stringify([...cat,extra])+";"}));
 await page.route("**/"+subject+"/published/notes-test-fixture/lesson.json",r=>r.fulfill({contentType:"application/json",body:JSON.stringify({...manifest,id:extra.id,title:extra.title,sections:{...manifest.sections,notes:"Synthetic newly published notes."}})}));
 await page.reload({waitUntil:"domcontentloaded"});const synthetic=page.locator("#cis-notes-root .cn-card").filter({hasText:extra.title});await synthetic.waitFor({state:"visible"});await synthetic.getByRole("button",{name:"Read notes"}).click();await page.getByText("Synthetic newly published notes.",{exact:true}).waitFor({state:"visible"});
 console.log(subject+": navigation, Notes route, source fidelity, download, direct link and newly published catalogue entry passed");
 await page.close();
}
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
