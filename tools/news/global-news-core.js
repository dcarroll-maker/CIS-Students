"use strict";
(function(root){
  const validPoint=p=>p&&typeof p.place==="string"&&p.place.trim()&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=85&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180&&typeof p.scale==="string";
  const key=s=>String(s||"").trim().toLowerCase();
  const mentionCache=new WeakMap();
  function mentioned(title,registry){
    const text=String(title||"");
    const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    if(!registry||typeof registry!=="object")return [];
    if(!mentionCache.has(registry))mentionCache.set(registry,(registry.mentions||[]).filter(validPoint).flatMap(p=>(p.names||[]).map(name=>({p,re:new RegExp("(^|[^\\p{L}\\p{N}])("+escape(name)+")(?=$|[^\\p{L}\\p{N}])",p.caseSensitive?"gu":"giu")}))));
    const matches=[];
    for(const {p,re} of mentionCache.get(registry)){re.lastIndex=0;for(const m of text.matchAll(re)){const begin=m.index+m[1].length;matches.push({p,begin,end:begin+m[2].length})}}
    // Prefer the longest name at overlapping text positions (e.g. South Sudan, not Sudan).
    matches.sort((a,b)=>(b.end-b.begin)-(a.end-a.begin)||a.begin-b.begin);
    const chosen=[];
    for(const m of matches)if(!chosen.some(x=>m.begin<x.end&&m.end>x.begin))chosen.push(m);
    return [...new Map(chosen.map(m=>[m.p.place,m.p])).values()].map(p=>({...p,precision:"headline"}));
  }
  function locate(articles,checked,registry){
    const checkedBy=new Map((checked||[]).filter(validPoint).filter(p=>p.url).map(p=>[p.url,p]));
    const points=[],unmapped=[];
    const places=registry?.places||{},byUrl=registry?.byUrl||{};
    for(const a of articles){
      const verified=checkedBy.get(a.url);
      const known=Object.hasOwn(byUrl,a.url)?byUrl[a.url]:Object.hasOwn(places,key(a.place))?places[key(a.place)]:[];
      const rows=verified?[{...verified,precision:"checked"}]:(Array.isArray(known)&&known.length?known.filter(validPoint).map(p=>({...p,precision:"approximate"})):!a.place&&!a.curated?mentioned(a.title,registry):[]);
      if(!rows.length){unmapped.push(a);continue}
      const seen=new Set();
      for(const row of rows){const id=row.lat+","+row.lon;if(!seen.has(id)){seen.add(id);points.push({...row,article:a})}}
    }
    return {points,unmapped,mappedStories:new Set(points.map(p=>p.article.url)).size};
  }
  function cluster(points,project,radius=30){
    const result=[];
    for(const p of points){
      const xy=project(p);if(!xy||!Number.isFinite(xy.x)||!Number.isFinite(xy.y))continue;
      let group=result.find(g=>Math.hypot(g.x-xy.x,g.y-xy.y)<radius);
      if(!group){group={x:xy.x,y:xy.y,anchor:p,points:[]};result.push(group)}
      group.points.push(p);
    }
    return result;
  }
  function uniqueArticles(points){return [...new Map(points.map(p=>[p.article.url,p])).values()]}
  function theme(a,subject,topic){
    const ids=a.topics||[];const x=topic&&ids.includes(topic)?topic:ids.find(id=>subject&&id.startsWith(subject==="ess"?"e-":"g-"))||ids[0];
    if(["e-6","g-climate","g-c"].includes(x))return "Climate";
    if(["e-2","e-3"].includes(x))return "Ecosystems";
    if(["e-4","e-5","e-7","g-res","g-a","g-b"].includes(x))return "Resources";
    if(["e-8","g-g","g-pop","g-e"].includes(x))return "People and places";
    return "Risk and society";
  }
  // Geographic windows, deliberately overlapping at continental margins.
  const windows={hk:[12,33,96,129],asia:[-12,80,40,180],europe:[34,83,-26,45],africa:[-38,38,-27,55],north:[5,83,-170,-50],south:[-60,15,-90,-30],pacific:[-60,25,110,-115]};
  function within(p,region){if(!region||!windows[region])return true;const [s,n,w,e]=windows[region];return p.lat>=s&&p.lat<=n&&(w<=e?p.lon>=w&&p.lon<=e:p.lon>=w||p.lon<=e)}
  function distance(a,b){if(!validPoint(a)||!validPoint(b))return null;const rad=Math.PI/180,dlat=(b.lat-a.lat)*rad,dlon=(b.lon-a.lon)*rad,h=Math.sin(dlat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlon/2)**2;return Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,h))))}
  const api={windows,within,distance,validPoint,locate,cluster,uniqueArticles,theme,mentioned};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.CISGlobalNewsCore=api;
})(typeof globalThis!=="undefined"?globalThis:this);

