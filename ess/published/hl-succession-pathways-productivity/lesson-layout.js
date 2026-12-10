(function(){'use strict';
const decorate=function decorate(root,lesson){
 const d=root.ownerDocument,make=(tag,cls)=>{const e=d.createElement(tag);if(cls)e.className=cls;return e};
 const resourceMap=new Map(lesson.resources.map(r=>[r.url,r]));
 const photoNodes=new Set();
 for(const section of Array.from(root.querySelectorAll(":scope > .lesson-section"))){
  if(section.id==="notes"){
   const note=lesson.resources.find(r=>r.section==="notes"&&r.type==="document"&&r.approved);
   if(note){const heading=section.firstElementChild;const a=make("a","notes-button");a.href=note.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Open student revision notes in Google Docs";section.replaceChildren(heading,a)}
   continue;
  }
  for(const heading of section.querySelectorAll(":scope > h3")){
   if(/^Activity \d|^Starter|^Explain —|^HL extension|^Case study|^Challenge|^The fire trap|^International-mindedness|^Watch and observe/.test(heading.textContent))heading.classList.add("stage-heading");
  }
  for(const node of Array.from(section.children)){
   if(!node.classList.contains("resource"))continue;
   const links=Array.from(node.querySelectorAll(":scope > a"));
   const r=links.map(a=>resourceMap.get(a.href)).find(Boolean);
   if(!r)continue;
   const image=node.querySelector(":scope > img");
   if(image&&["image","diagram","graph","map"].includes(r.type)){
    const a=make("a","visual-image-link");a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","View full-size: "+r.title);a.append(image);
    const caption=make("a","visual-caption");caption.href=r.url;caption.target="_blank";caption.rel="noopener noreferrer";caption.textContent=r.title;
    node.replaceChildren(a,caption);
    if(r.type==="image"){node.classList.add("photo-card");photoNodes.add(node)}
    else{node.classList.add("diagram-card");const source=make("small","visual-credit");source.textContent=r.source;node.append(source)}
   }else if(r.id==="sim"){
    const a=make("a","activity-link");a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Open productivity simulator in a new tab";
    node.replaceChildren(a);
    node.classList.add("sim-card");
   }
  }
  let run=[];
  const flush=()=>{if(!run.length)return;const grid=make("div","photo-grid"+(run.length===1?" photo-grid-single":run.length===3?" photo-grid-three":""));run[0].before(grid);for(const card of run)grid.append(card);run=[]};
  for(const node of Array.from(section.children)){if(photoNodes.has(node))run.push(node);else flush()}flush();
 }
 // Navigation follows the actual sections, keeping other course pages untouched.
 const toc=make("nav","lesson-jump");toc.setAttribute("aria-label","Jump to lesson section");
 for(const [id,label] of [["starter","Starter"],["acquire","Explore & explain"],["apply","Apply"],["plenary","Review"],["exam","Exam practice"],["homework","Homework"],["notes","Notes"]]){const a=make("a");a.href="#"+id;a.textContent=label;toc.append(a)}
 const title=root.querySelector(":scope > h1");if(title)title.after(toc);
};
const original=window.CISLesson.render;
window.CISLesson.render=function(root,lesson,opts){original(root,lesson,opts);if(lesson.id==='hl-succession-pathways-productivity')decorate(root,lesson)};
})();
