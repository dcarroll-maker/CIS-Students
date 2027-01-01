(function(){
"use strict";
const m=window.CISESSUpgradeData;if(!m||!window.CISLesson)return;
const original=CISLesson.render;
CISLesson.render=function(root,lesson,opts){
 original(root,lesson,opts);
 const d=root.ownerDocument,el=(tag,txt,cls)=>{const n=d.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
 const link=(txt,url,cls)=>{const a=el('a',txt,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const image=(src,alt)=>{const i=el('img');i.src=src;i.alt=alt;i.loading='lazy';return i};
 const card=(title,desc,href,src,alt)=>{const a=link(undefined,href,'ess-opening-card');a.append(image(src,alt));const c=el('div');c.append(el('h3',title),el('p',desc));a.append(c);return a};
 const resources=el('div',undefined,'ess-opening-grid');
 resources.append(card('Textbook reading','Oxford 2024 • Topic '+m.topic+' • printed pp. '+m.pages,'https://witrapublishinggroup.com/wp-content/uploads/2024/01/Oxford_Resources_for_IB_2024_catalogue.pdf#page=17','https://cdn11.bigcommerce.com/s-zkx5lhzlf8/images/stencil/1500x1500/products/2222048/8639216/9781382044011__55828.1743229175.jpg?c=1','Oxford Environmental Systems and Societies Course Companion cover'));
 resources.append(card('Mr Kremer · video review','Topic '+m.topic+' • opens at the relevant chapter','https://www.youtube.com/watch?v='+m.video+'&t='+m.videoStart+'s','https://i.ytimg.com/vi/'+m.video+'/hqdefault.jpg','Mr Kremer ESS video thumbnail'));
 const background=root.querySelector('#background'), existing=root.querySelector('.resource-card');
 if(lesson.id==='hl-succession-pathways-productivity'){
  const notes=root.querySelector('#notes'),oldHeader=[...background.querySelectorAll('h3')].find(h=>h.textContent.trim()==='Key terms');if(oldHeader){const table=oldHeader.nextElementSibling;if(table?.tagName==='TABLE')table.remove();oldHeader.remove();}
  const heading=el('h3','Seven key terms'),table=el('table'),head=el('thead'),row=el('tr');row.append(el('th','Term'),el('th','Meaning'));head.append(row);table.append(head);const tbody=el('tbody');for(const [term,meaning] of m.terms){const tr=el('tr');tr.append(el('td',term),el('td',meaning));tbody.append(tr)}table.append(tbody);notes.querySelector('h2').after(heading,table);
 }

 const url=id=>lesson.resources.find(x=>x.id===id)?.url;
 const notes=m.notesPdf||url('notes-pdf');
 if(existing){
 const thumb=existing.querySelector('.notes-thumbnail img')||existing.querySelector('img');if(thumb){thumb.src=m.notesPreview;thumb.alt='Actual first page of CIS lesson notes'}
 const links=existing.querySelectorAll('.resource-links a');for(const a of links)if(/worksheet|card sort|activit/i.test(a.textContent)&&m.word){a.href=m.word;a.textContent=/card sort/i.test(a.textContent)?'Group card sort · Word':'Editable activities · Word'}
 existing.before(resources);
 }else{
 background?.querySelector('h2')?.after(resources);
 if(notes){const n=card('Student notes','CIS lesson notes · print-ready PDF',notes,m.notesPreview,'Actual first page of student notes');resources.append(n)}
 const list=el('div',undefined,'ess-activity-actions');if(m.notesDoc)list.append(link('Editable student notes',m.notesDoc));if(m.word)list.append(link('Download editable Word activities',m.word));if(list.children.length)resources.after(list);
 }
 if(m.teacher){const mark=root.querySelector('#markscheme');if(mark)mark.append(link('Private teacher guide and markscheme',m.teacher));}
 const txt=el('p','Use your licensed textbook for the reading; the cover links to the publisher’s catalogue.','ess-reading-help');resources.after(txt);
 for(const id of ['notes-doc','notes-pdf','worksheet','cards'])if(existing||notes)root.querySelector('[data-cis-resource-id="'+id+'"]')?.remove();
 for(const [stage,pages] of Object.entries(m.activityPages)){
 const section=root.querySelector('#'+stage);if(!section||!pages.length)continue;
 const panel=el('div',undefined,'ess-activity-preview');
 panel.append(el('h3','Paper activity'),el('p','Devices closed: work on the printed page(s) shown below. Use the instructions above.'));
 const actions=el('div',undefined,'ess-activity-actions');
 if(m.word){const id=m.word.match(/\/d\/([^/]+)/)?.[1];actions.append(link('Download editable Word pack',id?'https://drive.google.com/uc?export=download&id='+id:m.word));}
 const print=el('button','Print these pages');print.type='button';print.onclick=()=>{const popup=window.open('','_blank');if(!popup)return;const doc=popup.document;doc.title='Print activity';const style=doc.createElement('style');style.textContent='@page{size:A4;margin:0}body{margin:0}img{display:block;width:100%;break-after:page;object-fit:contain;max-height:297mm}img:last-child{break-after:auto}';doc.head.append(style);let loaded=[];for(const p of pages){const i=doc.createElement('img');loaded.push(new Promise(r=>{i.onload=r;i.onerror=r}));i.src=new URL(p,location.href);doc.body.append(i)}Promise.all(loaded).then(()=>{popup.focus();popup.print()})};actions.append(print);panel.append(actions);
 const grid=el('div',undefined,'ess-preview-grid');for(const p of pages){const a=link(undefined,p);a.append(image(p,'Printable activity page '+p.match(/(\d+)\.jpg/)[1]));grid.append(a)}panel.append(grid);section.append(panel);
 }
 function check(stage,title,question,answer){const section=root.querySelector('#'+stage);if(!section)return;const box=el('aside',undefined,'ess-skill-check');box.append(el('h3',title),el('p',question));const details=el('details');details.append(el('summary','Reveal answer'),el('p',answer));box.append(details);section.append(box)}
 check('notes','Knowledge check','Without looking at the definitions, explain '+m.terms[5][0]+' in your own words. Then correct one common misconception about this topic.',m.terms[5][0]+': '+m.terms[5][1]+' '+m.mis);
 check('apply','Individual skills check',m.skill,m.answer);
 if(['energy-transfer-efficiency','hl-succession-pathways-productivity'].includes(lesson.id)){
  const energy=lesson.id==='energy-transfer-efficiency';
  check('starter','Diagnostic retrieval',energy?'On your mini-whiteboard: distinguish a producer from a consumer and name one way energy leaves a trophic level.':'On your mini-whiteboard: distinguish primary from secondary succession and give one factor controlling establishment.',energy?'Producers make organic matter from inorganic sources; consumers obtain it from other organisms. Energy is transferred to heat during respiration or enters detritus in waste.':'Primary succession begins without developed soil; secondary succession retains soil or other biological legacies. Water availability, substrate, climate and disturbance affect establishment.');
  check('acquire','Hinge question',energy?'A pyramid of biomass is inverted. Does this mean energy transfer between trophic levels exceeds 100%? Explain.':'If NCP is near zero, has photosynthesis stopped? Explain.',energy?'No. Biomass is a stock at a point in time; productivity is a rate. Fast producer turnover can sustain consumers despite low standing biomass.':'No. NCP is GPP minus the respiration of producers and consumers; if these rates are similar NCP is near zero even with substantial photosynthesis.');
  check('plenary','Exit check',energy?'Explain two reasons why the next trophic level has lower productivity.':'Explain why a grassland may persist without becoming woodland, using one feedback.',energy?'Not all production is eaten or assimilated; respiration dissipates heat. Waste and dead biomass enter detrital pathways.':'Repeated fires favour grasses and suppress woody recruitment; flammable grass increases fire probability, sustaining that state.');
  const support=el('aside',undefined,'ess-skill-check');support.append(el('h3','Differentiated inquiry'),el('p',energy?'Support: sketch the energy pathway and use the worked fraction. Core: calculate transfer efficiency and explain losses with two distinct mechanisms. Challenge: compare an inverted biomass pyramid with a productivity pyramid, then evaluate the model’s limitations.':'Support: label the partially completed pathway and substitute values into NCP = GPP – R. Core: calculate NCP and explain the Hong Kong fire trap. Challenge: assess the strength of the observational evidence and evaluate alternative management strategies.'));root.querySelector('#acquire')?.append(support);
 }

 for(const h of root.querySelectorAll('.lesson-section>h2'))h.textContent=h.textContent.replace(/ · \d+ min$/,'');
};
})();
