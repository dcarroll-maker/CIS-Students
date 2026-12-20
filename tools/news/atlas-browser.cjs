"use strict";
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{once}=require("node:events");
const root=path.resolve(__dirname,"../..");
(async()=>{let b,s;try{
 s=http.createServer((req,res)=>{const u=new URL(req.url,"http://localhost"),f=path.resolve(root,u.pathname.slice(1));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}res.setHeader("Content-Type",({".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".geojson":"application/json"})[path.extname(f)]||"text/plain");fs.createReadStream(f).pipe(res)});
 s.listen(0,"127.0.0.1");await once(s,"listening");
 b=await chromium.launch({headless:true,executablePath:process.env.CIS_CHROME||undefined,args:["--no-sandbox"]});
 const page=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true}),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.route("https://raw.githubusercontent.com/**",r=>r.abort());
 const base="http://127.0.0.1:"+s.address().port+"/tools/news/index.html";
 for(const subject of ["geography","ess"]){
  await page.goto(base+"?subject="+subject);
  await page.waitForFunction(()=>document.querySelector("#gnMap.leaflet-container")&&!document.querySelector("#gnMap").hidden&&Number(document.querySelector("#gnLocated").textContent)>25);
  assert.equal(await page.locator("#gnCourse").inputValue(),subject);const total=Number(await page.locator("#gnLocated").innerText());
  await page.locator("#gnRegion").selectOption("hk");assert(Number(await page.locator("#gnLocated").innerText())<total);assert(Number(await page.locator("#gnLocated").innerText())>0);
  await page.locator("#gnDetail .gn-pick").filter({hasText:"Food waste recycling"}).first().click();
  assert.match(await page.locator("#gnDetail").innerText(),/Hong Kong Government/);
  await page.getByRole("button",{name:"Set as story 1",exact:true}).click();
  await page.locator("#gnRegion").selectOption("europe");await page.locator("#gnDetail .gn-pick").first().click();
  await page.getByRole("button",{name:"Set as story 2",exact:true}).click();
  assert.match(await page.locator("#gnCompareInsight").innerText(),/km approximate straight-line separation/);
  await page.locator("#gnClear").click();await page.locator("#gnCompareFit").click();
  await page.locator("#gnLegend button").filter({hasText:"Climate"}).click();assert.equal(await page.locator("#gnLegend button[aria-pressed=true]").count(),1);assert(Number(await page.locator("#gnLocated").innerText())<total);
  await page.locator("#gnClear").click();await page.locator("#gnPeriod").selectOption("7");assert(Number(await page.locator("#gnLocated").innerText())<total);
  await page.locator("#gnClear").click();await page.locator("#gnFit").click();await page.locator("#gnReset").click();
  await page.locator("#gnNotebook summary").click();await page.locator("#gnNotes").fill("Test inquiry notes.");
  const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#gnExport").click()]);assert.equal(download.suggestedFilename(),"cis-news-spatial-inquiry.txt");
  await page.locator("#gnCompareClear").click();assert.equal(await page.locator("#gnCompareInsight").innerText(),"");
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),"mobile overflow");
  await page.setViewportSize({width:1440,height:900});
 }
 assert.deepEqual(errors,[]);console.log("Atlas browser QA passed: Geography and ESS, region, theme, date, pin selection, comparison, zoom, export and mobile.");
}finally{if(b)await b.close();if(s)await new Promise(r=>{s.close(r);s.closeAllConnections()})}})().catch(e=>{console.error(e);process.exitCode=1});
