"use strict";
// Read-only public endpoint checks. Never treats a HTTP response as verification of factual content, playback, rights or duration.
const fs=require("node:fs"),path=require("node:path");
function collect({video,base,curr,photos,news}){
 const rows=new Map();
 function add(kind,url,id){try{const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password)return;const key=kind+"|"+u.href;const row=rows.get(key)||{kind,url:u.href,refs:[]};if(!row.refs.includes(id))row.refs.push(id);rows.set(key,row)}catch{}}
 for(const v of Object.values(video.videos)){add("video metadata","https://www.youtube.com/oembed?"+new URLSearchParams({url:v.watchUrl,format:"json"}),v.id);add("video thumbnail",v.thumbnailUrl,v.id)}
 for(const e of video.entries)for(const x of e.externalViewing||[])add("publisher video",x.url,e.id);
 for(const r of [...base.records,...curr.new,...curr.legacy])add("case source",r.source,r.id);
 for(const e of curr.enquiries){add("enquiry source",e.url,e.id);for(const im of e.images||[])add("case photo",im.url,e.id)}
 for(const x of Object.values(curr.sourceAlternatives||{}))add("case source",x.url,x.label);
 for(const r of Object.entries({...photos.records}))for(const im of photos.list(r[0])){add("case photo",im.thumbnail,r[0]);add("photo attribution",im.source,r[0]);}
 for(const a of news.articles||[])add("news source",a.url,a.id||a.title);
 return [...rows.values()]
}
function sample(rows,n){if(!n)return rows;const groups=new Map;for(const r of rows){const a=groups.get(r.kind)||[];a.push(r);groups.set(r.kind,a)}return [...groups.values()].flatMap(a=>a.length<=n?a:Array.from({length:n},(_,i)=>a[Math.floor(i*(a.length-1)/Math.max(1,n-1))]))}
function result(status,type,kind){
 if(status===404||status===410)return "not found — review";
 if(status===401||status===403||status===429||status===451)return "restricted or rate limited — inconclusive";
 if(status<200||status>=300)return "HTTP error — inconclusive";
 if(kind.includes("thumbnail")||kind==="case photo")return /^image\//i.test(type)?"image response (not visual verification)":"unexpected image response — review";
 if(kind==="video metadata")return /json/i.test(type)?"metadata response (not playback verification)":"unexpected metadata response — review";
 return "HTTP response (not content verification)"
}
async function check(row,request=fetch){
 try{
   const method=row.kind==="video metadata"?"GET":"HEAD";
   const options={method,redirect:"follow",signal:AbortSignal.timeout(9000),headers:{"User-Agent":"CIS-Students-Link-Audit/1.0 (public educational link checks)"}};
   let r=await request(row.url,options);
   if(method==="HEAD"&&[400,405,501].includes(r.status)){await r.body?.cancel();r=await request(row.url,{...options,method:"GET",signal:AbortSignal.timeout(9000),headers:{...options.headers,Range:"bytes=0-2047"}})}
   const type=r.headers.get("content-type")||"",out={...row,status:r.status,finalURL:r.url||row.url,contentType:type,result:result(r.status,type,row.kind)};
   if(row.kind==="video metadata"&&r.ok&&/json/i.test(type)){try{const m=await r.json();out.indexedTitle=m.title||"";out.indexedPublisher=m.author_name||"";if(!out.indexedTitle)out.result="unexpected metadata response — review"}catch{out.result="invalid metadata response — review"}}
   else await r.body?.cancel();
   return out
 }catch(e){return {...row,status:null,result:"network error or timeout — inconclusive",error:String(e.message||e).slice(0,200)}}
}
async function audit(rows,request=fetch,concurrency=5){let next=0;const out=new Array(rows.length);await Promise.all(Array.from({length:Math.min(concurrency,rows.length)},async()=>{while(next<rows.length){const i=next++;out[i]=await check(rows[i],request)}}));return out}
function inventory(){return collect({video:require("./video-library.json"),base:require("./research-evidence.json"),curr:require("../news/case-curriculum.json"),photos:require("../news/case-photos.js"),news:require("../news/curated-news.json")})}
async function main(){const m=process.argv.indexOf("--sample"),n=m<0?0:Number(process.argv[m+1]);if(!Number.isInteger(n)||n<0)throw Error("Invalid sample limit");const all=inventory(),rows=sample(all,n),output=await audit(rows);const counts={};for(const r of output)counts[r.result]=(counts[r.result]||0)+1;const report={checkedAt:new Date().toISOString(),inventory:all.length,checked:rows.length,samplePerCategory:n||null,counts,limitations:"Public HTTP response and optional oEmbed metadata only. Missing, blocked or rate-limited results require manual review; no proof of actual media content, factual relevance, playback, accessibility, runtime, or licensing. No automatic deletion.",results:output};fs.mkdirSync("external-audit",{recursive:true});fs.writeFileSync("external-audit/report.json",JSON.stringify(report,null,2));console.log(JSON.stringify({inventory:all.length,checked:rows.length,counts},null,2))}
module.exports={collect,sample,result,check,audit,inventory};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
