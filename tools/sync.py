#!/usr/bin/env python3
# 같은 사실(가격·쪽수·곡 수·환불 기간·연습 개수)을 모든 페이지에 똑같이 맞춘다.
#   python3 tools/sync.py          고치기
#   python3 tools/sync.py --check  확인만 (다른 곳이 있으면 종료 코드 1)
# 기준은 tools/facts.json. 어느 한 페이지에서 가격·환불 기간을 바꾸면 그 새 값을 기준으로 삼아 나머지에 퍼뜨린다.
# 책 쪽수·곡 수·쪽 안내는 책이 기준(tools/book_facts.py), 연습 개수는 연습실이 기준.
import json,re,sys,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
CHECK='--check' in sys.argv
F=R/'tools/facts.json'
facts=json.loads(F.read_text('utf-8'));before=json.dumps(facts,sort_keys=True)
files=[p for p in sorted(R.rglob('*')) if p.suffix in('.html','.txt') and '.git' not in p.parts and p.name not in('robots.txt','README.txt')]
txt={p:p.read_text('utf-8') for p in files};orig=dict(txt)
problems=[]
PR=re.compile(r'(?<![\d,])(\d{2,3},000)원')
def num(s): return int(s.replace(',',''))
def adopt(name,old,new):
    new=sorted(set(new)-{old})
    if len(new)==1: print(f'{name}: {old} → {new[0]} (페이지에서 바뀐 값을 기준으로)');return new[0]
    if len(new)>1: problems.append(f'{name}: 서로 다른 새 값 {new}. tools/facts.json에 맞는 값을 적어 주세요')
    return old
# 1) 연습 개수·돌발 상황 개수는 연습실에서 센다
pr=txt[R/'practice/index.html'];OO=facts['oops']
facts['practices']=len(re.findall(r"\{id:'\w+',g:'",pr));facts['oops']=len(re.findall(r"\{k:'quiz'",pr))
# 2) 가격·환불 기간: 새 값 찾기
L,S=facts['price_list'],facts['price_sale'];nl,ns=set(),set()
for t in txt.values():
    for m in PR.finditer(t):
        v=num(m.group(1))
        if v not in(L,S): (nl if abs(v-L)<abs(v-S) else ns).add(v)
nL,nS=adopt('정가',L,nl),adopt('할인가',S,ns)
days=facts['refund_days'];RD=re.compile(r'(\d+)일 안에')
nD=adopt('환불 기간',days,{int(m.group(1)) for t in txt.values() for m in RD.finditer(t)})
facts.update(price_list=nL,price_sale=nS,refund_days=nD)
def price(m):
    v=num(m.group(1))
    return f"{(nL if v==nL or v==L or (v!=nS and v!=S and abs(v-L)<abs(v-S)) else nS):,}원"
if not problems:
    pct=round((1-nS/nL)*100);b=facts['book'];rest=b['pages']-(b['sample_pages']-1)
    for p in txt:
        t=PR.sub(price,txt[p]);t=RD.sub(f'{nD}일 안에',t)
        t=re.sub(r'\d+% 할인',f'{pct}% 할인',t)
        t=re.sub(r'("price":\s*")%d(")'%S,r'\g<1>%d\2'%nS,t)
        t=re.sub(r'나머지 \d+쪽',f'나머지 {rest}쪽',t)
        t=re.sub(r'(?<!나머지 )(?<!\d)\d{3}쪽',f"{b['pages']}쪽",t)
        t=re.sub(r'(샘플 |쪽 중 )\d+쪽',lambda m:f"{m.group(1)}{b['sample_pages']}쪽",t)
        t=re.sub(r'추천 \d+곡',f"추천 {b['songs']}곡",t)
        t=re.sub(r'연습 \d{2}개',f"연습 {facts['practices']}개",t)
        t=re.sub(r'상황 %d개'%OO,f"상황 {facts['oops']}개",t)
        if p==R/'practice/index.html':
            m=re.search(r'var GB=\{.*?\};',t)
            g=re.sub(r'(\w+):\[\d+,',lambda k:f"{k.group(1)}:[{b['guide_pages'][k.group(1)]}," if k.group(1) in b['guide_pages'] else k.group(0),m.group(0))
            t=t.replace(m.group(0),g)
        txt[p]=t
ch=[p for p in txt if txt[p]!=orig[p]]
fc=json.dumps(facts,sort_keys=True)!=before
for p in ch: print(('다름: ' if CHECK else '고침: ')+str(p.relative_to(R)))
for x in problems: print('확인 필요: '+x)
if not CHECK and not problems:
    for p in ch: p.write_text(txt[p],'utf-8')
    if fc: F.write_text(json.dumps(facts,ensure_ascii=False,indent=1)+'\n','utf-8')
if not ch and not problems: print('모든 페이지가 같아요')
sys.exit(1 if problems or (CHECK and ch) else 0)
