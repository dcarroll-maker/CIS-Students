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
 for(const h of root.querySelectorAll('.lesson-section>h2'))h.textContent=h.textContent.replace(/ · \d+ min$/,'');
};
})();
