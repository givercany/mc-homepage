#!/usr/bin/env python3
"""practice/learn.js 검사: 매주 새로 배운 내용이 고객 화면에 나가기 전에 반드시 통과해야 해요.
  python3 tools/learn_check.py            # 형식, 문장, 근거, 진행 기준 검사
  python3 tools/learn_check.py 이전파일    # 한 주에 바꾼 양이 정해진 만큼인지도 검사"""
import json,re,sys,pathlib,datetime
R=pathlib.Path(__file__).resolve().parent.parent
bad=[]
def e(m):bad.append(m)
def load(p):
    t=pathlib.Path(p).read_text(encoding='utf-8');return json.loads(t[t.index('window.LEARN=')+13:].strip().rstrip(';'))
D=load(R/'practice/learn.js');H=(R/'practice/index.html').read_text(encoding='utf-8');S3=(R/'practice/scene3d.js').read_text(encoding='utf-8')
scenes=set(re.findall(r'(?:^|;)S\.(\w+)=',S3,re.M));base=set(re.findall(r"^\{id:'(\w+)'",H,re.M));icons=set(re.findall(r"^ ?(?:var I=\{)?\s*(\w+):ic\(",H,re.M))|set(re.findall(r",(\w+):ic\(",H))
keys=set(re.findall(r"key:'(\w+)'",H))
MAX=dict(worries=8,quiz=24,extra=4,more=12,ask=200)          # 계속 쌓지 않아요
WEEK=dict(why=3,more=2,worries=1,quiz=2,extra=1,ask=8)      # 한 주에 새로 넣거나 바꾸는 양
NO=[('길 위','버진로드 위'),('길 한가운데','버진로드 가운데'),('트렌드','고객 앱에는 넣지 않기로 함'),('뉴스','고객 앱에는 넣지 않기로 함'),('올인원','비공개 자료'),('완치','의학 표현 금지'),('치료','의학 표현 금지'),('무조건 효과','과장 금지'),('100%','과장 금지'),('증명됐','과장 금지'),('포기하지 마','뻔한 문구 금지'),('후기를 남','후기 부탁 금지'),('할인','가격은 facts.json만')]
def text(o):
    if isinstance(o,str):yield o
    elif isinstance(o,list):
        for x in o:yield from text(x)
    elif isinstance(o,dict):
        for k,x in o.items():
            if k not in('u','from','on','id','ic','sc','k','e','tag','to','go'):yield from text(x)
for s in text({k:v for k,v in D.items() if k!='updated'}):
    for w,why in NO:
        if w in s:e(f'"{w}" 쓰면 안 돼요 ({why}): {s[:50]}')
    if re.search(r'[A-Za-z]{3,}',s) and s not in scenes|icons|{'do'} and not re.fullmatch(r'L\d+',s):e(f'영어가 있어요: {s[:50]}')
    if re.search(r'(신랑|신부|두 분|우리).{0,8}박수를 (쳐요|칩니다|치세요)',s):e(f'신랑·신부는 박수를 치지 않아요: {s[:50]}')
    if re.search(r'걸으면서.{0,6}인사(해요|하세요)',s):e(f'인사는 걸음을 멈추고 해요: {s[:50]}')
    for n in re.findall(r'(\d+)초[^,.]{0,6}(?:마시|들이)',s):
        if n!='4':e(f'마시는 숨은 4초예요: {s[:50]}')
    for n in re.findall(r'(\d+)초[^,.]{0,8}내쉬',s):
        if n!='6':e(f'내쉬는 숨은 6초예요: {s[:50]}')
def src(y,n):
    if not all(y.get(k) for k in('t','s','u')):return e(f'{n}: 문장(t), 출처(s), 논문 번호(u)가 모두 있어야 해요')
    if not re.fullmatch(r'10\.\d{4,9}/\S+',y['u']):e(f'{n}: 논문 번호(DOI) 모양이 아니에요: {y["u"]}')
    if not re.search(r'(19|20)\d\d$',y['s']):e(f'{n}: 출처 끝에 연도가 있어야 해요')
    if len(y['t'])>80:e(f'{n}: 근거 문장이 길어요({len(y["t"])}자, 80자까지)')
def step(s,sc,n):
    if s.get('k')!='do':return e(f'{n}: 새 연습은 k가 do여야 해요')
    if len(s['t'])>18:e(f'{n}: 제목이 길어요({len(s["t"])}자): {s["t"]}')
    if len(s['why'])>48:e(f'{n}: 이유가 길어요({len(s["why"])}자)')
    if len(s['how'])!=3:e(f'{n}: 동작은 3개여야 해요')
    if len(sc)!=len(s['how']):e(f'{n}: 그림 수가 동작 수와 달라요')
    for x in sc:
        if x not in scenes:e(f'{n}: 없는 3D 장면이에요: {x}')
    for h in s['how']:
        if len(h)!=4:e(f'{n}: 동작마다 [할 일, 아이콘, 잘하고 있는 기준, 짧은 이름]이 있어야 해요');continue
        if h[0].count('\n')!=1 or max(map(len,h[0].split('\n')))>20:e(f'{n}: 할 일은 두 줄, 한 줄 20자까지: {h[0]!r}')
        if h[1] not in icons:e(f'{n}: 없는 아이콘이에요: {h[1]}')
        if len(h[2])>28 or len(h[3])>6:e(f'{n}: 기준은 28자, 짧은 이름은 6자까지: {h[2]} / {h[3]}')
ids=base|{w['id'] for w in D['worries']}
for k,y in D['why'].items():
    if k not in ids:e(f'why: 없는 연습이에요: {k}')
    src(y,'why.'+k)
for i,y in enumerate(D.get('more',[])):src(y,f'more[{i}]')
for x in D.get('extra',[]):
    if x['to'] not in base:e(f'extra: 없는 연습이에요: {x["to"]}')
    step(x['step'],x['sc'],'extra.'+x['to'])
for k in D.get('check',{}):
    if k not in keys:e(f'check: 없는 목록이에요: {k}')
seen=set()
for w in D['worries']:
    n=w['id']
    if not re.fullmatch(r'x_[a-z]+',n) or n in seen or n in base:e(f'{n}: 이름은 x_로 시작하고 겹치지 않아야 해요')
    seen.add(n)
    for k in('on','g','q','tag','ic','c','s','plan','meta','end','endx','mc','ask','steps','sc','from'):
        if k not in w:e(f'{n}: {k}가 없어요')
    if bad and any(n+': ' in b and '없어요' in b for b in bad):continue
    try:datetime.date.fromisoformat(w['on'])
    except ValueError:e(f'{n}: 날짜 모양이 달라요')
    if not 0<=w['g']<=5 or w['ic'] not in icons:e(f'{n}: 묶음(g 0~5)이나 아이콘이 틀려요')
    if len(w['q'])>24 or not w['q'].endswith('요') and not w['q'].endswith('?'):e(f'{n}: 걱정은 고객 말투로 24자까지: {w["q"]}')
    if n not in D['why']:e(f'{n}: 근거(why)가 없어요')
    if not w['from'] or not all(u.startswith('https://') for u in w['from']):e(f'{n}: 고객 고민을 확인한 곳(from)이 있어야 해요')
    if not 2<=len(w['steps'])<=3 or len(w['steps'])!=len(w['sc'])!=0 and len(w['plan'])!=len(w['steps']):e(f'{n}: 단계 2~3개, 그림과 목록 수가 같아야 해요')
    for i,(s,c) in enumerate(zip(w['steps'],w['sc'])):step(s,c,f'{n}[{i}]')
for q in D.get('quiz',[]):
    if len(q)!=6 or len(q[1])!=3 or q[2] not in(0,1,2) or not re.fullmatch(r'L\d+',str(q[4])) or q[5] not in scenes:e(f'quiz 모양이 틀려요: {q[0]}')
    elif len(q[0])>28 or max(map(len,q[1]))>18:e(f'quiz: 문제 28자, 보기 18자까지: {q[0]}')
aq=set();ONE=('밥','먹','굽','밟','술','땀','쉰','춤')   # 한 글자는 낱말 첫머리에서만 찾아서 이것만 괜찮아요
for a in D.get('ask',[]):                             # 걱정 묻기: 적으면 바로 나오는 답
    n='ask '+a.get('q','?')
    if not all(k in a for k in('q','k','a','go','sc')):e(f'{n}: q, k, a, go, sc가 모두 있어야 해요');continue
    if a['q'] in aq:e(f'{n}: 같은 질문이 또 있어요')
    aq.add(a['q'])
    if len(a['q'])>20 or not re.search(r'요\??$',a['q']):e(f'{n}: 질문은 고객 말투로 20자까지')
    if not 12<=len(a['a'])<=90:e(f'{n}: 답은 90자까지 (지금 {len(a["a"])}자)')
    if not a['k'] or any(len(k.replace(' ',''))<2 for k in a['k'] if k not in ONE):e(f'{n}: 찾는 말은 두 글자부터')
    if a['go'] not in ids|{'','RH','PAR'}:e(f'{n}: 없는 연습이에요: {a["go"]}')
    if a['sc'] not in scenes:e(f'{n}: 없는 3D 장면이에요: {a["sc"]}')
    for w in list(NO):
        if w[0] in a['a']:e(f'{n}: "{w[0]}" 쓰면 안 돼요')
if len({q[4] for q in D['quiz']})!=len(D['quiz']):e('quiz: 번호(L1, L2…)가 겹쳐요')
for k,m in MAX.items():
    if len(D.get(k,[]))>m:e(f'{k}: 모두 합쳐 {m}개까지예요. 오래된 것부터 빼 주세요')
if len(sys.argv)>1:
    O=load(sys.argv[1]);J=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True)
    cut=lambda L:[{i:v for i,v in x.items() if i not in('k','e')} for x in L]    # 찾는 말(k)과 본보기(e)는 많이 배워도 돼요. 답을 바꾸는 것만 세요
    for k,m in WEEK.items():
        a,b=O.get(k,[]),D.get(k,[])
        if k=='ask':a,b=cut(a),cut(b)
        n=sum(a.get(i)!=b[i] for i in b) if isinstance(b,dict) else len({J(x) for x in b}-{J(x) for x in a})
        if n>m+(1 if k=='why' and any(w['id'] not in O['why'] for w in D['worries']) else 0):e(f'{k}: 한 주에 {m}개까지만 바꿔요 (지금 {n}개)')
for x in D.get('ask',[]):
    if x.get('c') not in range(10):e(f'ask {x["q"]}: 묶음 번호(c 0~9)가 있어야 "모든 걱정 보기"에 나와요')
    if len(x.get('e',[]))<3:e(f'ask {x["q"]}: 고객이 적을 만한 말(e)이 3개는 있어야 해요')
import shutil,subprocess
if shutil.which('node') and not bad:                   # 걱정 묻기 시험: 이미 맞히던 문제를 틀리면 올리지 않아요
    r=subprocess.run(['node',str(R/'tools/ask_score.js'),'97'],capture_output=True,text=True)
    if r.returncode:e('걱정 묻기 점수가 97%보다 낮아요\n'+(r.stdout+r.stderr)[-900:])
if bad:print('\n'.join('✗ '+b for b in bad));sys.exit(1)
print(f'배운 내용 이상 없어요 · 근거 {len({y["u"] for y in list(D["why"].values())+D["more"]})}편, 더한 연습 {len(D["worries"])}개, 더한 문제 {len(D["quiz"])}개, 바로 답하는 걱정 {len(D.get("ask",[]))}개 · {D["updated"]}')
