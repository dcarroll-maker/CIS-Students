"""Build a small, attributed link index; never copy article bodies or images."""
import concurrent.futures, datetime as dt, email.utils, json, pathlib, re, sys, urllib.parse, urllib.request, xml.etree.ElementTree as ET
ROOT=pathlib.Path(__file__).resolve().parent
TOPICS=json.loads((ROOT/'topics.json').read_text())
FEEDS=json.loads((ROOT/'feeds.json').read_text())
NOW=dt.datetime.now(dt.timezone.utc)
def host_ok(url,hosts):
    try:
        p=urllib.parse.urlsplit(url)
        return p.scheme=='https' and not p.username and not p.password and p.port in (None,443) and any(p.hostname==h or p.hostname.endswith('.'+h) for h in hosts)
    except (ValueError,AttributeError): return False
def date(s):
    try: d=email.utils.parsedate_to_datetime(s)
    except (ValueError,TypeError):
        try: d=dt.datetime.fromisoformat(s.replace('Z','+00:00'))
        except (ValueError,AttributeError): return None
    return d.replace(tzinfo=d.tzinfo or dt.timezone.utc).astimezone(dt.timezone.utc)
def local(n): return n.tag.rsplit('}',1)[-1]
def field(n,names):
    for c in n:
        if local(c) in names:
            if local(c)=='link' and c.get('href'):
                if c.get('rel','alternate')=='alternate': return c.get('href')
            elif c.text: return c.text.strip()
    return ''
def tags(title):
    t=title.lower()
    return [a['id'] for a in TOPICS if re.search(r'\b(?:'+a['pattern']+r')',t,re.I)]
def canonical(url):
    p=urllib.parse.urlsplit(url)
    # Keep meaningful query parameters (some publishers use them as article IDs).
    pairs=urllib.parse.parse_qsl(p.query,keep_blank_values=True)
    pairs=[(k,v) for k,v in pairs if not k.lower().startswith('utm_') and k.lower() not in ('fbclid','gclid','mc_cid','mc_eid','cmpid','trk')]
    return urllib.parse.urlunsplit((p.scheme,p.netloc,p.path,urllib.parse.urlencode(pairs),''))
def parse(raw,source,hosts):
    if b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper(): raise ValueError('Unsafe XML')
    root=ET.fromstring(raw)
    if local(root) not in ('rss','feed','RDF'): raise ValueError('Not an RSS/Atom feed')
    rows=[]
    for n in root.iter():
        if local(n) not in ('item','entry'): continue
        title=' '.join(field(n,('title',)).split())
        url=field(n,('link',))
        d=date(field(n,('pubDate','published','date')) or field(n,('updated',)))
        if not title or len(title)>300 or not host_ok(url,hosts) or not d or d>NOW+dt.timedelta(hours=12) or d<NOW-dt.timedelta(days=180): continue
        if re.search(r'\b(obituary|crossword|quiz|horoscope|cartoon|letter to the editor|celebrity gossip)\b',title,re.I): continue
        matches=tags(title)
        if not matches: continue
        if re.search(r'/(?:tv-and-radio|film|music|books|fashion|artanddesign)/',urllib.parse.urlsplit(url).path): continue
        rows.append(dict(title=title,url=canonical(url),source=source,date=d.isoformat(),topics=matches))
    return rows
def collect(f):
    source,url,hosts=f
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'CIS educational news link index/1.0','Accept':'application/rss+xml, application/atom+xml, application/xml, text/xml'})
        with urllib.request.urlopen(req,timeout=15) as r:
            raw=r.read(2_000_001)
            if len(raw)>2_000_000: raise ValueError('Oversized feed')
        return source,url,parse(raw,source,hosts),True
    except Exception as e:
        print(source+': '+type(e).__name__+': '+str(e)[:120],file=sys.stderr)
        return source,url,[],False
def main(out):
    prev=json.loads(out.read_text()) if out.exists() else {'articles':[]}
    results=list(concurrent.futures.ThreadPoolExecutor(max_workers=5).map(collect,FEEDS))
    good=[r for r in results if r[3]]
    if not good: raise SystemExit('No feed retrieved; previous snapshot preserved')
    allowed={}
    for s,_,hs in FEEDS: allowed.setdefault(s,set()).update(hs)
    merged={}
    for a in prev.get('articles',[]):
        d=date(a.get('date',''))
        if d and NOW-dt.timedelta(days=180)<=d<=NOW+dt.timedelta(hours=12) and host_ok(a.get('url',''),allowed.get(a.get('source'),[])):
            merged[canonical(a['url'])]={**a,'url':canonical(a['url'])}
    for _,_,rows,_ in good:
        for a in rows: merged[a['url']]=a
    articles=sorted(merged.values(),key=lambda a:a['date'],reverse=True)[:2000]
    result={'schema':1,'updated':NOW.isoformat(),'sources':[{'name':s,'feed':u,'ok':ok,'count':len(rows)} for s,u,rows,ok in results],'articles':articles}
    out.parent.mkdir(parents=True,exist_ok=True)
    tmp=out.with_suffix(out.suffix+'.tmp')
    tmp.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    tmp.replace(out)
    print(f'{len(good)}/{len(results)} feeds retrieved; {len(articles)} matched links')
if __name__=='__main__': main(pathlib.Path(sys.argv[1]))
