#!/usr/bin/env python3
# 손님 길 채점표: 처음 온 손님이 걱정을 풀고, 믿고, 사거나 맡기기까지 막히는 곳을 세어요.
#   python3 tools/journey_score.py [합격선] [폴더]      예: python3 tools/journey_score.py 95
# 실제 손님의 행동을 잰 점수가 아니에요. 화면을 직접 눌러 보고 약속이 지켜지는지 보는 점검이에요.
# 다섯 묶음(풀림 · 먼저 돕기 · 믿음 · 길 · 편함)이 20점씩, 모두 100점. 필요한 것: playwright 와 크롬, node
import re,sys,json,html,pathlib,subprocess
from playwright.sync_api import sync_playwright
R=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else pathlib.Path(__file__).resolve().parent.parent).resolve()
U=lambda p:(R/p).as_uri();KA='open.kakao.com/o/sDh56s7g';C={k:[] for k in('풀림','먼저 돕기','믿음','길','편함')};ERR=[]
def ok(k,n,v,why=''):C[k].append((bool(v),n,why))
rd=lambda p:(R/p).read_text('utf-8') if (R/p).exists() else ''
def plain(s):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',re.sub(r'<(script|style)[\s\S]*?</\1>','',s))))
PRICE=re.compile(r'\d{1,3},\d{3}원|구매 안내')
# 1) 풀림: 걱정을 적으면 맞는 답이 나오는지
r=subprocess.run(['node',str(R/'tools/ask_score.js')],capture_output=True,text=True).stdout
m=re.search(r'모두: 점수 (\d+)%.*?틀림 (\d+)',r);ok('풀림','시험 문제 97% 이상',m and int(m[1])>=97);ok('풀림','엉뚱한 답 0개',m and m[2]=='0')
ok('풀림','화면에 적어 둔 예는 모두 바로 답이 나옴',re.search(r'화면에 적은 예: 점수 100% · 맞음 (\d+), 고름 0, 틀림 0, 없음 0',r));ok('풀림','한 낱말만 적어도 고를 것이 나옴',re.search(r'한 낱말: 점수 100%',r))
SM="{const k=document.querySelector('#nx');if(k&&k.offsetParent&&!k.disabled){k.click();return}}"
with sync_playwright() as pw:
    kw={'args':['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}
    try:b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',**kw)
    except Exception:b=pw.chromium.launch(**kw)
    def page(w=390,h=844,init=''):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,timezone_id='Asia/Seoul');p=c.new_page()
        p.route('http**',lambda q:q.abort());p.on('pageerror',lambda e:ERR.append(str(e)[:120]))
        p.add_init_script("window.__fast=1;window.__op=[];window.open=(u)=>{window.__op.push(String(u));return {}};"+init);return p
    NO3="Object.defineProperty(window,'H3',{get(){return null},set(){}});"
    def tx(p):return p.inner_text('#sheet')
    def demo(p,q=''):p.goto(U('practice/index.html')+'?demo=1'+q);p.wait_for_timeout(120)
    def finish(p,feel=(4,2)):
        f=list(feel);pr=False
        for _ in range(60):
            pr=pr or bool(PRICE.search(tx(p)))
            if p.locator('#finx').count():return True,pr
            if p.locator('.feel').count():p.locator('.feel button').nth(f.pop(0) if f else 1).click();continue
            if p.locator('.qo').count() and not p.locator('.qg').count():p.locator('.qo').first.click();continue
            if p.locator('#nx').is_visible():p.click('#nx');p.wait_for_timeout(12)
            else:return False,pr
        return False,pr
    # 2) 먼저 돕기: 체험에서 걱정을 고르면 가격보다 먼저 해볼 것이 나오는지
    p=page(init=NO3);demo(p);p.evaluate('()=>demoPick()');n=p.locator('[data-g]').count();ends=[]
    for i in range(n):
        demo(p);p.evaluate('()=>demoPick()');nm=p.locator('[data-g]').nth(i).inner_text().split('\n')[0];p.locator('[data-g]').nth(i).click();p.wait_for_timeout(40)
        t=tx(p);good=not PRICE.search(t)
        if good and p.locator('.opt[data-i]').count():p.locator('.opt[data-i]').first.click();p.wait_for_timeout(40)
        d,pr=finish(p) if good else (False,True);ok('먼저 돕기',f'체험 · {nm}: 가격보다 먼저 해보기',good and d and not pr)
        if d:ends.append((nm,tx(p),p.evaluate("()=>[...document.querySelectorAll('#sheet .opt,#nx,#pv')].filter(e=>e.offsetParent).map(e=>e.innerText)")))
    for f,nm in(('wedding/index.html','결혼식 홈페이지'),('shop/index.html','상품 페이지')):
        q=page();q.goto(U(f));q.wait_for_timeout(200);a=''
        if q.locator('.askbox input').count():
            q.fill('.askbox input','서약하다가 울까 봐요');q.locator('.askbox form button').click()
            try:q.wait_for_selector('.askbox .aba',timeout=4000);a=q.inner_text('.askbox .aba')
            except Exception:pass
        ok('먼저 돕기',nm+': 걱정을 적으면 그 자리에서 답',len(a)>20)
        if a:
            q.set_viewport_size({'width':390,'height':664});q.wait_for_timeout(500);g=q.evaluate("()=>{const b=document.querySelector('.aba').getBoundingClientRect(),i=document.querySelector('.askbox input').getBoundingClientRect(),s=document.querySelector('.sticky');return[b.top-i.bottom,b.bottom<innerHeight,!s||s.classList.contains('hid')||getComputedStyle(s).display=='none']}")
            ok('편함',nm+': 답이 적은 칸 바로 아래, 한 화면 안',g[0]<60 and g[1] and g[2],str(g))
        if f.startswith('wed'):
            ok('길','홈페이지 답 → 날짜 문의 한 번',q.locator('.askbox a[href*="'+KA+'"]').count())
            s='';
            if q.locator('.askbox input').count():
                q.fill('.askbox input','요즘 죽고 싶어요');q.locator('.askbox form button').click();q.wait_for_timeout(200);s=q.inner_text('.askbox')
            ok('믿음','힘든 분께는 팔지 않고 109를 먼저','109' in s and '문의' not in s)
        else:ok('길','상품 페이지 답 → 바로 해보기',q.locator('.askbox a[href*="demo=1"]').count())
    # 3) 믿음
    wt=plain(rd('wedding/index.html'));sp=plain(rd('shop/index.html'));px=rd('practice/index.html')
    Q=re.findall(r"RVQ\s*=\s*(\[[\s\S]*?\]);",px);Q=json.loads(Q[0].replace("'",'"')) if Q else []
    ok('믿음','체험 끝에 실제 후기',ends and sum('맡긴 분' in t for _,t,_ in ends)>=len(ends)-1);ok('믿음','후기는 홈페이지에 있는 글 그대로',Q and all(x=='' or x in wt for x in Q))
    demo(p);p.evaluate('()=>demoBuy(2)');bt=tx(p);ok('믿음','구매 안내에 환불 약속','3일' in bt and '100% 환불' in bt)
    ok('믿음','연구 근거 10편 이상',len(set(re.findall(r'10\.\d{4,}/[^"]+',rd('practice/learn.js'))))>=10)
    ph=[]
    for f in('wedding/index.html','shop/index.html'):
        q=page();q.goto(U(f));q.wait_for_timeout(700)
        if q.evaluate("()=>[...document.querySelectorAll('.empty')].some(e=>e.offsetParent&&e.getBoundingClientRect().height>5)"):ph.append(f)
    ok('믿음','빈자리(사진 자리 등)가 안 보임',not ph,' '.join(ph))
    ok('믿음','체험에서 "서원에게 맡기기"가 이름 그대로',ends and all(any('서원에게 결혼식 맡기기' in o for o in os) for _,_,os in ends) and '서원에게 결혼식을 맡긴' in bt)
    nk=json.loads(subprocess.run(['node','-e',"const{ask}=require(process.argv[1]);console.log(JSON.stringify(['사회자는 어떻게 골라요','사회자는 언제 구해요','전문 사회자가 꼭 필요해요','대본은 누가 써요'].map(v=>ask(v).hit.length)))",str(R/'tools/ask_score.js')],capture_output=True,text=True).stdout or '[0]')
    ok('길','사회자를 찾는 질문에 답이 있음',all(nk),str(nk))
    # 4) 길: 사기, 맡기기
    ok('길','걱정 하나를 푼 뒤 → 다른 걱정',ends and all(any('걱정' in o for o in os) for _,_,os in ends))
    ok('길','걱정 하나를 푼 뒤 → 서원에게 맡기기',ends and all(any('맡기' in o for o in os) for _,_,os in ends))
    demo(p);p.evaluate('()=>demoBuy(2)');p.click('#nx');p.wait_for_timeout(60);op=p.evaluate('()=>window.__op');ok('길','구매 안내 → 카카오톡 한 번',any(KA in o for o in op),str(op))
    ok('길','상품 페이지 → 결혼식 맡기기',re.search(r'<a[^>]+href="[^"]*wedding/["#]',rd('shop/index.html')))
    ok('길','걱정 답 모음 쪽이 검색에 나올 수 있음','guide/worry/' in rd('sitemap.xml') and 'FAQPage' in rd('guide/worry/index.html'))
    ok('길','비밀번호 화면 → 무료 체험','gdm' in px)
    # 5) 편함
    big=[]
    for f in('wedding/index.html','shop/index.html','index.html','guide/worry/index.html'):
        if not(R/f).exists():big.append(f+' 없음');continue
        for w in(360,390):
            q=page(w);q.goto(U(f));q.wait_for_timeout(150)
            if q.evaluate('()=>document.documentElement.scrollWidth-innerWidth')>1:big.append(f'{f} {w} 옆으로 밀림')
            for s in q.evaluate("()=>[...document.querySelectorAll('a,button,input,summary')].filter(e=>e.offsetParent&&!e.closest('p,li,td')).map(e=>[e.innerText.slice(0,14),e.getBoundingClientRect().height]).filter(x=>x[1]>0&&x[1]<43.5).map(x=>x.join(' '))"):big.append(f'{f} 작은 버튼 {s}')
    ok('편함','옆으로 밀리거나 작은 버튼 없음',not big,' / '.join(sorted(set(big))[:6]))
    q=page(360,640,NO3);demo(q);L=q.locator('#sheet .opt').count()+q.locator('#sheet .rec').count();ok('편함','체험 첫 화면에 고를 것 4개까지',L<=4,f'{L}개')
    demo(q);w=q.evaluate("()=>{const r=document.querySelector('.rec');return r?r.innerText:''}");ok('편함','체험 첫 카드가 걱정 풀기','걱정' in w,w.replace('\n',' ')[:50])
    ov=[]
    for n_ in('demoHome()','demoPick()','demoBuy(1)','demoBuy()'):
        q.evaluate('()=>'+n_);q.wait_for_timeout(40)
        if q.evaluate('()=>document.documentElement.scrollWidth-innerWidth')>1:ov.append(n_)
    ok('편함','체험 화면이 넘치지 않음',not ov);ok('편함','오류 없음',not ERR,' / '.join(sorted(set(ERR))[:3]))
    b.close()
tot=0;lo=[]
for k,L in C.items():
    s=20*sum(x[0] for x in L)/len(L);tot+=s;lo.append((s,k));print(f'{k} {s:.0f}/20 ({sum(x[0] for x in L)}/{len(L)})')
    for v,n,y in L:
        if not v:print('   ✗',n,('· '+y) if y else '')
print(f'손님 길 점수 {tot:.0f}/100 · 가장 약한 곳: {min(lo)[1]}')
sys.exit(tot<float(sys.argv[1]) if len(sys.argv)>1 else 0)
