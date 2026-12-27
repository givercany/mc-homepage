// ══ 걱정을 그 자리에서 푸는 화면: 걱정 묻기 · 다른 방법으로 한 번 더 · 감사 문자 ══
// 적은 글은 이 휴대폰 안에서만 찾아봐요. 직접 보내기 전에는 어디로도 가지 않아요.
// ── 걱정 묻기: 적으면 바로 답이 나와요 (답 목록은 learn.js 의 ask, 매주 늘어나요) ──
function askKey(s){return String(s||'').replace(/[\s.,!?~"'“”·…]/g,'')}
function askFind(v){var t=askKey(v),o=[];if(t.length<2)return o;(LN.ask||[]).forEach(function(x){var n=0;x.k.forEach(function(k){k=askKey(k);if(k&&t.indexOf(k)>-1)n+=Math.max(4,k.length*2)});if(askKey(x.q)===t)n+=50;if(n)o.push([n,x])});
 return o.sort(function(a,b){return b[0]-a[0]}).filter(function(x){return x[0]*2>=o[0][0]}).slice(0,2).map(function(x){return x[1]})}
var SOS=/죽고\s*싶|자살|자해|살기\s*싫|살고\s*싶지|사라지고\s*싶|죽을래|죽어버리/;
function askGo(x){var g=x.go;if(!g)return null;if(g==='RH')return['mic','리허설로 해보기','사회자 말을 듣고 그대로 움직여요',rh0];if(g==='PAR')return['arm','부모님께 보내는 한 장','부모님이 하실 일만 모아드려요',isDemo()?demoBuy:function(){parCard(home)}];
 var w=wx(g);return w?[w.ic,'이 걱정 연습하기 · '+w.meta.split(' · ').pop(),w.q,function(){if(isDemo()&&DFREE.indexOf(g)<0){for(var i=0;i<G.length;i++)if(G[i].ids.indexOf(g)>-1)return demoBuy(i)}cause(wi(g))}]:null}
function askPage(back){clearT();P=null;var send=function(){var v=$('#aq').value.trim(),n=$('#shn'),x='[연습실 걱정]\n'+v;if(!v){n.textContent='걱정을 한 줄만 적어 주세요.';return}if(!me)return sendText('우리 결혼식 걱정',x);
  var go=function(){n.textContent='복사했어요. 채팅창에 붙여넣기만 하면 돼요.';var u='https://open.kakao.com/o/sDh56s7g',w=null;try{w=window.open(u,'_blank')}catch(e){}if(!w)location.href=u},no=function(){n.textContent='복사가 안 돼요. 적은 글을 길게 눌러 복사해 주세요.'};try{navigator.clipboard.writeText(x).then(go,no)}catch(e){no()}};
 var me=MCG()!=='o'||isDemo(),TOP=(LN.ask||[]).filter(function(x){return x.top}).slice(0,4);
 frame('걱정 묻기',head('어떤 게 걱정되세요?',TOP.length?'적으면 바로 답이 나와요. 짧게 적어도 돼요.':'한 줄이면 돼요. 서원이 읽고 답해드려요.')+'<textarea id="aq" class="inp" rows="2" maxlength="200" placeholder="예: 걷다가 구두가 벗겨질까 봐요" aria-label="걱정 적기" style="margin:0 0 12px"></textarea>'+'<div id="aa" aria-live="polite"></div>'+box3('open','sm')+'<div id="ab"></div><div id="shn" class="msg"></div>');
 var q=$('#aq'),A=$('#aa'),B=$('#ab'),n=$('#shn'),lt=0,ls='',ME=me?'서원에게 물어보기':'사회자에게 물어보기',draw=function(){var v=q.value.trim(),R=askFind(v),key=v&&SOS.test(v)?'sos':v?R.map(function(x){return x.q}).join('|')||'none':'top';if(key===ls)return;ls=key;
  if(key==='sos'){A.innerHTML='<div class="okl" style="max-width:none;margin:0 0 12px;text-align:center"><b>많이 힘드셨겠어요</b>지금은 결혼식 연습보다 마음이 먼저예요. 혼자 견디지 말고 지금 전화해 주세요. 자살예방 상담전화 109는 하루 종일 받아요. 당장 위험하면 119예요.</div>';B.innerHTML='';n.textContent='가까운 분께 "지금 옆에 있어 줘"라고 말해도 좋아요.';show3('wait');return setCTA('109에 전화하기',function(){location.href='tel:109'},{prev:back})}
  if(!v){A.innerHTML='';B.innerHTML='<div class="opts" style="margin-top:12px">'+TOP.map(function(x,i){return '<button class="opt" data-t="'+i+'"><span>'+x.q+'</span><em>›</em></button>'}).join('')+'</div>';n.textContent='';show3('open');setCTA('적거나 하나 골라주세요',null,{wait:true,prev:back});
   Array.prototype.forEach.call(B.querySelectorAll('[data-t]'),function(b){b.onclick=function(){q.value=TOP[+b.dataset.t].q;draw();sh.scrollTop=0}});return}
  if(!R.length){A.innerHTML=B.innerHTML='';show3('open');setCTA(ME,send,{prev:back});n.textContent=v.length<4?'':TOP.length?'아직 없는 걱정이에요. 아래 버튼을 누르면 적은 글이 복사돼요. 채팅창에 붙여넣으면 서원이 읽고 답해드려요.':'';return}
  var g0=askGo(R[0]);A.innerHTML=R.map(function(x,i){var g=i?askGo(x):null;return '<div class="okl" style="max-width:none;margin:0 0 12px;text-align:center"><b>'+x.q+'</b>'+x.a+'</div>'+(g?'<div class="opts" style="margin:-3px 0 12px">'+optHTML(g[0],g[1],g[2],false,'data-a="'+i+'"')+'</div>':'')}).join('');B.innerHTML=(g0?'<div class="opts" style="margin-top:12px">'+optHTML('voice','그래도 걱정돼요','그대로 보내면 '+(me?'서원이':'사회자가')+' 읽고 답해드려요',false,'id="ask2"')+'</div>':'');n.textContent='';if(g0){setCTA(g0[1],g0[3],{prev:back});$('#ask2').onclick=send}else setCTA(ME,send,{prev:back});
  show3(R[0].sc||coverOf(R[0].go)||'open');Array.prototype.forEach.call(A.querySelectorAll('[data-a]'),function(b){b.onclick=askGo(R[+b.dataset.a])[3]})};
 q.oninput=function(){clearTimeout(lt);lt=setTimeout(function(){if($('#aq')===q)draw()},window.__fast?0:350)};
 show3('open');draw()}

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
 if($('#ifm'))$('#ifm').onclick=mcNote;if(dm)return setCTA('남은 걱정 고르기',demoPick,{prev:demoHome,pl:'처음으로'});var u=nextUp();if(u)setCTA(u.l,u.f,{prev:home,pl:'그만하기'});else setCTA('처음으로',home)}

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
