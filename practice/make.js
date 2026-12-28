// ══ 우리 둘 꾸미기 · 만들어서 간직하기 (영상 · 사진 · 그날 한 장 · 서약서 카드 · 부모님께 한 장) ══
// 그림은 전부 이 휴대폰 안에서 만들어요. 이름 · 사진 · 영상을 어디로도 보내지 않아요.
var LK=null,OUTU='',MKX=0;
function lkLoad(){if(LK)return LK;try{LK=JSON.parse(LS.getItem('hmyc_lk')||'null')}catch(e){}if(!LK||typeof LK!=='object')LK={};LK.g=LK.g||{};LK.b=LK.b||{};return LK}
function lkHas(){try{return !!LS.getItem('hmyc_lk')}catch(e){return false}}
function lkSave(){try{LS.setItem('hmyc_lk',JSON.stringify(LK))}catch(e){}lkUse()}
function lkUse(){try{if(window.W3D&&W3D.look)W3D.look(lkLoad())}catch(e){}}
function has3D(){return !!(window.H3&&window.W3D&&W3D.snap&&W3D.ok())}
function nmLine(a,b){try{rhLoad()}catch(e){}var g=lname(RN.g),w=lname(RN.b);return g&&w?g+(a||' ♥ ')+w:(b===undefined?'우리의 결혼식':b)}
function wdLine(){var w=wdGet();return w&&!isDemo()?w.getFullYear()+'년 '+(w.getMonth()+1)+'월 '+w.getDate()+'일':''}
// ── 우리 둘 꾸미기 ──
var LKO={
 g:[['h','머리',['가르마','둥근 머리','내린 앞머리','곱슬머리']],['c','머리 색',['#2b221e','#5a3a28','#8a5a3a','#b98a5a','#77716c'],1,['검정','짙은 갈색','갈색','밝은 갈색','회색']],['k','피부',['#ffdcc2','#f7c9a4','#e9b48c'],1,['밝은 피부','보통 피부','짙은 피부']],['s','정장',['#33302f','#2c3a57','#6b7078','#efe3d0'],1,['검정 정장','남색 정장','회색 정장','아이보리 정장']],['l','안경',['안 써요','써요']]],
 b:[['h','머리',['올림머리','긴 머리','단발머리']],['c','머리 색',['#2b221e','#5a3a28','#8a5a3a','#b98a5a','#77716c'],1,['검정','짙은 갈색','갈색','밝은 갈색','회색']],['k','피부',['#ffdcc2','#f7c9a4','#e9b48c'],1,['밝은 피부','보통 피부','짙은 피부']],['s','드레스',['하양','연분홍 띠','금빛 띠']],['v','면사포',['안 써요','써요']],['l','안경',['안 써요','써요']]]
},LKD={g:{h:0,c:0,k:1,s:0,l:0},b:{h:0,c:1,k:0,s:0,v:1,l:0}};
function lookPage(next,lab,skip,who){clearT();P=null;lkLoad();next=typeof next==='function'?next:myRoom;var w=who||(ROLE()==='b'?'b':'g'),
 val=function(k){var v=LK[w][k];return v===undefined?LKD[w][k]:v};
 frame('우리 둘 꾸미기',head('두 사람을 닮게 꾸며요','고른 모습이 모든 연습에 그대로 나와요.')+(has3('duo')?box3('duo','stk'):'')+'<div class="lkt" role="tablist">'+[['g','신랑'],['b','신부']].map(function(x){return '<button role="tab" data-w="'+x[0]+'" aria-selected="'+(w===x[0])+'">'+x[1]+'</button>'}).join('')+'</div><div class="lkb">'+LKO[w].map(function(r){return '<div class="lkr"><b>'+r[1]+'</b><div'+(r[3]?' class="sws"':'')+'>'+r[2].map(function(o,i){var on=val(r[0])===i;return r[3]?'<button class="sw" data-k="'+r[0]+'" data-v="'+i+'" aria-label="'+r[4][i]+'" aria-pressed="'+on+'"><i style="background:'+o+'"></i></button>':'<button class="ch" data-k="'+r[0]+'" data-v="'+i+'" aria-pressed="'+on+'">'+o+'</button>'}).join('')+'</div></div>'}).join('')+'</div>');
 show3('duo');
 Array.prototype.forEach.call(sh.querySelectorAll('[data-w]'),function(b){b.onclick=function(){var y=sh.scrollTop;lookPage(next,lab,skip,b.dataset.w);sh.scrollTop=y}});
 Array.prototype.forEach.call(sh.querySelectorAll('[data-k]'),function(b){b.onclick=function(){LK[w][b.dataset.k]=+b.dataset.v;lkSave();Array.prototype.forEach.call(sh.querySelectorAll('[data-k="'+b.dataset.k+'"]'),function(x){x.setAttribute('aria-pressed',x===b)})}});
 setCTA(lab||'다 됐어요',function(){lkSave();next()},skip?{prev:function(){lkSave();skip()},pl:'나중에'}:{prev:next===myRoom?myRoom:null})}
// ── 이름 칸 ──
function nmBox(){try{rhLoad()}catch(e){}return '<div class="nmb"><label>신랑 이름<input id="ng" maxlength="8" autocomplete="off" value="'+esc(RN.g||'')+'" placeholder="예: 민준"></label><label>신부 이름<input id="nb" maxlength="8" autocomplete="off" value="'+esc(RN.b||'')+'" placeholder="예: 서연"></label></div><div class="msg" style="margin-top:8px">이름은 이 휴대폰에만 남아요. 비워 둬도 만들 수 있어요.</div>'}
function nmWire(){['g','b'].forEach(function(k){var e=$('#n'+k);if(e)e.oninput=function(){RN[k]=lname(e.value);rhSave()}})}
// ── 만들어서 간직하기 ──
function makeHub(){clearT();P=null;outFree();
 frame('간직하기',head('무엇을 만들어 볼까요?','만든 건 휴대폰에 저장하거나 보낼 수 있어요.')+box3('duo','sm')+'<div class="opts">'+
 (has3D()?optHTML('film','우리 결혼식 미리보기 영상','21초 · 두 사람이 주인공이에요',false,'id="k1"')+optHTML('cam','오늘의 우리 사진',(function(){var n=dleft();return n>0?'D-'+n+' 사진 · 매일 장면이 바뀌어요':'날마다 장면이 바뀌어요'})(),false,'id="k2"'):'')+
 optHTML('list','그날 한 장','우리 식순과 할 일을 사진 한 장으로',false,'id="k3"')+
 optHTML('paper','서약서 카드',vcount()?'지금까지 쓴 '+vcount()+'줄로 만들어요':'먼저 한 줄을 써요',false,'id="k4"')+
 optHTML('bow' in I?'bow':'smile','부모님께 보내는 한 장','부모님이 하실 일만 모았어요',false,'id="k5"')+'</div>');
 setCTA('',null);show3('duo');if($('#k1')){$('#k1').onclick=function(){filmAsk(makeHub)};$('#k2').onclick=function(){photoPage(makeHub)}}
 $('#k3').onclick=function(){dayCard(makeHub)};$('#k4').onclick=function(){if(vcount())vowCard(makeHub);else vowOne(vnext(),1)};$('#k5').onclick=function(){parCard(makeHub)}}
// ── 그림 도구 ──
var CF1='Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif',CF2='"Gowun Batang","Apple SD Gothic Neo","Noto Serif KR",serif';
function cvs(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rrc(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function wrapT(x,t,w){var o=[],l='';String(t).split(' ').forEach(function(s){var n=l?l+' '+s:s;if(x.measureText(n).width<=w){l=n;return}if(l)o.push(l);l=s;while(x.measureText(l).width>w&&l.length>1){var k=l.length;while(k>1&&x.measureText(l.slice(0,k)).width>w)k--;o.push(l.slice(0,k));l=l.slice(k)}});if(l)o.push(l);return o}
function ft(x,s,wt,f,c,al){x.font=wt+' '+s+'px '+(f||CF1);if(c)x.fillStyle=c;if(al)x.textAlign=al;x.textBaseline='alphabetic'}
function fitT(x,t,s,wt,f,w){do{ft(x,s,wt,f);if(x.measureText(t).width<=w)return s;s-=2}while(s>20);return s}
function fontsUp(cb){var d=false,go=function(){if(!d){d=true;cb()}};try{if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('700 40px "Gowun Batang"','결혼식'),document.fonts.load('400 40px "Gowun Batang"','결혼식')]).then(go,go)}catch(e){}setTimeout(go,1500)}
function snapTo(x,k,s,X,Y,w,h,wi,r){var c=null;try{lkUse();c=has3D()?W3D.snap(k,s,w,h,wi):null}catch(e){}x.save();rrc(x,X,Y,w,h,r||0.01);x.clip();if(c)x.drawImage(c,X,Y,w,h);else{x.fillStyle='#F3DDCB';x.fillRect(X,Y,w,h);ft(x,h*.3,700,CF1,'#B5674A','center');x.fillText('♥',X+w/2,Y+h*.6)}x.restore();return !!c}
// ── 결과 화면: 보내기 · 저장 ──
function outFree(){if(OUTU){try{URL.revokeObjectURL(OUTU)}catch(e){}OUTU=''}}
function inApp(){return /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV/i.test(navigator.userAgent)}
function outShare(blob,name,title){var n=$('#shn'),say=function(m){if(n)n.textContent=m},f=null;
 var dl=function(){if(inApp()){say(/^image/.test(blob.type)?'그림을 길게 누르면 저장할 수 있어요.':'여기서는 저장이 안 돼요. 메뉴에서 "다른 브라우저로 열기"를 누른 뒤 다시 만들어 주세요.');return}
  if(window.claude&&claude.use){claude.use('downloads').then(function(d){if(!d)return say('미리보기 화면에서는 저장할 수 없어요. 고객용 주소에서 해주세요.');return d.save({filename:name,data:blob}).then(function(){say('저장했어요.')})}).catch(function(){say('저장하지 않았어요.')});return}
  try{var a=document.createElement('a');a.href=OUTU;a.download=name;document.body.appendChild(a);a.click();a.parentNode.removeChild(a);say('휴대폰에 저장했어요. 사진첩이나 다운로드 폴더를 봐주세요.')}catch(e){say('저장이 안 돼요. 크롬이나 사파리에서 다시 해주세요.')}};
 try{f=new File([blob],name,{type:blob.type.split(';')[0]});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:title}).then(function(){say('보냈어요.')},function(e){if(!e||e.name!=='AbortError')dl()});return}}catch(e){}dl()}
var FILMP='';
// 식장 가는 길에 바로 읽을 수 있게 화면 가득 보여줘요
function bigPic(u){ovOff();var d=document.createElement('div');d.id='vwv';d.innerHTML='<img src="'+u+'" alt="" style="display:block;width:100%;border-radius:16px"><button id="vwx">닫기</button>';document.body.appendChild(d);$('#vwx').onclick=ovOff}
function outPage(tag,title,sub,blob,name,back,more){outFree();OUTU=URL.createObjectURL(blob);var v=/^video/.test(blob.type);
 frame(tag,head(title.replace(/<br>/g,'\n'),sub)+'<div class="outw">'+(v?'<video id="ov" src="'+OUTU+'" controls playsinline loop'+(FILMP?' poster="'+FILMP+'"':'')+'></video>':'<img id="ov" src="'+OUTU+'" alt="'+esc(title.replace(/<[^>]+>/g,' '))+'"><button class="tl big" id="ozm">크게 보기</button>')+'</div><div class="msg" id="shn" style="margin-top:6px"></div>'+(more||''));
 setCTA('보내기 · 저장하기',function(){outShare(blob,name,title.replace(/<[^>]+>/g,' '))},{prev:back,pl:'돌아가기'});if(!v){var zm=function(){bigPic(OUTU)};$('#ozm').onclick=zm;$('#ov').onclick=zm}if(v){try{var p=$('#ov').play();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
function outBusy(tag,t){frame(tag,'<div class="endw">'+head(t,'잠깐만 기다려 주세요.')+'</div>');setCTA('',null)}
function outImg(tag,title,sub,name,back,draw,more){clearT();P=null;var tk=++MKX;outBusy(tag,'그리고 있어요');fontsUp(function(){setTimeout(function(){if(tk!==MKX||!sh.querySelector('.endw'))return;var c=null;try{c=draw()}catch(e){window.MKE=e}
  if(!c){frame(tag,'<div class="endw"><div class="et">그림을 만들지 못했어요</div><p>화면을 새로 연 뒤 다시 해주세요.</p></div>');return setCTA('돌아가기',back)}
  c.toBlob(function(b){if(tk!==MKX)return;outPage(tag,title,sub,b,name,back,more)},'image/jpeg',.92)},30)})}
function cHead(x,W,t,s){ft(x,58,700,CF2,'#8A4A35','center');wrapT(x,t,W-120).forEach(function(l,i){x.fillText(l,W/2,96+i*70)});if(s){ft(x,30,600,CF1,'#A5796A','center');x.fillText(s,W/2,148)}}
function cFoot(x,W,H,t){ft(x,26,500,CF1,'#B99684','center');x.fillText(t||'편안해지는 결혼식 연습실',W/2,H-34)}
// ── 그날 한 장: 우리 식순 그대로 ──
var DAYT={'개식사':['대기 자리에서 숨 4 · 5 · 6 한 번'],'화촉 점화':['어머님들 순서예요. 어깨를 으쓱했다가 툭'],
'신랑 입장':{g:'"신랑 입장!"에 출발 · 멈춰서 인사 3번',b:'기다려요. 다음이 내 차례예요'},
'신부 입장':{g:'걸어오는 신부 얼굴을 봐요',b:'"입장" 신호에 출발 · 천천히 · 멈춰서 목례 1번'},
'부케 전달':{g:'부케 건네기 → 멈춰서 {E}께 인사 → 신부 손 받기',b:'부케 받기 → 신랑 손 잡기'},
'단상으로 · 하객 인사':['손잡고 단상으로 · 하객을 보고 함께 인사 1번'],'화동 · 화견 입장':['반지를 받고 함께 사진 한 장'],'예물 교환':['마주 보기 · 신랑 먼저, 그다음 신부'],
'혼인서약':['천천히 읽기 · 막히면 "후—" 하고 멈춘 줄부터'],'성혼선언':['하객을 보고 나란히 서서 듣기'],'축사':['축사하는 분을 보며 듣기'],'축가':['축가 부르는 분을 보며 듣기'],
'케이크 커팅':['함께 잡고 "셋!"에 · 카메라 보고 웃기'],'부모님 감사영상':['편하게 서서 화면 보기'],'부모님께 인사':['신부 측 먼저 · "인사"에 인사하고 안아드리기'],
'하객 여러분께 인사':['부모님과 나란히 · 신호에 함께 인사'],'덕담 · 하객 기립':{g:'하객 보기 · 신부에게 팔 내주기',b:'하객 보기 · 신랑 팔짱 끼기'},'행진':['"행진!"에 출발 · 양옆 하객을 보며 웃기'],'폐식 · 기념 촬영':['카메라를 보고 웃기']};
function dayLines(s){var d=DAYT[s.t],r=ROLE(),e=RN.e||'아버님',f=function(t){return t.replace(/\{E\}/g,e)};if(!d)return[String(s.body||'').replace(/<[^>]+>/g,'').split(/[.。]/)[0]];if(d.length)return d.slice();return r==='g'?[f(d.g)]:r==='b'?[f(d.b)]:['신랑: '+f(d.g),'신부: '+f(d.b)]}
function dayCanvas(){try{rhLoad()}catch(e){}var W=1080,L=rhOrder(),t=cvs(8,8).getContext('2d'),R=[],h=0,top=690;ft(t,40,500,CF1);L.forEach(function(s){var ls=[];dayLines(s).forEach(function(l){ls=ls.concat(wrapT(t,l,W-250))});var hh=92+ls.length*54;R.push([s.t,ls,hh]);h+=hh+14});
 var H=top+h+210,c=cvs(W,H),x=c.getContext('2d'),y=top;x.fillStyle='#FBF3EA';x.fillRect(0,0,W,H);var nm=nmLine(' ♥ ','');cHead(x,W,'그날 한 장',[nm,wdLine()].filter(Boolean).join(' · ')||'우리 식순 그대로');
 snapTo(x,'duo',2.2,50,184,W-100,470,1,34);
 R.forEach(function(r,i){x.fillStyle='#fff';rrc(x,50,y,W-100,r[2],26);x.fill();x.fillStyle='#B5674A';x.beginPath();x.arc(114,y+r[2]/2,32,0,7);x.fill();ft(x,30,800,CF1,'#fff','center');x.fillText(i+1,114,y+r[2]/2+11);ft(x,45,800,CF1,'#4A3329','left');x.fillText(r[0],174,y+62);ft(x,40,500,CF1,'#7A5A4C','left');r[1].forEach(function(l,k){x.fillText(l,174,y+118+k*54)});y+=r[2]+14});
 x.fillStyle='#8A4A35';rrc(x,50,y+10,W-100,96,26);x.fill();ft(x,33,700,CF1,'#fff','center');x.fillText('헷갈리면 사회자를 봐요. 다음 순서는 사회자가 말해요',W/2,y+69);cFoot(x,W,H);return c}
function dayCard(back){outImg('그날 한 장','그날은 이 한 장이면 돼요','당일 아침, 식장 가는 길에 한 번 보세요.','wedding-day.jpg',back||makeHub,dayCanvas,'<div class="msg" style="margin-top:4px">우리 식에 없는 순서는 리허설에서 끌 수 있어요.</div>')}
// ── 서약서 카드 ──
function vowCanvas(){var W=1080,L=vtext(),nm='',t=cvs(8,8).getContext('2d'),ls=[];ft(t,42,400,CF2);var last=L[L.length-1];if(/^신(랑|부) /.test(last)){nm=last;L=L.slice(0,-1)}L.forEach(function(l){ls=ls.concat(wrapT(t,l,W-240));ls.push('')});ls.pop();
 var hh=0;ls.forEach(function(l){hh+=l?66:26});var H=Math.max(1350,760+hh+190),c=cvs(W,H),x=c.getContext('2d');x.fillStyle='#F3E1D3';x.fillRect(0,0,W,H);x.fillStyle='#FFFDF8';rrc(x,46,46,W-92,H-92,40);x.fill();x.strokeStyle='#E3BFAA';x.lineWidth=3;rrc(x,64,64,W-128,H-128,30);x.stroke();
 snapTo(x,'vow',8.2,100,100,W-200,460,1.1,28);ft(x,54,700,CF2,'#8A4A35','center');x.fillText('우리의 약속',W/2,652);var y=652+Math.max(80,(H-660-190-hh)/2);ft(x,42,400,CF2,'#4A3329','center');ls.forEach(function(l){if(l){x.fillText(l,W/2,y);y+=66}else y+=26});
 ft(x,36,700,CF2,'#8A4A35','center');x.fillText(nm||nmLine(' · ',''),W/2,H-130);var d=wdLine();if(d){ft(x,27,500,CF1,'#A5796A','center');x.fillText(d,W/2,H-88)}return c}
function vowCard(back){outImg('서약서 카드','두 사람의 약속이<br>카드가 됐어요','하객 안내판이나 사진첩에 간직해도 좋아요.','our-vow.jpg',back||makeHub,vowCanvas)}
// ── 부모님께 보내는 한 장 ──
function parRows(){try{rhLoad()}catch(e){}var o=[['도착','예식 1시간 ~ 1시간 30분 전에 오셔서 하객을 맞아주세요']];if(RO.hwa)o.push(['화촉 점화','어머님 두 분이 함께 걸어가 불을 켜요 → 서로 맞절 → 하객께 인사']);if(RO.esc)o.push(['신부와 함께 입장하실 때','천천히 걸어요 → 신랑의 인사를 받고 신부 손을 건네요 → 하객께 인사하고 자리로']);
 o.push(['저희가 인사드릴 때','신부 측 먼저예요. 앉아서 인사를 받으시고, 일어나 안아주세요'],['무대로 올라오실 때','사회자가 모시면 저희 옆에 나란히 서서 하객께 함께 인사해요'],['식이 끝나면','바로 가족사진을 찍어요. 멀리 가지 말아 주세요']);return o}
function parCanvas(){var W=1080,R=parRows(),t=cvs(8,8).getContext('2d'),h=0,top=700;ft(t,46,500,CF1);R=R.map(function(r){var ls=wrapT(t,r[1],W-190),hh=104+ls.length*62;h+=hh+18;return[r[0],ls,hh]});var H=top+h+290,c=cvs(W,H),x=c.getContext('2d'),y=top;x.fillStyle='#FBF3EA';x.fillRect(0,0,W,H);
 cHead(x,W,'부모님, 이것만 아시면 돼요',wdLine()||'결혼식 날 하실 일');snapTo(x,'allBow',.6,50,184,W-100,480,1.1,34);
 R.forEach(function(r){x.fillStyle='#fff';rrc(x,50,y,W-100,r[2],28);x.fill();ft(x,50,800,CF1,'#B5674A','left');x.fillText(r[0],92,y+72);ft(x,46,500,CF1,'#4A3329','left');r[1].forEach(function(l,k){x.fillText(l,92,y+136+k*62)});y+=r[2]+18});
 x.fillStyle='#8A4A35';rrc(x,50,y+8,W-100,148,28);x.fill();ft(x,36,700,CF1,'#fff','center');x.fillText('순서를 틀리셔도 괜찮아요',W/2,y+66);x.fillText('사회자가 먼저 말해 드려요',W/2,y+118);ft(x,32,700,CF2,'#8A4A35','center');x.fillText(nmLine(' · ','')?nmLine(' · ','')+' 드림':'사랑을 담아',W/2,H-62);return c}
function parCard(back){outImg('부모님께','부모님께 보내드리세요','카카오톡으로 보내면 글자가 크게 보여요.','for-parents.jpg',back||makeHub,parCanvas,'<div class="msg" style="margin-top:4px">화촉 점화와 함께 입장은 우리 식순에 있을 때만 나와요.</div>')}
// ── 오늘의 우리 사진: 날마다 다른 장면 ──
var PHS=[['duo',2.2,1.5,'두 사람이 주인공이에요'],['vow',8.2,1.6,'오늘도 약속해요'],['ring',2,1.5,'반지를 끼워주는 순간'],['cake',5.6,1.5,'하나, 둘, 셋!'],['out',6,1.5,'웃으며 걸어 나가요'],['stand',2.4,1.5,'이대로 서 있기만 해도 좋아요']];
function photoCanvas(k){var W=1080,H=1350,c=cvs(W,H),x=c.getContext('2d'),p=PHS[k%PHS.length],n=dleft();snapTo(x,p[0],p[1],0,0,W,H,p[2]);var g=x.createLinearGradient(0,H-420,0,H);g.addColorStop(0,'rgba(90,45,30,0)');g.addColorStop(1,'rgba(90,45,30,.82)');x.fillStyle=g;x.fillRect(0,H-420,W,420);
 var big=!isDemo()&&n>0?'D-'+n:!isDemo()&&n===0?'오늘이에요':'우리, 결혼해요';ft(x,96,700,CF2,'#fff','center');x.fillText(big,W/2,H-190);var nm=nmLine(' ♥ ','');ft(x,44,700,CF1,'#fff','center');x.fillText(nm||p[3],W/2,H-116);ft(x,24,500,CF1,'rgba(255,255,255,.8)','center');x.fillText(isDemo()?'현모양처 서원 · 편안해지는 결혼식 연습실':'편안해지는 결혼식 연습실',W/2,H-46);return c}
function photoPage(back,k){if(typeof k!=='number')k=dnum()%PHS.length;outImg('우리 사진','오늘의 우리 사진','메신저 사진으로 바꾸거나 짝꿍에게 보내요.','our-photo.jpg',back||makeHub,function(){return photoCanvas(k)},'<div class="opts" style="margin-top:12px"><button class="opt" id="pnx"><span>다른 장면으로 바꾸기</span><em>›</em></button></div>');
 var w=setInterval(function(){var b=$('#pnx');if(b){clearInterval(w);b.onclick=function(){photoPage(back,k+1)}}},120);T.push(w)}
// ── 미리보기 영상: 3D 장면을 이어 그려서 녹화 ──
function filmType(){if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)return '';var a=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];for(var i=0;i<a.length;i++)try{if(MediaRecorder.isTypeSupported(a[i]))return a[i]}catch(e){}return ''}
function filmCuts(){try{rhLoad()}catch(e){}var v=VL(),l='';for(var i=0;i<VQ.length&&!l;i++)if(v[i])l=vline(i);if(l.length>34)l='';
 return[['duo',.9,2.6,1.75,'',''],['gin',1.7,3.1,1.45,'신랑 입장','걷고, 멈춰서, 인사해요'],[RO.esc||isDemo()?'bin':'binS',.6,3.1,1.5,'신부 입장','신랑 얼굴을 보며 천천히'],['vow',5.5,3.3,1.65,'혼인서약',l||'마지막 줄은 서로를 보며'],['pHug',.7,3,1.9,'부모님께 인사','두 팔을 벌려 꼭'],['out',5.6,3.1,1.55,'행진','웃으며 걸어 나가요'],['duo',4.9,2.8,1.75,'','']]}
function filmAsk(back,after){clearT();P=null;back=typeof back==='function'?back:makeHub;if(!has3D()){return photoPage(back)}
 var ok=!!filmType();frame('미리보기 영상',head('두 사람이 주인공인\n21초 영상이에요','입장부터 행진까지 이어져요. 만드는 동안 화면을 켜 두세요.')+box3('out','quiet')+nmBox()+(ok?'':'<div class="msg">이 브라우저는 영상을 만들 수 없어서 사진으로 만들어 드려요.</div>'));
 show3('out');nmWire();setCTA(ok?'영상 만들기':'사진 만들기',function(){if(ok)filmMake(back,after);else photoPage(back)},{prev:back,pl:'이전'})}
function filmMusic(ac,dst,len){ // 직접 만든 잔잔한 오르골 가락 (저작권 걱정이 없어요)
 var g=ac.createGain();g.gain.value=.22;g.connect(dst);var C=[[60,64,67,72],[67,71,74,79],[69,72,76,81],[65,69,72,77]],M=[76,79,84,83,81,79,76,74,72,76,81,79,77,76,74,72],b=.36,n=0,t0=ac.currentTime+.05;
 var note=function(m,t,v,d){var o=ac.createOscillator(),p=ac.createOscillator(),e=ac.createGain(),q=ac.createGain(),f=440*Math.pow(2,(m-69)/12);o.type='sine';p.type='sine';o.frequency.value=f;p.frequency.value=f*4;q.gain.value=.12;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.012);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(e);p.connect(q);q.connect(e);e.connect(g);o.start(t);p.start(t);o.stop(t+d+.05);p.stop(t+d+.05)};
 for(var t=0;t<len-1.6;t+=b,n++){var c=C[(n>>3)%4];note(c[[0,2,1,3,2,1,3,2][n%8]],t0+t,.32,1.3);if(n%8===0)note(c[0]-12,t0+t,.4,2.6);if(n%2===0)note(M[(n/2)%16],t0+t,.5,1.8)}
 [60,64,67,72,76].forEach(function(m,i){note(m,t0+len-1.5+i*.05,.42,1.4)});g.gain.setValueAtTime(.22,t0+len-.5);g.gain.linearRampToValueAtTime(.0001,t0+len)}
function filmMake(back,after){clearT();P=null;lkUse();var tk=++MKX,K=filmCuts(),W=720,H=1280,c=cvs(W,H),x=c.getContext('2d'),ty=filmType(),A=[],tot=0,cur=-1,st=0,rec=null,ch=[],ac=null,dead=false,done=false,pst=false,dem=isDemo();FILMP='';K.forEach(function(k){A.push(tot);tot+=k[2]});if(window.__fast&&!window.__film)tot=Math.min(tot,99);
 frame('미리보기 영상',head('찍고 있어요','화면을 켜 둔 채로 21초만 기다려 주세요.')+'<div class="filmw"><div id="h3" class="h3 filmb"></div></div><div class="fbar"><i id="fb"></i></div><div class="msg" id="shn"></div>');
 c.className='filmc';c.setAttribute('role','img');c.setAttribute('aria-label','만들고 있는 결혼식 미리보기 영상');sh.querySelector('.filmw').appendChild(c);
 var stop=function(){dead=true;clearInterval(tm);document.removeEventListener('visibilitychange',hid);W3D.film(null);if(ac)try{ac.close()}catch(e){}},
 bad=function(m){if(dead)return;stop();try{if(rec&&rec.state!=='inactive'){rec.onstop=null;rec.stop()}}catch(e){}if(tk!==MKX)return;frame('미리보기 영상','<div class="endw"><div class="et">'+m+'</div><p>버튼을 누르면 처음부터 다시 만들어요.</p></div>');setCTA('다시 만들기',function(){filmMake(back,after)},{prev:back,pl:'돌아가기'})},
 hid=function(){if(document.hidden)bad('화면이 꺼져서 멈췄어요')},
 text=function(e,k,u,len){var nm=nmLine(' ♥ ','우리의 결혼식'),dt=wdLine(),al=Math.max(0,Math.min(1,u/.5,(len-u)/.35)),a0=k===0||k===K.length-1,g;
  x.save();if(a0){g=x.createLinearGradient(0,H-460,0,H);g.addColorStop(0,'rgba(90,45,30,0)');g.addColorStop(1,'rgba(90,45,30,.86)');x.fillStyle=g;x.fillRect(0,H-460,W,460);x.globalAlpha=k?al:Math.min(1,u/.4);var s=fitT(x,nm,74,700,CF2,W-90);ft(x,s,700,CF2,'#fff','center');x.fillText(nm,W/2,H-196);ft(x,30,600,CF1,'#fff','center');x.fillText(k?(dt?dt+', 곧 만나요':'그날도 이렇게 웃어요'):(dt||'결혼식 미리보기'),W/2,H-134);ft(x,20,500,CF1,'rgba(255,255,255,.85)','center');x.fillText(dem?'현모양처 서원 · 편안해지는 결혼식 연습실':'편안해지는 결혼식 연습실',W/2,H-56)}
  else{x.globalAlpha=al;x.fillStyle='rgba(255,251,246,.94)';x.shadowColor='rgba(90,45,20,.25)';x.shadowBlur=22;rrc(x,56,H-250,W-112,158,36);x.fill();x.shadowBlur=0;ft(x,46,700,CF2,'#8A4A35','center');x.fillText(K[k][4],W/2,H-178);var sz=fitT(x,K[k][5],29,500,CF1,W-170);ft(x,sz,500,CF1,'#6b4a3c','center');x.fillText(K[k][5],W/2,H-126)}x.restore();
  var f=Math.max(0,1-u/.28,k<K.length-1?1-(len-u)/.22:0);if(f>0&&!(k===0&&u<.3)){x.fillStyle='rgba(255,250,244,'+Math.min(1,f)+')';x.fillRect(0,0,W,H)}},
 at=function(){return(performance.now()-st)/1000},
 paint=function(a,b){if(dead||cur<0)return;var e=Math.min(tot-.01,at()),u=e-A[cur];x.drawImage(a,0,0,W,H);x.drawImage(b,0,0,W,H);text(e,cur,u,K[cur][2]);if(!pst&&cur===0&&u>.9){pst=true;try{FILMP=c.toDataURL('image/jpeg',.8)}catch(q){}}var bar=$('#fb');if(bar)bar.style.width=(e/tot*100)+'%'},
 cut=function(i){cur=i;var h=$('#h3');if(!h||!W3D.shot(h,K[i][0],K[i][1],K[i][3]))bad('영상을 만들지 못했어요')},
 end=function(){if(done||dead)return;done=true;try{rec.stop()}catch(e){bad('영상을 만들지 못했어요')}},
 tick=function(){if(dead)return;if(tk!==MKX||!c.isConnected){stop();try{rec.onstop=null;rec.stop()}catch(e){}return}var e=at();if(e>=tot)return end();var i=0;while(i<K.length-1&&e>=A[i+1])i++;if(i!==cur)cut(i)},tm=null;
 document.addEventListener('visibilitychange',hid);W3D.film(paint,W);fontsUp(function(){if(dead||tk!==MKX)return;try{cut(0);st=performance.now();var sm=c.captureStream(30);
   try{ac=FAC||new(window.AudioContext||window.webkitAudioContext)();FAC=null;if(ac.resume)ac.resume();var d=ac.createMediaStreamDestination();filmMusic(ac,d,tot);d.stream.getAudioTracks().forEach(function(t){sm.addTrack(t)})}catch(e){}
   rec=new MediaRecorder(sm,{mimeType:ty,videoBitsPerSecond:4e6});rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};rec.onerror=function(){bad('영상을 만들지 못했어요')};
   rec.onstop=function(){if(dead)return;stop();if(tk!==MKX)return;var b=new Blob(ch,{type:ty.split(';')[0]});if(b.size<2000)return bad2();S.t.fm=1;if(!isDemo())save();outPage('미리보기 영상',nmLine(' ♥ ','')?esc(nmLine(' ♥ '))+'의<br>결혼식 미리보기':'우리 결혼식 미리보기','소리를 켜고 봐요. 짝꿍에게 보내 보세요.',b,'wedding-preview.'+(/mp4/.test(ty)?'mp4':'webm'),back,after?after():'');if(window.outAfter){outAfter();outAfter=null}};
   var bad2=function(){dead=false;bad('영상을 만들지 못했어요')};rec.start(500);st=performance.now();tm=setInterval(tick,30)}catch(e){window.MKE=e;bad('영상을 만들지 못했어요')}});
 try{FAC=new(window.AudioContext||window.webkitAudioContext)();if(FAC.resume)FAC.resume()}catch(e){FAC=null}
 setCTA('',null)}
var FAC=null,outAfter=null;
I.film=ic('<rect x="24" y="34" width="72" height="52" rx="10"/><path d="M53 49v22l19-11z"/>');I.bell=ic('<path d="M38 78h44c-6-6-6-12-6-22a16 16 0 0 0-32 0c0 10 0 16-6 22z"/><path d="M54 86a6 6 0 0 0 12 0"/>');I.cam=ic('<path d="M24 46h18l7-10h22l7 10h18v40H24z"/><circle cx="60" cy="65" r="12"/>');
// ── 무료 체험: 우리 둘 꾸미고 영상까지 ──
function demoMake(){lookPage(function(){filmAsk(demoMake0,demoAfter)},'이대로 영상 만들기',demoHome)}
function demoMake0(){demoMake()}
function demoAfter(){outAfter=function(){var b=$('#dgo');if(b)b.onclick=demoPick};return '<div class="opts" style="margin-top:12px"><button class="opt" id="dgo"><span>영상처럼 그날도 웃으려면<small>내 걱정 하나를 골라 보세요</small></span><em>›</em></button></div>'}
lkUse();
