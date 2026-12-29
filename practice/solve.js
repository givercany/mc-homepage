// ══ 걱정을 그 자리에서 푸는 화면: 걱정 묻기 · 다른 방법으로 한 번 더 · 감사 문자 ══
// 적은 글은 이 휴대폰 안에서만 찾아봐요. 직접 보내기 전에는 어디로도 가지 않아요.
// ── 걱정 묻기: 적으면 바로 답이 나와요 (답 목록은 learn.js 의 ask, 매주 늘어나요) ──
function askKey(s){return String(s||'').replace(/[\s.,!?~"'“”·…]/g,'')}
// 두 글자까지의 찾는 말은 낱말의 첫머리에서만 찾아요 ("신부 어느"가 "부어"로 읽히지 않게). "축가+못 온"은 두 말이 다 있을 때만, 더 센 신호로 봐요
function askHit(v,t,k){var s=askKey(k);if(!s)return 0;if(s.length>2)return t.indexOf(s)>-1?s.length*2:0;return(' '+String(v).replace(/[.,!?~"'“”·…\s]+/g,' ')).indexOf(' '+s)>-1||t.indexOf(s)===0?4:0}
// 확실하면 답을 바로 보여드리고, 애매하면 아무 답이나 내지 않고 가까운 질문을 최대 4개 보여드려요
function askRank(v){var t=askKey(v),o=[];if(t.length<2)return o;(LN.ask||[]).forEach(function(x){var n=0;x.k.forEach(function(k){var P=k.split('+'),m=0;for(var i=0;i<P.length;i++){var h=askHit(v,t,P[i]);if(!h)return;m+=h}n+=P.length>1?m+8:m});if(askKey(x.q)===t||(x.e||[]).some(function(e){return askKey(e)===t}))n+=50;if(n)o.push([n,x])});return o.sort(function(a,b){return b[0]-a[0]})}
// 찾는 말 점수와 비슷한 정도를 합쳐서 줄을 세워요: [합친 점수, 답, 찾는 말 점수, 가장 비슷한 문장과 닮은 정도(0~1)]
function askAll(v){var B={};askRank(v).forEach(function(x){B[x[1].q]=x[0]});return askClose(v).map(function(x){var b=Math.min(B[x[1].q]||0,60);return[x[0]+b*.6+x[2]*10,x[1],b,x[2]]}).sort(function(a,b){return b[0]-a[0]})}
function askSure(a){return a[2]>=8||a[2]>=6&&a[3]>=.3||a[3]>=.6&&a[2]>0||a[3]>=.85} // 문장만 비슷하고 찾는 말이 하나도 없으면 단정하지 않아요
function askFind(v){var L=askKey(v).length;if(L<2||askWord(v))return[];if(L<5)return askRank(v).slice(0,2).map(function(x){return x[1]});var o=askAll(v),t=o[0];if(!t||!askSure(t))return[];
 return o.slice(0,2).filter(function(x,i){return !i||x[0]>=t[0]*.7&&askSure(x)}).map(function(x){return x[1]})}
// "꼭 해야 하나요, 어떡하죠, 걱정돼요"처럼 어디에나 붙는 말은 빼고 견줘요
var ASKX=/(꼭|혹시|너무|정말|진짜|그냥|자꾸|요즘|보통|넘|완전|진짜로|맨날|벌써|갑자기|아직도|결혼식|결혼|저희|제가|저는|어떻게|어떡\S*|어쩌\S*|걱정\S*|고민\S*|괜찮\S*|궁금\S*|언제|무슨|뭐라고|해야\s*\S*|하나요|할까요|될까요|되나요|돼요|까\s*봐\S*|것\s*같\S*|죽겠\S*|큰일\S*|모르겠\S*|있나요|있을까요|없을까요)/g;
// 뜻이 같은 말은 한 낱말로 바꿔서 견줘요
var ASKS=[[/예비\s*신랑|예랑이?|남자\s*친구|남친|예비\s*남편|남편/g,'신랑'],[/예비\s*신부|예신이?|여자\s*친구|여친|와이프|아내/g,'신부'],[/시어머니|시아버지|시부모님?|시아버님|시어머님|시댁|시가|장모님?|장인어른|장인|처가|친정/g,'양가부모님'],[/엄마|어머니|어머님/g,'어머님'],[/아빠|아버지|아버님/g,'아버님'],[/텅|휑|썰렁|비어\s*보|초라/g,'빈자리'],[/연회장|뷔페|식사\s*자리|식당/g,'식당'],[/오열|울음|대성통곡|눈물바다|울컥|훌쩍|펑펑/g,'눈물'],[/울(?=까|면|어|게|고|지| |려|었|기)/g,'눈물'],[/다툼|다퉜|다퉈|다투|싸움|싸웠|싸우|싸워|부딪/g,'싸워'],[/지쳤|지친|지쳐|버거|벅차|힘들|힘든|머리\s*아|머리가\s*아|스트레스|번아웃/g,'지쳐'],[/간섭|참견|고집|트집|안\s*된다고/g,'간섭'],[/떨려|떨리|긴장|두근/g,'긴장'],[/메이크업/g,'화장'],[/무서|두려|겁나|겁이/g,'무서'],[/섭섭|서운|속상/g,'서운'],[/돈|예산|비용|금액/g,'돈돈'],[/답례품?|사례비?|떡을/g,'답례'],[/사진|스냅|촬영/g,'사진']];
function askGram(s){var o={},r=String(s).replace(ASKX,' '),t,i;if(askKey(r).length<2)r=String(s);for(i=0;i<ASKS.length;i++)r=r.replace(ASKS[i][0],ASKS[i][1]);t=askKey(r).replace(/\+/g,'');for(i=0;i<t.length-1;i++)o[t.substr(i,2)]=1;return o}
var askIx=null;
function askClose(v){var L=LN.ask||[],g=askGram(v);
 if(!askIx){askIx={D:[],f:{}};L.forEach(function(x){var u={},P=[x.q].concat(x.k,x.e||[]).map(function(k){var h=askGram(k);for(var y in h)u[y]=1;return h});for(var y in u)askIx.f[y]=(askIx.f[y]||0)+1;askIx.D.push([x,u,P,1+(x.e||[]).length])})}
 var W=function(y){return Math.log(1+L.length/(askIx.f[y]||L.length*2))},gw=0,y;for(y in g)gw+=W(y);
 return askIx.D.map(function(d){var n=0,m=0,q=0,y,K=d[2].length-d[3]+1;for(y in g)if(d[1][y])n+=W(y);d[2].forEach(function(h,i){var c=0,w=0;for(var z in h){w+=W(z);if(g[z])c+=W(z)}if(w){m=Math.max(m,c*c/w);if(!i||i>=K)q=Math.max(q,c/Math.sqrt(w*(gw||1)))}});return[n+m,d[0],q]})}
// 한 낱말만 적으면(긴장, 하객, 인사…) 무엇이 걱정인지 아직 몰라요. 그 낱말로 가장 많이 걱정하는 것 3~4개를 보여드려요
var ASKW=[[/^(긴장|떨림|떨려|떨리면|불안|공포)$/i,["입장 직전이 제일 떨려요", "사람들 앞에 서기 무서워요", "목소리가 떨릴까 봐요", "다 망칠까 봐 불안해요"]],
 [/^(실수|실수하면)$/i,["다 망칠까 봐 불안해요", "입장 신호를 놓치면요?", "떨어뜨리면 어떡해요?", "이름을 잘못 부르면요?"]],
 [/^(하객|손님)$/i,["하객이 적을까 봐요", "하객이 지루해할까 봐요", "하객은 어떻게 맞이해요?", "테이블 인사는 어떻게 해요?"]],
 [/^(입장|걷기|걸음|버진로드)$/i,["입장 직전이 제일 떨려요", "어디를 봐야 해요?", "발이 꼬일까 봐요", "둘이 같이 들어가도 돼요?"]],
 [/^(행진|퇴장)$/i,["행진 때는 뭘 해요?", "박수가 안 나오면요?", "발이 꼬일까 봐요", "어디를 봐야 해요?"]],
 [/^(인사|절)$/i,["인사는 몇 번 해요?", "인사는 어떻게 숙여요?", "테이블 인사는 어떻게 해요?", "감사 인사 때 할 말이 없어요"]],
 [/^(손|팔|자세)$/i,["손을 어디에 둬요?", "팔짱은 어떻게 껴요?", "손이 떨릴까 봐요", "사진에 어색하게 나올까 봐요"]],
 [/^(축가|노래)$/i,["축가를 망치면요?", "축가·축사는 누구에게 부탁해요?", "축가 부를 분이 못 온대요", "축가를 말리고 싶어요"]],
 [/^(서약|서약서|서약문)$/i,["서약서는 어떻게 써요?", "서약서가 오글거려요", "서약서를 외워야 해요?", "눈물이 안 멈추면요?"]],
 [/^(비|날씨|야외)$/i,["야외인데 비가 오면요?", "그날 늦을까 봐요", "하객이 멀리서 와요"]],
 [/^(사회자|사회|엠씨|mc|진행자)$/i,["사회자는 어떻게 골라요?", "사회자는 언제 구해요?", "대본은 누가 써요?", "사회를 친구에게 맡겨도 돼요?"]],
 [/^(부모님|부모|혼주|엄마|아빠|어머니|아버지)$/i,["부모님이 우시면 어떡해요?", "부모님이 더 긴장하세요", "부모님을 안아드려도 돼요?", "아버지와 꼭 입장해야 해요?"]],
 [/^(시댁|시부모님|처가|양가|상견례)$/i,["양가 의견이 달라요", "상견례 때 무슨 말을 해요?", "배우자 부모님을 뭐라고 불러요?", "명절과 연락이 걱정돼요"]],
 [/^(화장|메이크업|머리)$/i,["화장이 번질까 봐요", "화장이 마음에 안 들면요?", "베일이 벗겨지면요?", "머리가 하얘질까 봐요"]],
 [/^(드레스|옷|예복|턱시도)$/i,["드레스를 밟을까 봐요", "드레스가 안 맞을까 봐요", "드레스는 어떻게 골라요?", "신랑 옷은 어떻게 골라요?"]],
 [/^(돈|비용|예산|축의금)$/i,["돈 얘기만 하면 다퉈요", "축의금은 누가 받아요?", "축의금 때문에 서운해요", "도와준 분 사례는 어떻게 해요?"]],
 [/^(싸움|싸웠어요|싸워요|다툼|갈등)$/i,["식을 앞두고 크게 싸웠어요", "준비하면서 자꾸 싸워요", "돈 얘기만 하면 다퉈요", "혼자만 준비하는 것 같아요"]],
 [/^(신랑|신부|남편|아내)$/i,["신랑이 너무 긴장해요", "신랑은 뭘 준비해요?", "혼자만 준비하는 것 같아요", "준비하면서 자꾸 싸워요"]],
 [/^(준비|체크리스트|할일)$/i,["언제부터 준비해야 해요?", "준비가 너무 늦은 것 같아요", "할 일이 많아서 지쳐요", "부탁한 게 빠져 있으면요?"]],
 [/^(음악|노래선곡|입장곡|bgm)$/i,["입장 음악은 어떻게 골라요?", "음악이 안 나오면요?", "축가·축사는 누구에게 부탁해요?"]],
 [/^(표정|얼굴|시선처리)$/i,["어디를 봐야 해요?", "사진에 어색하게 나올까 봐요", "웃음이 터지면요?", "눈물이 안 나면 이상해요?"]],
 [/^(말|발표|목소리)$/i,["목소리가 떨릴까 봐요", "머리가 하얘질까 봐요", "감사 인사 때 할 말이 없어요", "사람들 앞에 서기 무서워요"]],
 [/^(이벤트|재미|분위기)$/i,["재미있는 이벤트를 하고 싶어요", "하객이 지루해할까 봐요", "분위기가 어색할까 봐요", "짓궂은 걸 시킬까 봐요"]],
 [/^(청첩장|초대)$/i,["청첩장은 어디까지 줘요?", "청첩장 모임이 부담돼요", "하객이 적을까 봐요"]],
 [/^(식장|웨딩홀|예식장)$/i,["식장은 어떻게 골라요?", "리허설은 언제 해요?", "업체에 말하기가 어려워요", "야외인데 비가 오면요?"]]];
function askWord(v){var t=askKey(v),a=[t,t.replace(/(이요|가요|은요|는요|요|이|가|은|는|을|를|때|때문에|걱정|걱정돼요|문제)$/,'')],r=null;if(t.length>6)return null;ASKW.some(function(x){return a.some(function(y){return x[0].test(y)})&&(r=x[1])});return r&&r.map(function(q){return(LN.ask||[]).filter(function(x){return x.q===q})[0]}).filter(Boolean)}
function askNear(v){var w=askWord(v);return w?w:askKey(v).length<3?[]:askAll(v).filter(function(x){return x[0]>=5}).slice(0,4).map(function(x){return x[1]})}
var SOS=/죽고\s*싶|자살|자해|살기\s*싫|살고\s*싶지|사라지고\s*싶|없어지고\s*싶|죽을래|끝내\s*버리고\s*싶|아무도\s*없는.{0,6}(끝내|사라)|죽어버리|죽는\s*게\s*나|목숨/;
var VIO=/때려(?!치)|때렸|때릴|때린다|손찌검|폭력|폭행|협박|위협|죽이겠|죽여\s*버|죽인다|목을\s*조|감금|스토킹|강제로|뺨|멱살|밀쳤|밀쳐|물건.{0,4}(던|부[수순])|욕하고\s*(때|던|물건)|(휴대폰|핸드폰|폰)\S{0,2}\s*(부수|부쉈|부숴)|못\s*만나게\s*(해|하|막)|벽을\s*(치|쳐|쳤|때|친)|소리\s*지르(고|면서)\s*(때|던|밀)|가둬|못\s*나가게/;
function askGo(x){var g=x.go;if(!g)return null;if(g==='RH')return['mic','리허설로 해보기','사회자 말을 듣고 그대로 움직여요',rh0];if(g==='PAR')return['arm','부모님께 보내는 한 장','부모님이 하실 일만 모아드려요',isDemo()?demoBuy:function(){parCard(home)}];
 var w=wx(g);return w?[w.ic,'이 걱정 연습하기 · '+w.meta.split(' · ').pop(),w.q,function(){cause(wi(g))}]:null}
function askPage(back,first){clearT();P=null;var other=false;var send=function(){var v=$('#aq').value.trim(),n=$('#shn'),x='[연습실 걱정]\n'+v;if(!v){n.textContent='걱정을 한 줄만 적어 주세요.';return}if(!me)return sendText('우리 결혼식 걱정',x);
  var go=function(){n.textContent='복사했어요. 채팅창에 붙여넣기만 하면 돼요.';var u='https://open.kakao.com/o/sDh56s7g',w=null;try{w=window.open(u,'_blank')}catch(e){}if(!w)location.href=u},no=function(){n.textContent='복사가 안 돼요. 적은 글을 길게 눌러 복사해 주세요.'};try{navigator.clipboard.writeText(x).then(go,no)}catch(e){no()}};
 var me=MCG()!=='o'||isDemo(),TOP=(LN.ask||[]).filter(function(x){return x.top}).slice(0,4);
 frame('걱정 묻기',head('어떤 게 걱정되세요?',TOP.length?'적으면 바로 답이 나와요. 짧게 적어도 돼요.':'한 줄이면 돼요. 서원이 읽고 답해드려요.')+'<textarea id="aq" class="inp" rows="2" maxlength="200" placeholder="예: 걷다가 구두가 벗겨질까 봐요" aria-label="걱정 적기" style="margin:0 0 12px"></textarea>'+'<div id="aa" aria-live="polite"></div>'+box3('open','sm')+'<div id="ab"></div><div id="shn" class="msg"></div>');
 var q=$('#aq'),A=$('#aa'),B=$('#ab'),n=$('#shn'),lt=0,ls='',ME=me?'서원에게 물어보기':'사회자에게 물어보기',ALLB='<button class="opt" data-all="1"><span>모든 걱정 보기</span><em>›</em></button>',bindAll=function(){var b=B.querySelector('[data-all]');if(b)b.onclick=function(){askBook(back)}},draw=function(){var v=q.value.trim(),R0=askFind(v),R=other?[]:R0,key=v&&SOS.test(v)?'sos':v&&VIO.test(v)?'vio':v?R.map(function(x){return x.q}).join('|')||(R0.length?'other':'none'+v):'top';if(key===ls)return;ls=key;if($('#h3'))$('#h3').style.display='';
  if(key==='sos'){A.innerHTML='<div class="okl" style="max-width:none;margin:0 0 12px;text-align:center"><b>많이 힘드셨겠어요</b>지금은 결혼식 연습보다 마음이 먼저예요. 혼자 견디지 말고 지금 전화해 주세요. 자살예방 상담전화 109는 하루 종일 받아요. 당장 위험하면 119예요.</div>';B.innerHTML='';n.textContent='가까운 분께 "지금 옆에 있어 줘"라고 말해도 좋아요.';if($('#h3'))$('#h3').style.display='none';return setCTA('109에 전화하기',function(){location.href='tel:109'},{prev:back})}
  if(key==='vio'){A.innerHTML='<div class="okl" style="max-width:none;margin:0 0 12px;text-align:center"><b>많이 무서우셨겠어요</b>맞거나 위협받는 일은 내 잘못이 아니에요. 참을 일도 아니에요. 여성긴급전화 1366은 하루 종일 받아요. 지금 위험하면 112예요.</div>';B.innerHTML='';n.textContent='남자분은 112나 가까운 상담소에 먼저 물어봐도 돼요.';if($('#h3'))$('#h3').style.display='none';return setCTA('1366에 전화하기',function(){location.href='tel:1366'},{prev:back})}
  if(!v){A.innerHTML='';B.innerHTML='<div class="opts" style="margin-top:12px">'+TOP.map(function(x,i){return '<button class="opt" data-t="'+i+'"><span>'+x.q+'</span><em>›</em></button>'}).join('')+(isDemo()||!TOP.length?'':ALLB)+'</div>';n.textContent='';show3('open');bindAll();setCTA('적거나 하나 골라주세요',null,{wait:true,prev:back});
   Array.prototype.forEach.call(B.querySelectorAll('[data-t]'),function(b){b.onclick=function(){q.value=TOP[+b.dataset.t].q;draw();sh.scrollTop=0}});return}
  if(!R.length){var N=(v.length<4?askWord(v)||[]:askNear(v)).filter(function(x){return !R0.length||x.q!==R0[0].q}),ab=isDemo()||!TOP.length||v.length<4?'':ALLB;A.innerHTML='';B.innerHTML=N.length||ab?'<div class="now" style="font-size:18px;margin:16px 0 8px">'+(N.length?'혹시 이 걱정인가요?':'목록에서 찾아볼까요?')+'</div><div class="opts">'+N.map(function(x,i){return '<button class="opt" data-n="'+i+'"><span>'+x.q+'</span><em>›</em></button>'}).join('')+ab+'</div>':'';bindAll();show3('open');setCTA(ME,send,{prev:back});n.textContent=v.length<4&&!N.length||!TOP.length?'':N.length?'아니면 아래 버튼을 눌러주세요. 적은 글이 복사돼요. 채팅창에 붙여넣으면 서원이 답해드려요.':'아직 없는 걱정이에요. 아래 버튼을 누르면 적은 글이 복사돼요. 채팅창에 붙여넣으면 서원이 읽고 답해드려요.';
   Array.prototype.forEach.call(B.querySelectorAll('[data-n]'),function(b){b.onclick=function(){other=false;q.value=N[+b.dataset.n].q;draw();sh.scrollTop=0}});return}
  var g0=askGo(R[0]);A.innerHTML=R.map(function(x,i){var g=i?askGo(x):null;return '<div class="okl" style="max-width:none;margin:0 0 12px;text-align:center"><b>'+x.q+'</b>'+x.a+'</div>'+(g?'<div class="opts" style="margin:-3px 0 12px">'+optHTML(g[0],g[1],g[2],false,'data-a="'+i+'"')+'</div>':'')}).join('');var ex=askKey(v)===askKey(R[0].q);B.innerHTML=(g0||!ex?'<div class="opts" style="margin-top:12px">'+(ex?'':'<button class="opt" id="ask3"><span>이 걱정이 아니에요</span><em>›</em></button>')+(g0?optHTML('voice','그래도 걱정돼요','그대로 보내면 '+(me?'서원이':'사회자가')+' 읽고 답해드려요',false,'id="ask2"'):'')+'</div>':'');n.textContent='';if($('#ask3'))$('#ask3').onclick=function(){other=true;draw();sh.scrollTop=0};if(g0){setCTA(g0[1],g0[3],{prev:back});$('#ask2').onclick=send}else if(HEART[R[0].q])setCTA('가까운 분께 말하기',function(){sendText('지금 내 마음',HEART[R[0].q])},{prev:back});else setCTA(ME,send,{prev:back});
  show3(R[0].sc||coverOf(R[0].go)||'open');Array.prototype.forEach.call(A.querySelectorAll('[data-a]'),function(b){b.onclick=askGo(R[+b.dataset.a])[3]})};
 q.oninput=function(){other=false;clearTimeout(lt);lt=setTimeout(function(){if($('#aq')===q)draw()},window.__fast?0:350)};
 show3('open');if(first)q.value=first;draw()}

// 마음이 힘든 걱정에는 가까운 분께 바로 보낼 수 있는 한 줄을 드려요 (어디로 보낼지는 본인이 골라요)
var HEART={'결혼을 앞두고 우울해요':'요즘 결혼 준비하면서 마음이 자꾸 가라앉아. 오늘 잠깐 이야기할 수 있어?','이 결혼이 맞나 싶어요':'요즘 결혼을 앞두고 생각이 많아졌어. 답은 안 줘도 되니까 이야기 좀 들어줄래?','식이 끝나니 허전해요':'큰일이 끝나니까 마음이 조금 허전해. 이번 주에 얼굴 볼 수 있어?','친한 친구가 못 온대요':'못 와서 아쉽다. 짧은 영상으로 축하해 주면 정말 고마울 것 같아.','가까운 분이 돌아가셨어요':'요즘 마음이 많이 힘들어. 잠깐 옆에 있어 줄 수 있어?'};
// ── 모든 걱정 보기: 묶음을 고르고 → 걱정을 골라요 ──
var ASKC=[['paper','준비하기','순서 · 사회자 · 청첩장'],['voice','둘 사이, 내 마음','다툼 · 우울함 · 망설임'],['arm','부모님과 가족','양가 의견 · 혼주석 · 눈물'],['eye','하객','하객 수 · 축의금 · 인사'],['steps','입장, 걷기, 인사','누구와 · 어디 보고 · 어떻게'],['breath','떨림과 눈물','긴장 · 울음 · 머리가 하얘질 때'],['mic','서약, 축가, 음악','읽기 · 쓰기 · 노래'],['smile','옷, 화장, 몸','드레스 · 살 · 식사'],['check','갑자기 생긴 일','넘어짐 · 비 · 늦음'],['bow','식이 끝난 뒤','감사 문자 · 허전함 · 신고']];
function askBook(back){clearT();P=null;var again=function(){askPage(back)};
 frame('모든 걱정',head('어떤 걱정인가요?','묶음을 고르면 다른 분들이 많이 한 걱정이 나와요.')+'<div class="opts">'+ASKC.map(function(c,i){var n=(LN.ask||[]).filter(function(x){return x.c===i}).length;return n?optHTML(c[0],c[1],c[2],false,'data-c="'+i+'"'):''}).join('')+'</div>');
 setCTA('직접 적기',again,{prev:again});Array.prototype.forEach.call(sh.querySelectorAll('[data-c]'),function(b){b.onclick=function(){askList(+b.dataset.c,back)}})}
function askList(c,back){clearT();P=null;var L=(LN.ask||[]).filter(function(x){return x.c===c}),bk=function(){askBook(back)};
 frame(ASKC[c][1],head(ASKC[c][1],'하나를 누르면 바로 답이 나와요.')+'<div class="opts">'+L.map(function(x,i){return '<button class="opt" data-i="'+i+'"><span>'+x.q+'</span><em>›</em></button>'}).join('')+'</div>');
 setCTA('직접 적기',function(){askPage(back)},{prev:bk});Array.prototype.forEach.call(sh.querySelectorAll('[data-i]'),function(b){b.onclick=function(){askPage(function(){askList(c,back)},L[+b.dataset.i].q)}})}

// ── 연습해도 걱정이 그대로면: 그 순간 할 일 하나 정하기 → 세 번 말하기 → 다시 재기 ──
var IFS={
 shake:['떨리면',['"후—" 하고 길게 내쉰다','발가락으로 바닥을 꾹 누른다','옆 사람 얼굴을 본다'],'breath'],
 vow:['목이 메면',['멈추고 "후—" 내쉰다','종이의 멈춘 줄을 짚는다','고개를 들어 사회자를 본다'],'cryOut'],
 parents:['눈물이 나면',['그대로 두고 꼭 안아드린다','신랑 주머니의 손수건을 쓴다','"후—" 한 번 내쉰다'],'tears'],
 walk:['걸음이 빨라지면',['속으로 "하나, 둘"을 센다','고개를 들고 멀리 본다','한 번 멈췄다가 다시 걷는다'],'walkG'],
 bow:['인사가 헷갈리면',['걸음부터 멈춘다','두 발을 붙인다','사회자 신호를 기다린다'],'feet'],
 father:['걸음이 안 맞으면',['아버님 걸음에 맞춘다','조금 더 천천히 걷는다','신랑 얼굴을 본다'],'dadWalk'],
 mistake:['실수하면',['그 자리에 멈춘다','옆 사람을 보고 웃는다','사회자를 본다'],'smileP'],
 guest:['인사할 분이 몰리면',['이름부터 부른다','2초만 눈을 맞춘다','웃으며 다음 분께 간다'],'eye2'],
 order:['다음이 생각 안 나면',['사회자를 본다','그 자리에 서서 기다린다','하객을 보며 웃는다'],'seeS'],
 x_march:['둘이 따로 움직이면',['팔짱을 다시 낀다','왼쪽 하객부터 본다','가운데에서 함께 멈춘다'],'march'],
 x_talk:['말이 날카로워지면',['"잠깐 쉬었다 하자"라고 말한다','"후—" 하고 길게 내쉰다','"나는"으로 다시 말한다'],'exhale'],
 x_smile:['얼굴이 굳으면',['"하—" 하고 내쉰다','눈부터 웃는다','둘만 아는 웃긴 일을 떠올린다'],'smileP'],
 x_room:['대기실에서 눈물이 나면',['부모님 손을 잡는다','"후—" 한 번 내쉰다','옆 사람을 보고 웃는다'],'tears']},
IFX=['그 순간이 오면',['그 자리에 멈춘다','옆 사람을 보고 웃는다','사회자를 본다'],'smileP'];
function ifOf(id){return IFS[id]||IFX}
function ifLine(id){var k=S.ifs[id],f=ifOf(id);return k===undefined||!f[1][k]?'':f[0]+', 나는\n'+f[1][k]}
function ifLines(){return Object.keys(S.ifs).filter(function(k){return ifLine(k)}).slice(-2).map(ifLine)}
function stuck(a,b){return b>1&&(b>=a||b>=4)}
function ifPage(id,a,b){clearT();P=null;var w=wx(id),f=ifOf(id),k=S.ifs[id];
 frame(w.tag,head('그 순간 할 일,\n하나만 정해요','미리 정해 두면 그때 고민하지 않아도 돼요.')+box3(f[2],'sm')+'<div class="mid m3" style="flex:none"><div class="now">'+f[0]+', 나는</div></div><div class="opts" style="margin-top:6px">'+f[1].map(function(x,i){return '<button class="opt" data-k="'+i+'" aria-pressed="'+(k===i)+'"><span>'+x+'</span><em>›</em></button>'}).join('')+'</div>');
 show3(f[2]);setCTA('하나 골라주세요',null,{wait:true,prev:isDemo()?demoHome:home,pl:'그만하기'});
 Array.prototype.forEach.call(sh.querySelectorAll('[data-k]'),function(e){e.onclick=function(){S.ifs[id]=+e.dataset.k;if(!isDemo())save();ifSay(id,a,b)}})}
function ifSay(id,a,b){clearT();P=null;var w=wx(id),f=ifOf(id),c=0;
 frame(w.tag,head('소리 내어\n세 번 말해요','한 번 말할 때마다 아래 버튼을 눌러요.')+box3(f[2])+'<div class="mid m3"><div class="now" id="nw">“'+br(ifLine(id))+'”</div><div class="pips" id="nl"><i></i><i></i><i></i></div>'+okl('안 보고도 말할 수 있어요')+'</div>');show3(f[2]);
 var L=['한 번 말했어요','두 번 말했어요','세 번 말했어요'],nx=function(){$('#nl').children[c].className='on';c++;if(c<3){$('#nx').textContent=L[c];return}
  feelAsk(w,1,function(v){if(v&&!isDemo()){for(var i=S.feel.length-1;i>=0;i--)if(S.feel[i].id===id){S.feel[i].b=v;break}save()}ifEnd(id,a,v||b)})};
 setCTA(L[0],nx,{prev:function(){ifPage(id,a,b)}})}
function ifEnd(id,a,v){clearT();P=null;var w=wx(id),f=ifOf(id),hi=v>=4,dm=isDemo();
 frame(w.tag,head(v<a?'걱정이\n작아졌어요':'할 일이\n정해졌어요','이제 그 순간이 와도 할 일을 알아요.')+box3(f[2],'sm')+'<div class="delta"><div>'+circ(a)+'<em>→</em>'+circ(v)+'</div></div><div class="mid m3" id="finx"><div class="now">“'+br(ifLine(id))+'”</div><div class="okl"><b>'+(dm?'이렇게 하나씩 정해 둬요':'잊어도 괜찮아요')+'</b>'+(dm?'다른 걱정도 같은 방법으로 풀어요.':'결혼식 날 첫 화면에서 다시 보여드려요.')+'</div></div>'+(hi&&!dm&&MCG()!=='n'?'<div class="opts">'+optHTML('mic','서원에게 이 걱정 알려주기','그날 먼저 챙길 수 있게 한 장으로 모아드려요',false,'id="ifm"')+'</div>':''));show3(f[2]);
 if($('#ifm'))$('#ifm').onclick=mcNote;if(dm)return setCTA('남은 걱정도 풀기',function(){demoBuy(gOf(id))},{prev:demoPick,pl:'다른 걱정'});var u=nextUp();if(u)setCTA(u.l,u.f,{prev:home,pl:'그만하기'});else setCTA('처음으로',home)}

// ── 감사 문자: 고르고, 이름만 확인하고, 보내요 ──
var THX=[['하객 모두에게','단체로 보낼 때','오늘 저희 결혼식에 와주셔서 감사합니다. 보내주신 축하 덕분에 오래 기억할 하루가 되었어요. 서로 아끼며 잘 살겠습니다.',1],
 ['가까운 친구에게','한 명씩 보낼 때','오늘 와줘서 정말 고마워. 네 얼굴 보니까 긴장이 풀리더라. 곧 밥 한번 살게!'],
 ['오지 못한 분께','마음을 보내주신 분','멀리서도 마음 보내주셔서 감사합니다. 덕분에 결혼식 잘 마쳤어요. 곧 인사드리겠습니다.',1],
 ['우리 부모님께','전화가 쑥스러울 때','엄마, 아빠. 키워주셔서 고맙습니다. 오늘 두 분이 계셔서 든든했어요. 잘 사는 모습 보여드릴게요.'],
 ['배우자 부모님께','짧고 따뜻하게','어머님, 아버님. 오늘 따뜻하게 맞아주셔서 감사합니다. 서로 아끼며 잘 살겠습니다. 곧 찾아뵐게요.']];
function thxPage(){clearT();P=null;
 frame('감사 문자',head('누구에게 보낼까요?','식이 끝나고 24시간 안에 보내면 마음이 더 잘 전해져요.')+box3('table','sm')+'<div class="opts">'+THX.map(function(x,i){return optHTML(['arm','smile','voice','arm','bow'][i],x[0],x[1],!!S.chk['thx'+i],'data-x="'+i+'"')}).join('')+'</div>');setCTA('',null);show3('table');
 Array.prototype.forEach.call(sh.querySelectorAll('[data-x]'),function(b){b.onclick=function(){thxOne(+b.dataset.x)}})}
function thxOne(i){clearT();P=null;var x=THX[i],m=nmLine(' · ','');
 frame('감사 문자',head(x[0],'그대로 보내도 되고, 고쳐 써도 돼요.')+box3(i===3||i===4?'pHug':'table','sm')+'<textarea id="tx" class="inp" rows="6" maxlength="400" aria-label="감사 문자" style="margin-top:14px;line-height:1.7"></textarea><div id="shn" class="msg">사진 한 장과 함께 보내면 더 좋아요.</div>');$('#tx').value=x[2]+(x[3]&&m?'\n'+m+' 드림':'');show3(i===3||i===4?'pHug':'table');
 setCTA('보내기',function(){S.chk['thx'+i]=true;save();sendText('감사 인사',$('#tx').value)},{prev:thxPage})}
