"use strict";
(function(root){
const sources={
 "BBC News":["bbc.com","bbc.co.uk"],
 "UN Tourism":["untourism.int"], "NOAA":["noaa.gov"],
 "WMO":["wmo.int"], "IEA":["iea.org"], "UNHCR":["unhcr.org"], "IUCN":["iucn.org"],
 "The Guardian":["theguardian.com"],
 "UN News":["news.un.org"],
 "NASA Earth Observatory":["nasa.gov"],
 "Reuters":["reuters.com"],
 "Associated Press":["apnews.com"],
 "Al Jazeera":["aljazeera.com"],
 "The Conversation":["theconversation.com"],
 "WHO":["who.int"],
 "World Bank":["worldbank.org"],
 "IPCC":["ipcc.ch"],
 "USGS":["usgs.gov"],
 "UNEP":["unep.org"],
 "FAO":["fao.org"],
 "Mongabay":["mongabay.com"],
 "Carbon Brief":["carbonbrief.org"],
 "Grist":["grist.org"],
 "Inside Climate News":["insideclimatenews.org"],
 "Yale Environment 360":["e360.yale.edu"],
 "The New Humanitarian":["thenewhumanitarian.org"],
 "Dialogue Earth":["dialogue.earth"],
 "ScienceDaily":["sciencedaily.com"],
 "Our World in Data":["ourworldindata.org"],
 "NPR":["npr.org"],
 "Hong Kong Government":["info.gov.hk"], "Agência Brasil":["agenciabrasil.ebc.com.br"], "UNDP":["undp.org"], "Reef Authority":["gbrmpa.gov.au"], "UK Government":["gov.uk"], "Philippine News Agency":["pna.gov.ph"]
};
const preferred=["UN Tourism","NOAA","WMO","IEA","UNHCR","IUCN","Mongabay","Carbon Brief","Grist","Inside Climate News","Yale Environment 360","The New Humanitarian","Dialogue Earth","ScienceDaily","Our World in Data","The Conversation","Al Jazeera","Associated Press","NPR","UN News","NASA Earth Observatory","WHO","World Bank","IPCC","USGS","UNEP","FAO","UNDP","Reef Authority","UK Government","Philippine News Agency","Hong Kong Government","Agência Brasil"];
const access=s=>preferred.includes(s)?"preferred":"variable";
const accessLabel=s=>access(s)==="preferred"?"Normally free to read":"Access may vary / reading limits";
const presets={
 "g-pop":["population ageing","migration and refugees","fertility decline","demographic transition"],
 "g-climate":["climate adaptation","heatwaves","climate vulnerability","sea level rise"],
 "g-res":["energy security","critical minerals","food security","water scarcity"],
 "g-a":["river flooding","groundwater depletion","water management","dam construction"],
 "g-b":["coastal erosion","ocean acidification","sea level rise","sustainable fisheries"],
 "g-c":["Arctic sea ice","permafrost thaw","desertification","mountain glaciers"],
 "g-d":["earthquake preparedness","volcanic eruptions","tsunami risk","landslides"],
 "g-e":["overtourism","sustainable tourism","sport tourism","cruise tourism"],
 "g-f":["food insecurity","malnutrition","health inequalities","infectious disease"],
 "g-g":["urban heat islands","housing affordability","sustainable transport","urban flooding"],
 "g-power":["global supply chains","trade tariffs","foreign investment","digital divide"],
 "g-dev":["gender inequality","development aid","poverty reduction","indigenous rights"],
 "g-risk":["disaster resilience","supply chain disruption","climate risk","pandemic preparedness"],
 "e-1":["planetary boundaries","circular economy","environmental justice","ecological footprint"],
 "e-2":["ecosystem restoration","invasive species","pollinator decline","algal blooms"],
 "e-3":["biodiversity loss","species conservation","deforestation","protected areas"],
 "e-4":["water pollution","water scarcity","eutrophication","desalination"],
 "e-5":["soil degradation","sustainable agriculture","pesticides","desertification"],
 "e-6":["greenhouse gases","methane emissions","climate feedbacks","air pollution"],
 "e-7":["renewable energy","plastic pollution","critical minerals","recycling"],
 "e-8":["population growth","urban sustainability","urban heat","wastewater"],
 "e-law":["climate litigation","environmental regulation","conservation law","international environmental treaties"],
 "e-econ":["carbon pricing","ecosystem services","environmental externalities","fossil fuel subsidies"],
 "e-eth":["climate justice","indigenous rights","rights of nature","animal welfare"]
};
function terms(q){return (String(q||"").toLowerCase().match(/"[^"]+"|[^\s"]+/g)||[]).map(x=>x.replace(/^"|"$/g,"")).filter(Boolean)}
function matches(a,q,place){const t=[a.title,a.place,a.summary,a.source,a.brief?.evidence,a.brief?.process,...(Array.isArray(a.keywords)?a.keywords:[])].filter(Boolean).join(" ").toLowerCase();return [...terms(q),...terms(place)].every(w=>t.includes(w))}
function filter(articles,topics,options,now=Date.now()){
 const ids=new Set(topics.filter(t=>!options.subject||t.subject===options.subject).map(t=>t.id)),days=Number(options.days)||0;
 return articles.filter(a=>a.topics.some(id=>ids.has(id))&&(!options.topic||a.topics.includes(options.topic))&&(!options.source||a.source===options.source)&&(!options.kind||sourceKind(a.source)===options.kind)&&(!options.access||options.access!=="open"||access(a.source)==="preferred")&&matches(a,options.query,options.place)&&(!days||Date.parse(a.date)>=now-days*86400000)).sort((a,b)=>(options.access==="priority"&&!options.source?Number(access(b.source)==="preferred")-Number(access(a.source)==="preferred"):0)||Date.parse(b.date)-Date.parse(a.date));
}
function searchURL(q,place,topic,subject,group,days,now=new Date()){
 const domainGroups={journalism:["Mongabay","Carbon Brief","Grist","Inside Climate News","Yale Environment 360","The New Humanitarian","Dialogue Earth","Associated Press","Al Jazeera","The Conversation","NPR"],alljournalism:["BBC News","The Guardian","Reuters","Associated Press","Al Jazeera","The Conversation","Mongabay","Carbon Brief","Grist","Inside Climate News","Yale Environment 360","The New Humanitarian","Dialogue Earth","NPR"],evidence:["UN Tourism","NOAA","WMO","IEA","UNHCR","IUCN","UN News","NASA Earth Observatory","WHO","World Bank","IPCC","USGS","UNEP","FAO","Our World in Data","ScienceDaily"]};
 const groups=domainGroups[group]||[group];const domains=[...new Set(groups.flatMap(x=>sources[x]||[]))];if(!domains.length)return "";
 const clean=s=>String(s||"").replace(/[\r\n]/g," ").replace(/(?:^|\s)(?:site|after|before|inurl|intitle|filetype):[^\s]+/gi," ").trim().slice(0,160);
 const query=clean(q),location=clean(place),fallback=presets[topic]?.[0]||(subject==="ess"?"environment sustainability":subject==="geography"?"geography population climate resources":"environment global development");
 const topicContext=topic&&query&&presets[topic]? " ("+presets[topic].slice(0,3).map(x=>'"'+x+'"').join(" OR ")+")":"";
 const scope="("+domains.map(d=>"site:"+d).join(" OR ")+")";
 const date=Number(days)>0?" after:"+new Date(now.getTime()-Number(days)*86400000).toISOString().slice(0,10):"";
 const u=new URL("https://www.google.com/search");u.searchParams.set("q",[query||fallback,location,topicContext,scope].filter(Boolean).join(" ")+date);if(group==="journalism")u.searchParams.set("tbm","n");return u.href;
}
function safe(a,topics){try{const u=new URL(a.url),hosts=sources[a.source];return u.protocol==="https:"&&!u.username&&!u.password&&(!u.port||u.port==="443")&&hosts?.some(h=>u.hostname===h||u.hostname.endsWith("."+h))&&typeof a.title==="string"&&a.title.length>0&&a.title.length<=300&&Number.isFinite(Date.parse(a.date))&&Array.isArray(a.topics)&&a.topics.some(id=>topics.some(t=>t.id===id))}catch{return false}}
function collection(curated,feed,mode){if(mode==="curated")return curated;if(mode==="latest")return feed;const map=new Map();for(const a of [...feed,...curated])if(a&&typeof a.url==="string"){const old=map.get(a.url);map.set(a.url,old?{...old,...a,topics:[...new Set([...(old.topics||[]),...(a.topics||[])])]}:a)}return [...map.values()]}
const institutional=new Set(["UN Tourism","NOAA","WMO","IEA","UNHCR","IUCN","UN News","NASA Earth Observatory","WHO","World Bank","IPCC","USGS","UNEP","FAO","Our World in Data","UNDP","Reef Authority","UK Government","Hong Kong Government"]);
const specialist=new Set(["Mongabay","Carbon Brief","Grist","Inside Climate News","Yale Environment 360","The New Humanitarian","Dialogue Earth","ScienceDaily","The Conversation"]);
function sourceKind(source){return institutional.has(source)?"evidence":specialist.has(source)?"specialist":"news"}
function digest(rows,topics,subject="",now=Date.now(),max=6){
 const allowed=new Set(topics.filter(t=>!subject||t.subject===subject).map(t=>t.id)),seen=new Set(),counts=new Map(),covered=new Set(),out=[];
 const pool=rows.filter(a=>access(a.source)==="preferred"&&a.topics.some(id=>allowed.has(id))&&Date.parse(a.date)<=now+86400000&&Date.parse(a.date)>=now-30*86400000).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 while(out.length<max){let best=null,score=-Infinity;for(const a of pool){if(seen.has(a.url)||(counts.get(a.source)||0)>=2)continue;const novelty=a.topics.filter(id=>allowed.has(id)&&!covered.has(id)).length;const age=Math.max(0,(now-Date.parse(a.date))/86400000);const s=novelty*3+(counts.has(a.source)?0:4)+(a.curated?1:0)-age/5;if(s>score){best=a;score=s}}if(!best)break;out.push(best);seen.add(best.url);counts.set(best.source,(counts.get(best.source)||0)+1);best.topics.forEach(id=>covered.add(id))}
 return out;
}
const api={sources,preferred,access,accessLabel,sourceKind,digest,presets,terms,matches,filter,searchURL,safe,collection};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.CISNewsResearch=api;
})(typeof globalThis!=="undefined"?globalThis:this);

