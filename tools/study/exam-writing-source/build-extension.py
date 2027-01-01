import json, csv, re, collections, pathlib
from cases import CASES
P=pathlib.Path(__file__).resolve().parent; ROOT=P.parents[2]
base=json.loads((ROOT/'tools/study/exam-writing-catalogue.json').read_text()); records=[]; packs=[]; updates={}; case_map={c['id']:c for c in CASES}; names={x['topic']:x['topicName'] for x in base['records']}; subjects={'ess':'ess','geo':'geography'}
roles=['Claim / focus','Evidence and reasoning','Analysis / qualification','Synthesis / judgement']
# Complete, original, practice responses: question-specific prose, not generated from a generic essay template.
for prefix,subject in subjects.items():
 essays=list(csv.reader((P/f'{prefix}-essays.tsv').open(),delimiter='|')); compare=list(csv.reader((P/f'{prefix}-compare.tsv').open(),delimiter='|')); assert len(essays)==len(compare)
 for i,(row,co) in enumerate(zip(essays,compare),1):
  if prefix=='ess': topic,case,prompt,*parts,why=row; marks=9; paper='ess-2'; level='HL' if topic in ['e-law','e-econ','e-eth'] else 'SL/HL'
  else: topic,case,m,prompt,*parts,why=row; marks=int(m); paper='geo-3' if marks>10 else ('geo-2' if topic in ['g-pop','g-climate','g-res'] else 'geo-1'); level='HL' if paper=='geo-3' else 'SL/HL'
  assert len(parts) in (4,5) and len(co)==3 and min(map(len,parts))>70,(i,row)
  command='To what extent' if prompt.startswith('To what extent') else prompt.split()[0]; cs=case_map[case]; rid=f'v512-{prefix}-essay-{i:02}'; model='\n\n'.join(parts)
  lastrole='Synthesis / analytical link' if marks==12 else roles[3]; aroles=roles[:3]+(["Analysis / cross-scale synthesis"] if len(parts)==5 else [])+[lastrole]
  # The notes identify the specific skill, with the original paragraph intact for student annotation.
  notes=[f'Focus: {parts[0].split(". ")[0]}. Sets the scope of the answer and the relevant distinction.',f'Developed example: {parts[1].split(". ")[0]}. Notice how the argument is supported and linked to the question rather than left as a factual list.',f'Qualification: {parts[2].split(". ")[0]}. Adds a different process, condition or limitation to deepen analysis.',why]
  if len(parts)==5: notes.insert(3, "Extend the argument across scales: "+parts[3].split(". ")[0]+". Connect institutional choices and the distribution of effects.")
  if marks==12:notes[-1]=why+' This is an analytical synthesis; a forced evaluative judgement is not required for Part A.'
  versions=[dict(name='Limited',text=co[0],why=co[2].split(';')[0]),dict(name='Developing',text=co[1],why=co[2]),dict(name='Effective extract',text=parts[1]+'\n\n'+parts[-1],why='This extract develops an example and returns to the question. It is not the complete answer: the additional argument and qualification in the full model strengthen it.'),dict(name='Highly developed',text=model,why=why)]
  records.append(dict(id=rid,subject=subject,topic=topic,topicName=names[topic],level=level,paper=paper,prompt=prompt,category='model',marks=marks,command=command,difficulty='Challenge' if level=='HL' else 'Core',model=model,completeModel=True,annotations=[dict(role=r,text=p,why=n) for r,p,n in zip(aroles,parts,notes)],versions=versions,annotation=why,comparison=True,caseIds=[case],source=cs['source'],sourceNote=cs['publisher']+' · '+cs['date']+'. The source supports the case evidence; analysis and judgement are original teaching writing.',hints=['Identify the question’s focus and qualifier; select the relevant process or conceptual distinction.','Use a named example and explain how it supports the argument.','For analytical commands, synthesise mechanisms; for evaluation, weigh conditions and justify the judgement.'],checks=['The response directly addresses the specified command and qualifier.','Evidence is accurately attributed and linked to a developed mechanism.','The response distinguishes contrasting considerations or mechanisms.','The conclusion follows from the analysis; evaluation is used only when requested.'],origin='V5.12.0 original complete teaching response; illustrative, not an awarded IB script'))
# Individually authored short/structured questions, distinct from the extended and data collections.
for prefix,subject in subjects.items():
 for i,row in enumerate(csv.reader((P/f'{prefix}-short.tsv').open(),delimiter='|'),1):
  topic,*pairs=row;assert len(pairs)==6
  for j in range(2):
   prompt,model,why=pairs[j*3:j*3+3]; command=prompt.split()[0];level='HL' if topic in ['e-law','e-econ','e-eth','g-power','g-dev','g-risk'] else 'SL/HL';paper='ess-2' if prefix=='ess' else ('geo-3' if level=='HL' else 'geo-2' if topic in ['g-pop','g-climate','g-res'] else 'geo-1')
   records.append(dict(id=f'v512-{prefix}-short-{i:02}-{j+1}',subject=subject,topic=topic,topicName=names[topic],level=level,paper=paper,prompt=prompt,category='structured',marks=None if paper=='geo-3' else 2 if command in ('Define','Distinguish') else 3,command=command,difficulty='Core',model=model,annotations=[dict(role='Precise '+command.lower()+' response',text=model,why=why)],annotation=why,hints=['Focus on the specified distinction or mechanism; avoid unrelated detail.'],checks=[why,'Answer directly addresses the command term.'],origin='V5.12.0 original annotated structured response; illustrative skill drill'))
# Existing complete-format exemplars retained with their original text/annotations, distinguished from new authoring.
for x in base['records']:
 if x['category']=='model' and len(x['model'].split())>=130 and len(x['model'].split('\n\n'))>=3:
  pp=x['model'].split('\n\n'); aa=x.get('annotations') or []; bytext={a.get('text'):a.get('why') for a in aa}; update=[]
  for i,p in enumerate(pp):
   role='Claim / focus' if i==0 else 'Synthesis / analytical link' if i==len(pp)-1 and x.get('command') in ('Analyse','Explain') else 'Synthesis / judgement' if i==len(pp)-1 else 'Evidence and reasoning' if i==1 else 'Analysis / qualification'
   update.append(dict(role=role,text=p,why=bytext.get(p) or ('Read this paragraph against the question: '+x.get('annotation','identify the mechanism and relevant qualification.'))))
  updates[x['id']]=dict(completeModel=True,annotations=update,retainedModel=True)
# Case material stays grouped; a focused set shares the same source and coherent sequence.
for c in CASES:
 for prefix,subject in subjects.items():
  topic=c[prefix];
  if not topic: continue
  paper='ess-1' if prefix=='ess' else ('geo-2' if topic in ['g-pop','g-climate','g-res'] else 'geo-3' if topic in ['g-power','g-dev','g-risk'] else 'geo-1'); level='HL' if paper=='geo-3' else 'SL/HL'; ids=[]
  for i,(prompt,model) in enumerate(c['questions']):
   command=prompt.split()[0]; rid=f'v512-{prefix}-{c["id"]}-{i+1}';ids.append(rid)
   notes=[('Extract or calculate','Choose the correct values and units, show the calculation if needed and distinguish percentage points from percentage change.'),('Develop a mechanism','Use the source context, then explain the process. Do not treat a pattern or association as proof of causation.'),('Evaluate evidence / strategy','Weigh the benefits or scope of the evidence against the stated limitation and specify the information required for a justified decision.')][i]
   records.append(dict(id=rid,subject=subject,topic=topic,topicName=names[topic],level=level,paper=paper,prompt=prompt,category='data' if paper!='geo-3' else 'structured',marks=None if paper=='geo-3' else [2,4,6][i],command=command,difficulty=['Support','Core','Challenge'][i],model=model,annotations=[dict(role=notes[0],text=model,why=notes[1]+' '+c['limitation'])],caseIds=[c['id']],visualCase=c['id'],source=c['source'],sourceNote=c['limitation'],hints=[notes[1]],checks=['Use the relevant source values or context.','Follow the command term and distinguish observation from inference.','Check units and calculations' if i==0 else 'Develop the mechanism or qualification.'],origin=('HL evidence and analytical drill, not a Paper 3 visual-stimulus question' if paper=='geo-3' else 'Original source-based focused practice, not an official examination question')+' · '+c['publisher']+' · '+c['date']))
  packs.append(dict(id=f'v512-{prefix}-{c["id"]}-set',subject=subject,topic=topic,paper=paper,level=level,title=c['title']+' · source inquiry',ids=ids,origin='Coherent focused case practice; not a full mock paper.'))
# Existing short/data responses receive a command-specific reading scaffold, not an invented official examiner annotation.
command_notes={'Define':'Look for a precise concept and its distinguishing characteristic. Do not replace a definition with an example.','State':'Look for the specific answer; no unnecessary development.','Identify':'Locate or name the requested feature.','Describe':'Look for a clear pattern, relevant values/units, or spatial detail rather than causes.','Distinguish':'Locate the explicit difference between both terms.','Compare':'Look for matched comparisons using the same basis.','Contrast':'Identify the differences on a matched basis.','Explain':'Trace the causal relationship: mechanism → outcome. Check whether each step answers the question.','Analyse':'Identify the relationships, spatial variation or mechanisms, not just a description.','Evaluate':'Identify the criteria, limitations and justified conclusion.','Discuss':'Identify competing perspectives and how they relate to the exact question.','Calculate':'Check the selected values, equation, working, sign and units.','Draw':'Check labels, scale or spatial/spatial-process relationships appropriate to the sketch.','Plot':'Check axes, units, scale and correctly placed values.'}
for x in base['records']:
 if x['category'] in ('structured','data') and x.get('model'):
  note=command_notes.get(x.get('command'),'Check the command and use the exact focus of the question. Identify where the answer develops relevant knowledge or interpretation.')
  updates.setdefault(x['id'],{})['readingGuide']=note+' Read the existing model alongside its self-check; this is a formative reading scaffold, not independent source moderation.'
# Existing CER prompts receive a specific comparison target based on their supplied claim/evidence/reasoning/link; all material preserved.
for x in base['records']:
 if x['category']=='cer' and x.get('cer'):
  c=x['cer'];updates.setdefault(x['id'],{})['cerReview']={'weak':x.get('versions',[{}])[0].get('text') if x.get('versions') else c.get('claim','')+' This is important.', 'target':'Identify which of the supplied evidence and reasoning elements is missing. Build an explanation linking '+c.get('evidence','relevant evidence')+' to the claim; qualify the inference where needed.'}
# Broad curriculum audit: explicit exact strand IDs only when record origin actually supplies them; topic mapping is not a verified point mapping.
all_recs=base['records']+records
coverage=[]
for prefix,subject in subjects.items():
 curriculum=json.loads((ROOT/f'tools/lessons/curriculum-{prefix}.json').read_text())
 for strand in curriculum['strands']:
  direct=[x for x in all_recs if x['subject']==subject and (x.get('strandId')==strand['id'] or strand['id'] in x.get('strandIds',[]) or re.search(r'(?<![a-z0-9])'+re.escape(strand['id'])+r'(?![0-9])',x['id'])) and x.get('topic')==strand['topic']]
  topic_count=sum(x['subject']==subject and x['topic']==strand['topic'] for x in all_recs)
  coverage.append(dict(subject=subject,topic=strand['topic'],strand=strand['id'],title=strand['title'],level=strand.get('level','SL/HL'),explicitResourceIds=[x['id'] for x in direct],topicCount=topic_count,status='Explicit strand identifier present; academic alignment not independently moderated' if direct else 'Broad topic coverage only; precise understanding mapping requires review'))
# Public study content only; case dataset references use original publisher URLs.
output=dict(version='5.12.0',records=records,packs=packs,cases=CASES,updates=updates,coverage=coverage)
(ROOT/'tools/study/exam-writing-extension.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':')))
print('New',len(records),'packs',len(packs),'updates',len(updates),'cases',len(CASES),'coverage',len(coverage));print('New models',collections.Counter(x['subject'] for x in records if x.get('completeModel')))
