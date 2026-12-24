#!/usr/bin/env python3
# 새 가이드북 PDF에서 쪽수·곡 수·쪽 안내를 읽어 tools/facts.json 에 적는다. 그다음 sync.py 를 돌리면 모든 페이지가 따라 바뀐다.
#   python3 tools/book_facts.py 가이드북.pdf
import sys,json,pathlib
from pypdf import PdfReader
F=pathlib.Path(__file__).resolve().parent/'facts.json';f=json.loads(F.read_text('utf-8'));b=f['book']
r=PdfReader(sys.argv[1]);T=[(p.extract_text() or '').replace(' ','').replace('\n','') for p in r.pages]
b['pages']=len(T);miss=[]
for k,a in b['anchors'].items():
    h=[i+1 for i,t in enumerate(T) if i>=5 and a.replace(' ','') in t]
    if h: b['guide_pages'][k]=h[0]
    else: miss.append(k)
s=sum(1 for p in r.pages for a in (p.get('/Annots') or []) if 'youtube.com/results' in str(a.get_object().get('/A',{}).get('/URI','')))
if s: b['songs']=s
F.write_text(json.dumps(f,ensure_ascii=False,indent=1)+'\n','utf-8')
print('쪽수',b['pages'],'곡',b['songs'],'쪽 안내',b['guide_pages']);print('못 찾은 제목(직접 확인):',miss)
