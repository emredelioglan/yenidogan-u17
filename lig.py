import sys,re,html,json,hashlib,subprocess,datetime
U='https://sistem.tffankara.org/home/puanfikstur?sezon=20&lig=1164&grup=1320'
s=subprocess.run(['curl','-sSL','-m','60','--retry','3','-A','Mozilla/5.0',U],capture_output=True,check=True).stdout.decode('utf8')
AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
def tx(x):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',x)).split())
def tc(x):
    lo=x.replace('I','ı').replace('İ','i').lower()
    return re.sub(r'[^\W\d_]+',lambda m:{'i':'İ','ı':'I'}.get(m[0][0],m[0][0].upper())+m[0][1:],lo)
def g(p,x):
    m=re.search(p,x,re.S);return tx(m[1]) if m else ''
T=[]
for r in re.findall(r'<tr id="takimrow.*?</tr>',s,re.S):
    c=lambda k:g(r'team-standings__'+k+r'">(.*?)</td>',r)
    T.append(dict(team=tc(g(r'team-meta__name">(.*?)</h6>',r)),**{k:int(c(v)) for k,v in dict(pos='pos',o='played',g='win',b='drawn',m='lose',a='goals-for',y='goals-against',av='goals-diff',p='total-points').items()}))
F=[];O=[]
for w,b in re.findall(r'id="machafta-(\d+)"(.*?)(?=id="machafta-|\Z)',s,re.S):
    for li in re.findall(r'<li class="widget-results__item">(.*?)</li>',b,re.S):
        h,a=[tc(tx(x)) for x in re.findall(r'team-name">(.*?)</h5>',li,re.S)]
        d=re.match(r'(\d+) (\S+) (\d{4})',g(r'results__title">(.*?)</div>',li))
        date=f'{d[3]}-{AY.index(d[2])+1:02}-{int(d[1]):02}' if d else ''
        v=[tx(x) for x in re.findall(r'<span>(.*?)</span>',li.split('results__venue')[1],re.S)]
        t=re.search(r'\d\d:\d\d',v[-1]);stad='' if 'BELİRSİZ' in v[0] else tc(v[0])
        x,y=[tx(q) for q in re.findall(r'score-(?:winner|loser)">(.*?)</span>',li,re.S)]
        if 'Yenidoğanspor' in (h,a):
            ev=h=='Yenidoğanspor'
            F.append(dict(week=int(w),opponent=a if ev else h,venue='İç saha' if ev else 'Deplasman',date=date,time=t[0] if t else '',stad=stad,gf=x if ev else y,ga=y if ev else x))
        elif x and y:O.append(f'{w}. hafta: {h} {x}-{y} {a}')
assert len(T)==8 and len(F)==14,(len(T),len(F))
R={}
def add(t,p,q):
    r=R.setdefault(t,[0,0,0]);r[0]+=1;r[1]+=p;r[2]+=q
for f in F:
    if f['gf']:add('Yenidoğanspor',int(f['gf']),int(f['ga']));add(f['opponent'],int(f['ga']),int(f['gf']))
for q in O:
    m=re.match(r'\d+\. hafta: (.*) (\d+)-(\d+) (.*)',q);add(m[1],int(m[2]),int(m[3]));add(m[4],int(m[3]),int(m[2]))
bad=[t['team'] for t in T if R.get(t['team'],[0,0,0])!=[t['o'],t['a'],t['y']]]
if bad:print('UYARI: sonuçlar puan tablosuyla uyuşmuyor:',bad,file=sys.stderr)
core=dict(standings=T,fixtures=F,others=O)
core['hash']=hashlib.sha1(json.dumps(core,sort_keys=True).encode()).hexdigest()[:12]
core['checkedAt']=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
print(json.dumps(core,ensure_ascii=False))
