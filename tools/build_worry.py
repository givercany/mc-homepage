#!/usr/bin/env python3
# 연습실의 답(practice/learn.js)에서 골라 "결혼식 걱정과 답" 쪽을 만들어요. 답이 바뀌면 이 쪽도 저절로 같아져요.
#   python3 tools/build_worry.py          만들기
#   python3 tools/build_worry.py --check  확인만
# 한 묶음에 서너 개만 실어요(전체 답은 연습실에서). 우울함, 임신, 병처럼 조심스러운 걱정은 여기에 싣지 않아요.
import json,sys,html,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;OUT=R/'guide/worry/index.html'
s=(R/'practice/learn.js').read_text('utf-8');D=json.loads(s[s.index('window.LEARN=')+13:].strip().rstrip(';'));A={x['q']:x for x in D['ask']}
PICK=[('떨리고 눈물이 날까 봐',['입장 직전이 제일 떨려요','눈물이 안 멈추면요?','손이 떨릴까 봐요','머리가 하얘질까 봐요','사람들 앞에 서기 무서워요']),
('입장하고 걷고 인사할 때',['어디를 봐야 해요?','인사는 몇 번 해요?','발이 꼬일까 봐요','손을 어디에 둬요?','아버지와 꼭 입장해야 해요?','행진 때는 뭘 해요?']),
('실수하거나 갑자기 일이 생기면',['다 망칠까 봐 불안해요','드레스를 밟을까 봐요','반지가 안 들어가면요?','음악이 안 나오면요?','시간이 밀리면요?']),
('서약과 축가',['서약서는 어떻게 써요?','서약서를 외워야 해요?','목소리가 떨릴까 봐요','축가·축사는 누구에게 부탁해요?']),
('하객',['하객이 적을까 봐요','하객이 지루해할까 봐요','축의금은 누가 받아요?','감사 인사 때 할 말이 없어요']),
('준비와 순서',['식 순서는 어떻게 짜요?','주례가 없어도 돼요?','성혼선언문은 누가 읽어요?','사회를 친구에게 맡겨도 돼요?','리허설은 언제 해요?','준비가 너무 늦은 것 같아요']),
('둘 사이와 부모님',['준비하면서 자꾸 싸워요','양가 의견이 달라요','부모님이 우시면 어떡해요?','부모님이 더 긴장하세요']),
('식이 끝난 뒤',['식이 끝나면 뭘 해요?','감사 문자는 언제 보내요?'])]
miss=[q for _,L in PICK for q in L if q not in A]
if miss:print('없어진 질문이라 빼고 만들어요: '+', '.join(miss))
PICK=[(t,[q for q in L if q in A]) for t,L in PICK];N=sum(len(L) for _,L in PICK);E=lambda x:html.escape(x,quote=True)
B='https://givercany.github.io/mc-homepage/';U=B+'guide/worry/';T=f'결혼식 걱정 {N}가지와 바로 할 수 있는 답';DS='떨림, 눈물, 입장, 인사, 실수, 하객까지. 신랑·신부가 많이 하는 걱정에 결혼식 사회자 서원이 바로 할 수 있는 방법으로 짧게 답해요.'
ld={'@context':'https://schema.org','@graph':[{'@type':'FAQPage','inLanguage':'ko','url':U,'dateModified':D['updated'],'author':{'@type':'Person','@id':'https://givercany.github.io/#seowon','name':'서원'},'mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':A[q]['a']}} for _,L in PICK for q in L]},
{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'현모양처 서원','item':'https://givercany.github.io/'},{'@type':'ListItem','position':2,'name':'제주 결혼식 사회자','item':B+'wedding/'},{'@type':'ListItem','position':3,'name':'결혼식 걱정과 답','item':U}]}]}
IDS=set(['walk','shake','vow','oops','mistake','parents','bow','father','order','guide','guest','forget','cond','after'])|{w['id'] for w in D['worries']}
def qa(q):
    x=A[q];g=x['go'];a=f'<a class="try" href="../../practice/?demo=1&amp;w={g}" target="_blank" rel="noopener">몸으로 한 번 해보기 ›</a>' if g in IDS else ''
    return f'<details><summary>{E(q)}</summary><div><p>{E(x["a"])}</p>{a}</div></details>'
body=''.join(f'<h2>{E(t)}</h2>'+''.join(map(qa,L)) for t,L in PICK if L)
H=f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!-- 이 쪽은 tools/build_worry.py 가 만들어요. 직접 고치지 마세요 -->
<title>{T} | 결혼식 사회자 서원</title>
<meta name="description" content="{DS}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{U}">
<meta property="og:type" content="article"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="현모양처 서원"><meta property="og:title" content="{T}"><meta property="og:description" content="{DS}"><meta property="og:url" content="{U}"><meta property="og:image" content="{B}wedding/og-wedding.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap">
<style>*{{box-sizing:border-box}}body{{margin:0;background:#F8F3EC;color:#2F241D;font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;font-size:17px;line-height:1.8;word-break:keep-all}}
.w{{max-width:640px;margin:0 auto;padding:0 22px}}.top{{padding:16px 0;font-size:15px}}.top a{{color:#2F241D;text-decoration:none;font-weight:700;display:inline-flex;align-items:center;min-height:44px}}
h1,h2{{font-family:"Gowun Batang",serif;line-height:1.45}}h1{{font-size:29px;margin:26px 0 10px}}h2{{font-size:21px;margin:48px 0 10px}}.by{{color:#7E6A5C;font-size:14.5px;margin:0}}.lead{{margin:12px 0 0;color:#7E6A5C}}
details{{border-bottom:1px solid #E8DDCF}}summary{{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:58px;font-weight:700}}summary::-webkit-details-marker{{display:none}}summary::after{{content:"+";color:#B4603E;font-size:22px;line-height:1}}details[open] summary::after{{content:"–"}}details div{{padding:0 0 20px}}details p{{margin:0}}
.try{{display:inline-flex;align-items:center;min-height:44px;margin-top:12px;padding:0 16px;border:1.5px solid #B4603E;border-radius:99px;color:#B4603E;font-weight:700;font-size:15px;text-decoration:none}}
.cta{{margin:60px 0 80px;background:#FFFDF9;border:1px solid #E8DDCF;border-radius:22px;padding:28px 22px;text-align:center}}.cta h2{{margin:0 0 8px}}.cta p{{margin:0 0 18px;color:#7E6A5C;font-size:16px}}
.btn{{display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:99px;background:#B4603E;color:#fff;text-decoration:none;font-weight:700;margin-top:10px}}.btn.l{{background:transparent;color:#B4603E;border:1.5px solid #B4603E}}
@media(max-width:480px){{body{{font-size:16px}}h1{{font-size:26px}}}}</style>
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script></head>
<body><div class="w"><div class="top"><a href="../../wedding/">‹ 제주 결혼식 사회자 현모양처</a></div>
<main><h1>결혼식 걱정,<br>적으면 바로 답해드려요</h1><p class="by">글 서원 · 결혼식 사회자, 배우다스피치 대표</p><p class="lead">지금 가장 큰 걱정을 적거나, 아래에서 눌러보세요. 모두 오늘 바로 할 수 있는 방법이에요.</p>
<div class="askbox" data-base="../../practice/" data-go="worry"></div>
{body}
<section class="cta"><h2>답을 읽었다면,<br>한 번 해볼 차례예요</h2><p>걱정마다 3분씩 따라 하는 연습실이 있어요. 가입도 결제도 없이 바로 열려요.</p><a class="btn" href="../../practice/?demo=1" target="_blank" rel="noopener">연습실 무료로 해보기</a><a class="btn l" href="../../shop/">가이드북과 연습실 보기</a><a class="btn l" href="../../wedding/">서원에게 결혼식 맡기기</a></section></main></div>
<script src="../../practice/askbox.js?v=2" defer></script></body></html>
'''
if '--check' in sys.argv:
    same=OUT.exists() and OUT.read_text('utf-8')==H;print('걱정 답 모음이 연습실과 같아요' if same else '걱정 답 모음이 연습실과 달라요. python3 tools/build_worry.py');sys.exit(not same)
OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(H,'utf-8');print(f'걱정 답 모음 {N}개를 만들었어요')
