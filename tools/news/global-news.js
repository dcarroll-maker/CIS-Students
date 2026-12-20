"use strict";
(()=>{
const C=window.CISGlobalNewsCore,$=id=>document.getElementById(id);
if(!C||!$("globalNews"))return;
const colors={"Climate":"#1c6895","Ecosystems":"#297448","Resources":"#94620d","People and places":"#782b83","Risk and society":"#a43d3c"};
let state=null,registry={places:{},byUrl:{}},checked=[],loaded=false,points=[],unmapped=[],map=null,layer=null,active=null,groupRows=[],tileSuccess=false,mapPending=false,mapUnavailable=false,resizeObserver=null,baseLayer=null,basemapTiles=null,labels=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const link=(text,url,external=false)=>{const a=el("a",text);a.href=url;if(external){a.target="_blank";a.rel="noopener noreferrer"}return a};
const button=(text,handler,cls)=>{const b=el("button",text,cls);b.type="button";b.addEventListener("click",handler);return b};
const date=a=>new Date(a.date).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const articleTheme=a=>C.theme(a,state?.subject,state?.topic);
function matchedTopics(a){return (state?.topics||[]).filter(t=>a.topics.includes(t.id)&&(!state.subject||t.subject===state.subject))}
function choose(p,scroll=false){
 active=p;drawDetail();
 if(scroll&&(matchMedia("(max-width:850px)").matches||!p.precision))$("gnDetail").scrollIntoView({block:"start",behavior:"smooth"});
}
function showGroup(group,scroll=true){
 groupRows=C.uniqueArticles(group.points);
 active=groupRows[0]||null;drawDetail();
 if(scroll&&matchMedia("(max-width:850px)").matches)$("gnDetail").scrollIntoView({block:"start",behavior:"smooth"});
}
function storyButton(p){const a=p.article,b=button(a.title,()=>choose(p,true),"gn-pick");b.setAttribute("aria-pressed",String(active?.article.url===a.url));b.append(el("small",p.place+" · "+a.source+" · "+date(a)));return b}
function drawDetail(){
 const panel=$("gnDetail");panel.replaceChildren();
 if(!active){panel.append(el("h3","Explore the stories"),el("p","Select a map pin or a story below. Numbered pins contain several stories."));}
 else{
  const a=active.article,topics=matchedTopics(a),t=topics.find(t=>t.id===state.topic)||topics[0];
  const story=el("article",undefined,"gn-story"),location=el("p",active.place||"Global / location not established","gn-location");
  story.append(location,el("p",a.source+" · "+date(a)+(a.curated?" · Syllabus-linked":" · Automatic feed"),"gn-meta"),el("h3",a.title));
  if(active.precision)story.append(el("p",active.scale+" · "+(active.precision==="checked"?"Checked location reference":active.precision==="headline"?"Automatically identified from headline only; verify location in source":"Approximate location; not an exact incident site"),"gn-meta"));
  if(active.evidence)story.append(link("Location evidence",active.evidence,true));
  if(a.summary)story.append(el("p",a.summary));else story.append(el("p","Read the original report for details; the feed has been automatically categorised.","gn-meta"));
  if(topics.length)story.append(el("p",topics.map(x=>x.label).join(" · "),"gn-tags"));
  if(t)story.append(el("p","Spatial inquiry: "+t.prompt+" Compare this place with another location on the map and consider scale, evidence and limitations.","gn-inquiry"));
  const actions=el("div",undefined,"gn-actions"),read=link("Read original article",a.url,true);read.className="gn-source";actions.append(read);
  if(state.saveButton)actions.append(state.saveButton(a));
  if(t){
   const params=new URLSearchParams({subject:t.subject,topic:t.id,title:a.title,url:a.url,source:a.source,published:new Date(a.date).toISOString().slice(0,10),place:a.place||active.place||""});
   actions.append(link("Save to case studies", "case-studies.html?"+params));
   actions.append(link("Exam practice","../study/exam.html?"+new URLSearchParams({subject:t.subject,topic:t.id})));
   actions.append(link("Related lessons","../lessons/learning.html?"+new URLSearchParams({subject:t.subject,topic:t.id})));
  }
  story.append(actions);panel.append(story);
 }
 if(groupRows.length>1){panel.append(el("h3","Stories at this pin"));for(const row of groupRows)panel.append(storyButton(row))}
 const browse=el("details",undefined,"gn-browse");browse.open=!active;
 browse.append(el("summary","Browse all mapped stories ("+new Set(points.map(p=>p.article.url)).size+")"));
 const list=el("div",undefined,"gn-all-location-list");
 for(const p of C.uniqueArticles(points))list.append(storyButton(p));browse.append(list);panel.append(browse);
}
function markerSpec(g){
 const unique=C.uniqueArticles(g.points),count=unique.length,group=g.points.length>1;
 const type=group?"":"gn-approx",approx=g.points.every(p=>p.precision!=="checked");
 const color=group?"#702438":colors[articleTheme(g.anchor.article)]||"#702438";
 const title=group?count+" "+(count===1?"story":"stories")+" · "+[...new Set(g.points.map(p=>p.place))].slice(0,4).join(", "):g.anchor.place+" — "+g.anchor.article.title;
 return {group,approx,color,title,count,type};
}
function gridDraw(){
 const host=$("gnGrid");host.replaceChildren();
 const w=host.clientWidth||720,h=host.clientHeight||360;
 for(const lon of [-120,-60,0,60,120]){const n=el("span",lon===0?"0°":Math.abs(lon)+"°"+(lon<0?"W":"E"),"gn-grid-label");n.style.left=((lon+180)/360*100)+"%";n.style.top="4px";host.append(n)}
 for(const lat of [-60,-30,0,30,60]){const n=el("span",lat===0?"Equator":Math.abs(lat)+"°"+(lat<0?"S":"N"),"gn-grid-label");n.style.top=((85-lat)/170*100)+"%";n.style.left="4px";host.append(n)}
 for(const g of C.cluster(points,p=>({x:(p.lon+180)/360*w,y:(85-p.lat)/170*h}),34)){
  const s=markerSpec(g),b=button(s.group?String(s.count):"•",()=>showGroup(g),"gn-pin"+(s.group?" gn-cluster":"")+(s.approx?" gn-approx":""));
  b.style.setProperty("--pin",s.color);b.style.left=(Math.max(19,Math.min(w-19,g.x))/w*100)+"%";b.style.top=(Math.max(19,Math.min(h-19,g.y))/h*100)+"%";b.title=s.title;b.setAttribute("aria-label",s.title);host.append(b);
 }
}
function drawMarkers(){
 if(!map||!layer)return gridDraw();
 layer.clearLayers();
 for(const g of C.cluster(points,p=>map.project([p.lat,p.lon],map.getZoom()),38)){
  const s=markerSpec(g);
  // Only controlled colour constants and numeric counts enter icon HTML.
  const icon=L.divIcon({className:"gn-leaf-icon",html:'<span class="gn-pin'+(s.group?' gn-cluster':'')+(s.approx?' gn-approx':'')+'" style="--pin:'+s.color+'">'+(s.group?s.count:'•')+'</span>',iconSize:s.group?[38,38]:[32,32],iconAnchor:s.group?[19,19]:[16,16]});
  const m=L.marker([g.anchor.lat,g.anchor.lon],{icon,title:s.title,alt:s.title,keyboard:true,riseOnHover:true});
  m.on("click",()=>showGroup(g));m.addTo(layer);
 }
}
function fallback(message){
 mapPending=false;mapUnavailable=true;$("gnStyle").disabled=true;
 if(map){map.remove();map=null;layer=null}
 $("gnMap").hidden=true;$("gnGrid").hidden=false;
 $("gnMapStatus").textContent=message+" All located stories remain clickable on the latitude/longitude grid.";
 $("gnRetry").hidden=false;gridDraw();
}
function resetMap(){
 if(map){map.setView([15,0],map.getBoundsZoom([[-75,-180],[80,180]],false,[10,10]),{animate:false});drawMarkers()}else gridDraw();
}
function mapStyle(){
 if(!map)return;
 if(basemapTiles){map.removeLayer(basemapTiles);basemapTiles=null}
 tileSuccess=false;
 if($("gnStyle").value==="detail"){
  $("gnMapStatus").textContent="Loading optional detailed OpenStreetMap tiles…";
  const tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{pane:"gnDetailedTiles",maxZoom:8,noWrap:true,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
  basemapTiles=tiles;
  tiles.on("tileload",()=>{if(basemapTiles===tiles){tileSuccess=true;$("gnMapStatus").textContent="Detailed OpenStreetMap basemap · drag to pan, use +/− to zoom."}});
  function fail(){if(map&&basemapTiles===tiles&&!tileSuccess){map.removeLayer(tiles);basemapTiles=null;$("gnStyle").value="world";$("gnMapStatus").textContent="Detailed tiles unavailable; the built-in world map remains available."}}
  tiles.on("load",fail);tiles.addTo(map);setTimeout(fail,12000);
 }else $("gnMapStatus").textContent="Built-in world map · drag to pan, use +/− to zoom. Hover a country for its name.";
}
async function startMap(){
 if(map||mapPending)return;mapPending=true;mapUnavailable=false;$("gnRetry").hidden=true;
 $("gnMapStatus").textContent="Loading the world basemap…";
 try{
  if(!window.L?.map)throw Error("Mapping library unavailable");
  const geography=await get("world-countries.geojson?v=3.2.2");
  if(geography.type!=="FeatureCollection"||!geography.features?.length)throw Error("Geography unavailable");
  $("gnGrid").hidden=true;$("gnMap").hidden=false;
  map=L.map($("gnMap"),{minZoom:0,maxZoom:8,zoomSnap:.25,zoomDelta:.75,scrollWheelZoom:false,worldCopyJump:false,maxBounds:[[-85,-180],[85,180]],maxBoundsViscosity:1,preferCanvas:true});
  map.createPane("gnDetailedTiles").style.zIndex=450;map.getPane("gnDetailedTiles").style.pointerEvents="none";
  map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/">Natural Earth</a> · QGIS generalised boundaries');
  baseLayer=L.geoJSON(geography,{interactive:true,style:{color:"#9aaba2",weight:.65,fillColor:"#e9e9d8",fillOpacity:1},onEachFeature(f,l){if(f.properties?.name)l.bindTooltip(el("span",f.properties.name),{sticky:true})}}).addTo(map);
  layer=L.layerGroup().addTo(map);map.on("zoomend",drawMarkers);resetMap();$("gnStyle").disabled=false;mapStyle();
  mapPending=false;
 }catch{fallback("The built-in geographical basemap could not be loaded.")}
}
function update(){
 if(!state)return;
 const result=C.locate(state.articles,checked,registry);points=result.points;unmapped=result.unmapped;
 $("gnTotal").textContent=state.articles.length;
 $("gnLocated").textContent=result.mappedStories;
 $("gnUnlocated").textContent=unmapped.length;
 $("gnPointCount").textContent=points.length;
 $("gnUnmappedCount").textContent=unmapped.length;
 if(active){const a=state.articles.find(x=>x.url===active.article.url);active=a?points.find(p=>p.article.url===a.url&&p.place===active.place)||points.find(p=>p.article.url===a.url)||{article:a,place:a.place||"Global / location not established"}:null}
 groupRows=groupRows.filter(p=>state.articles.some(a=>a.url===p.article.url));
 const un=$("gnUnmappedList");un.replaceChildren();
 for(const a of unmapped){const p={article:a,place:a.place||"Global / location not established"};un.append(storyButton(p))}
 $("gnUnmapped").hidden=!unmapped.length;
 drawDetail();drawMarkers();
 if(loaded&&!map&&!mapPending&&!mapUnavailable)startMap();
}
window.CISGlobalNews={render(next){state=next;update()}};
$("gnReset").onclick=resetMap;$("gnRetry").onclick=startMap;$("gnStyle").onchange=mapStyle;
for(const [theme,color] of Object.entries(colors)){const n=el("span",theme),dot=el("i");dot.style.setProperty("--pin",color);n.prepend(dot);$("gnLegend").append(n)}
const get=async path=>{const r=await fetch(path,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error(path);return r.json()};
Promise.allSettled([get("news-locations.json"),get("global-news-places.json?v=3.2.2")]).then(([a,b])=>{
 if(a.status==="fulfilled")checked=a.value.locations||[];
 if(b.status==="fulfilled")registry=b.value;
 if(a.status!=="fulfilled"||b.status!=="fulfilled")$("gnDataStatus").textContent="Some location data could not be loaded. Remaining stories are still available below.";
 loaded=true;update();
});
if(window.ResizeObserver){resizeObserver=new ResizeObserver(()=>{if(map)map.invalidateSize({pan:false});else if(state)gridDraw()});resizeObserver.observe($("gnGrid"));resizeObserver.observe($("gnMap"))}
})();
