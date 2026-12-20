"use strict";
(()=>{const tabs=document.querySelector(".cis-section-tabs");if(!tabs)return;
const initial=new URLSearchParams(location.search);
const type=document.body.dataset.section;
const current=()=>{const controls=type==="cases"?["curSubject","curTopic","curLevel"]:["subject","topic","level"];const read=(id,k)=>document.getElementById(id)?.value??initial.get(k)??"";const subject=read(controls[0],"subject"),topic=read(controls[1],"topic"),level=read(controls[2],"level");return {subject,topic,level}};
const config=[["lessons","Lessons","Study by syllabus topic","../lessons/learning.html"],["cases","Case studies","Evidence and application","../news/case-studies.html"],["terms","Key terms & definitions","Review and recall","../study/glossary.html"],["videos","Video library","Explainers and documentaries","../lessons/videos.html"],["news","Global News","Explore stories on a map","../news/"]];
for(const [id,title,desc,path] of config){const a=document.createElement("a"),small=document.createElement("small");a.textContent=title;small.textContent=desc;a.append(small);a.dataset.path=path;a.dataset.target=id;if(id===type)a.setAttribute("aria-current","page");tabs.append(a)}
function refresh(){const c=current(),params=new URLSearchParams();if(["geography","ess"].includes(c.subject))params.set("subject",c.subject);if(/^[ge]-[a-z0-9-]+$/.test(c.topic)&&!c.topic.endsWith("-skills"))params.set("topic",c.topic);if(["SL","HL","HL-only"].includes(c.level))params.set("level",c.level);for(const a of tabs.querySelectorAll("a")){const p=new URLSearchParams(params);if(a.dataset.target==="cases"&&p.get("level")==="HL-only")p.set("level","HL");a.href=a.dataset.path+(p.size?"?"+p:"")}}
refresh();document.addEventListener("change",refresh);tabs.addEventListener("pointerdown",refresh);tabs.addEventListener("focusin",refresh);window.addEventListener("pageshow",refresh);window.addEventListener("cis-learning-updated",refresh);setTimeout(refresh,1000);
})();
