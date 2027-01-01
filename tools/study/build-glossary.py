"""Generate the shared glossary from existing course banks plus original definitions.
Run from any directory: python3 tools/study/build-glossary.py
"""
from pathlib import Path
import json,re,unicodedata
here=Path(__file__).resolve().parent
lessons=here.parent/'lessons'
def read(p): return json.loads(p.read_text(encoding='utf-8'))
units=read(here/'content.json')['units']
groups={u['id']:{'id':u['id'],'subject':u['subject'],'label':u['label'],'level':u['level'],'syllabus':True} for u in units}
groups.update({'g-concepts':{'id':'g-concepts','subject':'geography','label':'Geographical concepts and skills','level':'SL/HL','syllabus':False},'e-skills':{'id':'e-skills','subject':'ess','label':'Investigation and data skills','level':'SL/HL','syllabus':False}})
strands={s['id']:s for p in ['curriculum-geo.json','curriculum-ess.json'] for s in read(lessons/p)['strands']}
records={}
def norm(s):
    s=unicodedata.normalize('NFKD',s).casefold()
    return ''.join(c for c in s if c.isalnum())
def key(s):
    # Acronyms in parentheses are searchable variants, not different concepts.
    return norm(re.sub(r'\s*\([A-Z][A-Z0-9 /–-]{1,14}\)\s*$','',s))
def add(group,term,definition,source,strand=None,level=None,prefer=False):
    term=term.strip(); definition=definition.strip()
    if not term or not definition: raise ValueError((group,term,definition))
    base=groups[group]; level=level or base['level']
    if base['level']=='HL':level='HL'
    k=(group,key(term))
    if k not in records:records[k]={'id':group+'-'+key(term),'topic':group,'subject':base['subject'],'level':level,'term':term,'definition':definition,'strands':[],'sources':[],'aliases':[]}
    r=records[k]
    if prefer:
        if r['term']!=term and r['term'] not in r['aliases']:r['aliases'].append(r['term'])
        r.update(term=term,definition=definition)
    elif term!=r['term'] and term not in r['aliases']:r['aliases'].append(term)
    if r['level']=='HL' and level=='SL/HL' and base['level']!='HL':r['level']='SL/HL'
    if strand and strand not in r['strands']:r['strands'].append(strand)
    if source not in r['sources']:r['sources'].append(source)
for u in units:
    for t in u['terms']:add(u['id'],t['term'],t['definition'],'Course revision bank')
for u in read(here/'revision-content.json')['topics']:
    for t in u['terms']:add(u['id'],t['term'],t['definition'],'Extended revision bank')
for r in read(here/'strand-revision.json')['items']:
    add(r['topic'],r['term'],r['definition'],'Strand revision bank',level=r['level'])
for s in strands.values():
    add(s['topic'],s['term'],s['definition'],'Curriculum notes',s['id'],s['level'])
# Add school HL teaching pack vocabulary with precise subtopic labels.
sequence={l['period']:l for l in read(lessons/'ess-hl-sequence.json')['lessons']}
lens={'HL.a':'e-law','HL.b':'e-econ','HL.c':'e-eth'}
for r in read(lessons/'ess-hl-classroom-evidence.json')['records']:
    l=sequence[r['period']]; unit=l['unit']
    sid='e-'+unit.replace('.','-') if unit not in lens else None
    topic=lens.get(unit) or 'e-'+unit.split('.')[0]
    for line in r['terms']:
        t,d=line.split(' — ',1)
        add(topic,t,d,'ESS HL teaching pack',sid if sid in strands else None,'HL')
# Original additions use actual ESS subtopic identifiers; level labels denote revision scope,
# not a claim that the term appears verbatim at a particular level of the IB guide.
group=None; sid=None
hl_terms={'grosssecondaryproductivity','netsecondaryproductivity','nitrogenfixation','nitrification','denitrification','ammonification','assimilation'}
for line in (here/'glossary-supplement.txt').read_text(encoding='utf-8').splitlines():
    line=line.strip()
    if not line or line.startswith('#'):continue
    if line.startswith('['):
        h=line[1:-1]; sid=h if h in strands else None
        group=strands[h]['topic'] if sid else h
        assert group in groups, group
        continue
    term,definition=line.split('|',1)
    level='HL' if group in ['e-2'] and key(term) in hl_terms and sid in ['e-2-2','e-2-3'] else None
    add(group,term,definition,'Original glossary definition',sid,level,prefer=True)
# A few explicit acronym aliases not supplied as part of the title.
alias_map={'npp':['NPP','Net primary productivity'],'gpp':['GPP','Gross primary productivity'],'bod':['BOD','Biochemical oxygen demand'],'maximumsustainableyield':['MSY'],'netprimaryproductivity':['NPP'],'grossprimaryproductivity':['GPP'],'ecologicalfootprint':['EF'],'enviromentalvaluesystem':['EVS'],'environmentalvaluesystem':['EVS'],'demographictransitionmodel':['DTM'],'foreign direct investment':['FDI']}
for r in records.values():
    for a in alias_map.get(key(r['term']),[]):
        if a!=r['term'] and a not in r['aliases']:r['aliases'].append(a)
# Link aliases where existing course sources use the abbreviation as the primary title.
for group,short,long in [('e-2','NPP','Net primary productivity (NPP)'),('e-2','GPP','Gross primary productivity (GPP)'),('e-4','BOD','Biochemical oxygen demand (BOD)')]:
    a,b=(group,key(short)),(group,key(long))
    if a in records and b in records and a!=b:
        old=records.pop(a); target=records[b]
        for prop in ['strands','sources','aliases']:
            target[prop]=list(dict.fromkeys(target[prop]+old[prop]))
        if short not in target['aliases']:target['aliases'].append(short)
data={'version':'1.1.0','groups':list(groups.values()),'strands':[{'id':s['id'],'topic':s['topic'],'label':s['title']} for s in strands.values()],'entries':sorted(records.values(),key=lambda x:(x['subject'],x['term'].casefold(),x['topic']))}
# Additional published HL water terms, kept as a source-controlled supplement.
extra=read(here/'hl-water-glossary.json')+read(here/'sl-aquatic-glossary.json')+read(here/'sl-pollution-glossary.json')+read(here/'sl-soil-glossary.json')
known={r['id'] for r in data['entries']}
for r in extra:
    if r['id'] not in known:
        data['entries'].append(r)
        known.add(r['id'])
(here/'glossary.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
from collections import Counter
print(len(data['entries']), Counter(r['subject'] for r in data['entries']),Counter(r['level'] for r in data['entries']))
