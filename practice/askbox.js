/* 홈페이지에 넣는 걱정 답 상자. <div class="askbox" data-base="../practice/" data-go="book|shop|worry"></div>
   답은 연습실과 같은 learn.js, 찾는 방법은 solve.js 를 그대로 써요. 처음 누를 때만 불러와요. 적은 글은 이 휴대폰 밖으로 가지 않아요. */
(function(){
var KA='https://open.kakao.com/o/sDh56s7g',HOME='https://givercany.github.io/mc-homepage/',
 // 걱정 묶음마다 서원이 실제로 하는 일 (결혼식 홈페이지에 적힌 약속만)
 MCL=['식순, 대본, 음원은 제가 준비해요. 시기별 준비 목록도 예약하신 날 바로 보내드려요.','','부모님이 편하게 하실 수 있도록 길이와 순서를 함께 맞춰드려요.','하객이 함께 참여하는 순서를 넣어 끝까지 즐겁게 이끌어요.','예식 전에 만나 입장부터 퇴장까지 함께 연습해요.','표정, 걸음, 호흡까지 하나씩 알려드리고 함께 연습해요.','서약문 예시를 드리고 낭독도 함께 연습해요. 결혼식 음원은 모두 무료예요.','당일에는 다음에 할 일을 그때그때 알려드려요.','예상하지 못한 일이 생겨도 제가 해결할게요.','프리미엄에 함께 드리는 가이드북에 식이 끝난 뒤 할 일도 담았어요.'],
 MCQ={'사회자는 어떻게 골라요?':'리허설을 함께 하고, 두 분의 이야기로 대본을 새로 써요. 불만족하시면 100% 환불해드려요.','사회자는 언제 구해요?':'날짜만 알려주시면 가능한지 바로 알려드려요. 날짜 확인은 무료예요.','대본은 누가 써요?':'만나서 나눈 이야기로 두 분만의 대본을 써요. 원하시는 만큼 고쳐드려요.','분위기가 어색할까 봐요':'첫 3분 안에 하객의 긴장을 풀어 편안한 분위기를 만들어요.','사회를 친구에게 맡겨도 돼요?':'','하객이 지루해할까 봐요':'하객이 함께 참여하는 순서를 넣어 끝까지 즐겁게 이끌어요.'},
 CH=[['눈물','서약하다 울면 어떡하죠','눈물이 안 멈추면요?'],['시선','어디를 봐야 할지 모르겠어요','어디를 봐야 해요?'],['실수','실수해서 다 망칠 것 같아요','다 망칠까 봐 불안해요'],['떨림','입장 직전이 제일 떨려요','입장 직전이 제일 떨려요'],['하객','하객이 적을까 봐요','하객이 적을까 봐요']],
// 마음이나 몸이 힘든 걱정에는 맡기라는 말을 붙이지 않아요
 SOFT=['쓰러질까 봐 걱정돼요','임신 중이라 걱정돼요','살이 안 빠져서 속상해요','그날 아프면 어떡해요?','몸이 불편한 가족이 있어요','부모님이 못 오실 것 같아요','흉터나 문신을 가리고 싶어요'],
 CHS=[['시선','입장할 때 어디를 봐야 할지 모르겠어요','어디를 봐야 해요?'],['인사','인사는 언제, 몇 번 해요?','인사는 몇 번 해요?'],CH[0],CH[2],['준비','뭔가 빠뜨린 것 같아서 불안해요','언제부터 준비해야 해요?']],
 css='.askbox{margin:26px auto 0;max-width:560px;text-align:left}.askbox form{display:flex;gap:8px}.askbox input{flex:1;min-width:0;height:54px;border:1.5px solid #B4603E;border-radius:27px;background:#fff;padding:0 20px;font:inherit;font-size:16px;color:#2F241D;outline-offset:2px}.askbox input::placeholder{color:#7E6A5C}.askbox form button{flex:none;height:54px;padding:0 20px;border:0;border-radius:27px;background:#B4603E;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}.askbox .abr:empty{display:none}.askbox .abc{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.askbox .abc button{min-height:44px;padding:0 16px;border:1px solid #E8DDCF;border-radius:22px;background:#FFFDF9;color:#2F241D;font:inherit;font-size:15px;cursor:pointer;text-align:left}.askbox .abr{margin-top:14px}.askbox .aba{background:#fff;border:1px solid #E8DDCF;border-radius:20px;padding:22px 20px}.askbox .aba b{display:block;font-family:"Gowun Batang",serif;font-size:19px;line-height:1.45;margin-bottom:8px}.askbox .aba p{margin:0;font-size:16px;line-height:1.75;color:#2F241D}.askbox .abm{margin-top:14px;padding-top:14px;border-top:1px solid #E8DDCF;font-size:15px;line-height:1.7;color:#7E6A5C}.askbox .abm strong{color:#B4603E}.askbox .abb{display:flex;align-items:center;justify-content:center;min-height:52px;margin-top:10px;border-radius:26px;background:#B4603E;color:#fff;text-decoration:none;font-weight:700;font-size:16px;text-align:center;padding:4px 16px;width:100%;border:0;font-family:inherit;cursor:pointer;box-sizing:border-box}.askbox .abb.l{background:transparent;color:#B4603E;border:1.5px solid #B4603E}.askbox .abp{margin:12px 0 0;font-size:14px;color:#7E6A5C;text-align:center}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var P=null;function load(base){if(P)return P;var one=function(f){return new Promise(function(y,n){var s=document.createElement('script');s.src=base+f;s.onload=y;s.onerror=n;document.head.appendChild(s)})};return P=one('learn.js').then(function(){window.LN=window.LEARN;return one('solve.js')}).catch(function(e){P=null;throw e})}
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
Array.prototype.forEach.call(document.querySelectorAll('.askbox'),function(box){
 var base=box.dataset.base||'../practice/',go=box.dataset.go||'book',f=E('form'),q=E('input'),b=E('button','','답 보기'),c=E('div','abc'),r=E('div','abr');
 q.type='search';q.maxLength=100;q.placeholder='예: 서약하다 울까 봐요';q.setAttribute('aria-label','걱정 적기');q.enterKeyHint='search';b.type='submit';r.setAttribute('aria-live','polite');f.appendChild(q);f.appendChild(b);box.textContent='';[f,r,c].forEach(function(e){box.appendChild(e)});
 var A=function(t,h,l){var a=E('a','abb'+(l?' l':''),t);a.href=h;if(/^http/.test(h)&&h.indexOf(HOME)<0||/demo=1/.test(h)){a.target='_blank';a.rel='noopener'}return a},
 demo=function(x){return base+'?demo=1'+(x.go&&x.go!=='RH'&&x.go!=='PAR'?'&w='+x.go:'')},
 call=function(t,s,l,h){r.textContent='';var d=E('div','aba');d.appendChild(E('b','',t));d.appendChild(E('p','',s));r.appendChild(d);r.appendChild(A(l,h))},
 show=function(x,typed){r.textContent='';var d=E('div','aba');d.appendChild(E('b','',x.q));d.appendChild(E('p','',x.a));var soft=!!HEART[x.q]||x.c===1||SOFT.indexOf(x.q)>-1;
  if(!soft&&go!=='shop'&&(MCQ[x.q]||MCL[x.c])){var m=E('div','abm');m.appendChild(E('strong','','서원과 함께하면 '));m.appendChild(document.createTextNode(MCQ[x.q]||MCL[x.c]));d.appendChild(m)}r.appendChild(d);
  if(x.go&&x.go!=='RH'&&x.go!=='PAR'){r.appendChild(A('몸으로 한 번 해보기 · 무료',demo(x),go==='book'&&!soft))}
  if(!soft&&go==='book')r.insertBefore(A('내 날짜 가능한지 물어보기',KA),r.children[1]||null);
  if(!r.querySelector('a[href*="demo=1"]'))r.appendChild(A('연습실 무료로 해보기',demo(x),1));
  if(!soft&&go==='worry')r.appendChild(A('가이드북과 연습실 보기',base+'../shop/',1));
  if(typed){var o=E('button','abb l','이 걱정이 아니에요');o.type='button';o.onclick=function(){near(q.value.trim(),x)};r.appendChild(o)}},
 near=function(v,no){r.textContent='';var N=askNear(v).filter(function(x){return !no||x.q!==no.q});if(N.length){r.appendChild(E('p','abp','혹시 이 걱정인가요?'));var g=E('div','abc');N.forEach(function(x){var k=E('button','',x.q);k.type='button';k.onclick=function(){show(x)};g.appendChild(k)});r.appendChild(g)}
  var p=E('p','abp',N.length?'여기에 없으면 카카오톡으로 물어보세요. 서원이 직접 답해드려요.':'아직 여기 없는 걱정이에요. 카카오톡으로 물어보시면 서원이 직접 답해드려요.');r.appendChild(p);r.appendChild(A('서원에게 물어보기',KA,1))},
 top=function(){c.style.display='none';var y=box.getBoundingClientRect().top;if(y<70||y>innerHeight*.45)scrollTo({top:y+scrollY-90,behavior:'smooth'})},
 run=function(v,exact){v=v.trim();if(!v){q.focus();return}b.disabled=true;load(base).then(function(){b.disabled=false;top();
   if(SOS.test(v))return call('많이 힘드셨겠어요','지금은 결혼식보다 마음이 먼저예요. 혼자 견디지 말고 지금 전화해 주세요. 자살예방 상담전화 109는 하루 종일 받아요. 당장 위험하면 119예요.','109에 전화하기','tel:109');
   if(VIO.test(v))return call('많이 무서우셨겠어요','맞거나 위협받는 일은 내 잘못이 아니에요. 참을 일도 아니에요. 여성긴급전화 1366은 하루 종일 받아요. 지금 위험하면 112예요.','1366에 전화하기','tel:1366');
   if(exact){var x=LN.ask.filter(function(y){return y.q===exact})[0];if(x)return show(x)}
   var h=askFind(v);if(h.length)show(h[0],askKey(v)!==askKey(h[0].q));else near(v)}).catch(function(){b.disabled=false;r.textContent='';r.appendChild(E('p','abp','지금은 답을 불러오지 못했어요. 카카오톡으로 물어보시면 서원이 직접 답해드려요.'));r.appendChild(A('서원에게 물어보기',KA,1))})};
 q.oninput=function(){if(!q.value){r.textContent='';c.style.display=''}};f.onsubmit=function(e){e.preventDefault();q.blur();run(q.value)};q.onfocus=function(){load(base).catch(function(){})};
 (go==='shop'?CHS:CH).forEach(function(x){var k=E('button','',x[1]);k.type='button';k.onclick=function(){q.value=x[1];run(x[1],x[2])};c.appendChild(k)})})
})();
