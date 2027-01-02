/* V5.20.0: student-only presentation enhancement, preserving rendered content and handlers. */
(()=>{'use strict';
 window.CISESSLayoutEnabled=true;
 const prior=CISLesson.render;
 CISLesson.render=(root,lesson,opts)=>{
  prior(root,lesson,opts);
  if(lesson.subject!=='geography'||!document.body.dataset.geoClimate)return;
  const d=root.ownerDocument, make=(tag,cls,txt)=>{const e=d.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
  const aq=root.querySelector('#acquire>h2');if(aq)aq.textContent='Explore & explain · geographical knowledge';
  const bg=root.querySelector('#background'),header=bg?.querySelector(':scope > h2');
  if(!bg||!header)return;
  const existing=[...bg.children];
  const lead=existing.filter(n=>n.matches('p')&&/^(learning objective|learning intention|success criteria|inquiry questions?)\s*:?/i.test(n.textContent.trim()));
  for(const n of [...lead])if(/^inquiry questions?/i.test(n.textContent.trim())&&n.nextElementSibling?.matches('ul,ol'))lead.push(n.nextElementSibling);
  if(lead.length){const intro=make('div','cis-lesson-focus');header.after(intro);for(const n of existing.filter(n=>lead.includes(n))){if(/^learning (objective|intention)/i.test(n.textContent.trim()))n.classList.add('cis-learning-objective');intro.append(n)}}
  // Keep the most-used resources visible and retain every additional resource in an accessible disclosure.
  const pack=bg.querySelector('.water-resources'),grid=pack?.querySelector('.water-resource-grid');
  if(grid){const cards=[...grid.children];const chosen=[];for(const ids of [['student-notes','notes-pdf','student-notes-pdf'],['classroom-activities','activity-pack','worksheet','activities-pdf'],['student-notes-doc','notes-doc']]){const e=cards.find(n=>ids.includes(n.dataset.cisResourceId));if(e&&!chosen.includes(e))chosen.push(e)}
   if(!chosen.length){for(const pattern of [/student notes.*pdf/i,/classroom activities.*pdf|activity pack.*pdf|worksheet.*pdf/i,/student notes.*google doc/i]){const e=cards.find(n=>pattern.test(n.querySelector('a')?.textContent||'')&&!chosen.includes(n));if(e)chosen.push(e)}if(!chosen.length)chosen.push(...cards.slice(0,2));}
   const essentials=make('div','cis-essential-resources');for(const card of chosen)essentials.append(card);grid.before(essentials);
   if(grid.children.length){const details=make('details','cis-resource-disclosure');details.append(make('summary','',`All additional lesson resources (${grid.children.length})`));grid.before(details);details.append(grid)}else grid.remove();
   // One common instruction, instead of identical helper text under every preview button.
   const hints=[...pack.querySelectorAll('.resource small')].filter(n=>n.textContent.startsWith('Preview is optional.'));
   if(hints.length){const help=make('p','cis-resource-help',hints[0].textContent);pack.append(help);for(const h of hints)h.classList.add('cis-repeated-preview-hint')}
  }
  // Keep failed decorative cover thumbnails from displaying long broken-image labels.
  for(const img of bg.querySelectorAll('.ess-opening-card img,.notes-thumbnail img')){const fallback=()=>img.classList.add('cis-unavailable-thumb');img.addEventListener('error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback()}
  // Keep the introductory player accessible on demand, with an always-visible original source link.
  for(const panel of bg.querySelectorAll('.ess-video-panel')){const player=panel.querySelector('.ess-video-frame');if(player){const details=make('details','cis-video-disclosure');details.append(make('summary','','Play introductory video'));player.before(details);details.append(player)}}
  // Document preview is useful on demand, not a mandatory 340px blank frame in the opening.
  for(const panel of bg.querySelectorAll('.ess-document-panel')){const iframe=panel.querySelector('.ess-doc-frame');if(iframe){const details=make('details','cis-doc-disclosure');details.append(make('summary','','Read editable notes in the page'));iframe.before(details);details.append(iframe);const actions=panel.querySelector('.ess-activity-actions');if(actions)details.before(actions)}}
  // Worksheet previews are still individual full-size links; no nested scrollbox on mobile.
  for(const grid of root.querySelectorAll('.ess-preview-grid')){const details=make('details','cis-worksheet-disclosure');details.append(make('summary','',`Preview printable ${grid.children.length===1?'page':`pages (${grid.children.length})`}`));grid.before(details);details.append(grid)}
  // Preserve browser printing of the original worksheet preview pages.
  const printStates=new Map();window.addEventListener('beforeprint',()=>{for(const n of root.querySelectorAll('.cis-worksheet-disclosure')){printStates.set(n,n.open);n.open=true}});window.addEventListener('afterprint',()=>{for(const [n,wasOpen] of printStates)n.open=wasOpen;printStates.clear()});
  // Remove duplicate file-type suffix from displayed labels only (href and source unchanged).
  for(const a of root.querySelectorAll('.resource > a.resource-link'))a.textContent=a.textContent.replace(/(· (?:A4 PDF|Google Doc)) · (?:pdf|document)$/i,'$1');
  // Ensure a predictable visual navigation class without altering destination or original links.
  for(const nav of root.querySelectorAll('.jump,.water-jump'))nav.classList.add('cis-lesson-section-nav');
 };
})();

