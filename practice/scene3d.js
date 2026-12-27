/* 편안해지는 결혼식 연습실 · 움직이는 3D 그림
   이음의 입체 인물 방식을 결혼식장으로 옮긴 것. 바깥 파일 없이 이 파일 하나로 그린다.
   쓰는 법: W3D.ok() → W3D.show(담을 칸, 장면 이름, {role:'g'|'b'|'both'}) → 칸이 사라지면 저절로 멈춘다 */
(function(){
'use strict';
var M=Math,sin=M.sin,cos=M.cos,PI=M.PI,abs=M.abs,min=M.min,max=M.max,hypot=M.hypot,floor=M.floor,sqrt=M.sqrt,atan2=M.atan2;
var lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>min(b,max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
var sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{var l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
var mul=(a,b)=>{var o=new Float32Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
var TR=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),SC=(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]);
var RX=a=>new Float32Array([1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1]),RY=a=>new Float32Array([cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1]),RZ=a=>new Float32Array([cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1]);
var about=(p,m)=>mul(mul(TR(p[0],p[1],p[2]),m),TR(-p[0],-p[1],-p[2])),at=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
var wrap=a=>atan2(sin(a),cos(a)),rnd=n=>{var x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)},hex=h=>{var n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>M.pow(v/255,2.2))};
var IDM=TR(0,0,0);

/* ═════ 인물 모양 ═════ 뼈: 0 골반 1 가슴 2 머리 3·4 손 5·6 발 7 눈 8 벌린 입 9 웃는 입
   색: 0 살 1 윗옷 2 아래옷 3 머리 4 신발 5 흰색 6 눈 7 입 8 포인트 9 팔 */
var HIP=.62,WAIST=.74,NECK=1.1,HC=[0,1.335,0],HR=.235;
var mesh=()=>({v:[],i:[]});
function surf(M,nu,nv,f,bone,col,a0=0,a1=PI*2){var b0=M.v.length/11,e=.004;for(var j=0;j<=nv;j++)for(var i=0;i<=nu;i++){var u=lerp(a0,a1,i/nu),v=cl(j/nv,.002,.998),p=f(u,v),n=nor(cross(sub(f(u,v+e),f(u,v-e)),sub(f(u+e,v),f(u-e,v)))),b=typeof bone==='function'?bone(p):[bone,bone,0];M.v.push(p[0],p[1],p[2],n[0],n[1],n[2],b[0],b[1],b[2],0,col)}
 for(j=0;j<nv;j++)for(i=0;i<nu;i++){var a=b0+j*(nu+1)+i;M.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
var dir=(u,v)=>[sin(u)*sin(v*PI),cos(v*PI),cos(u)*sin(v*PI)];
var egg=(M,c,r,bone,col,nu=14,nv=10,R=null)=>surf(M,nu,nv,(u,v)=>{var d=dir(u,v),q=[d[0]*r[0],d[1]*r[1],d[2]*r[2]];return add(c,R?at(R,q):q)},bone,col);
var skull=(d,k=1)=>{var lo=max(0,-d[1]),w=1-.13*lo*lo;return[HC[0]+d[0]*HR*.98*w*k,HC[1]+d[1]*HR*1.02*k,HC[2]+d[2]*HR*.96*(1-.05*lo)*k]};
var spl=(pts,v)=>{var s=v*(pts.length-1),i=min(pts.length-2,floor(s)),k=s-i,P=j=>pts[cl(j,0,pts.length-1)];return q=>{var a=P(i-1)[q],b=P(i)[q],c=P(i+1)[q],d=P(i+2)[q];return .5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k)}};
var lathe=(M,pts,bone,col,wav,nu=28,nv=26)=>surf(M,nu,nv,(u,v)=>{var h=spl(pts,v),w=wav?wav(u,v):1;return[sin(u)*max(.001,h(1))*w,h(0),cos(u)*max(.001,h(2))*w+(h(3)||0)]},bone,col);
function limb(M,id,r0,r1,r2,col){var b0=M.v.length/11,nu=14,rows=[];for(var a=0;a<=4;a++){var q=a/4*PI/2;rows.push([0,r0*sin(q)+.0005,-cos(q),-r0*cos(q)])}for(var j=1;j<=18;j++){var t=j/18;rows.push([t,t<.5?lerp(r0,r1,t*2):lerp(r1,r2,t*2-1),.06,0])}for(a=1;a<=4;a++){q=a/4*PI/2;rows.push([1,r2*cos(q)+.0005,sin(q),r2*sin(q)])}
 rows.forEach(r=>{for(var i=0;i<=nu;i++){var u=i/nu*PI*2;M.v.push(r[0],cos(u),sin(u),r[1],r[2],r[3],id,0,0,1,col)}});for(j=0;j<rows.length-1;j++)for(var i=0;i<nu;i++){a=b0+j*(nu+1)+i;M.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
var TOR=[[1.125,.001,.001,0],[1.12,.05,.048,-.004],[1.095,.088,.074,-.004],[1.055,.145,.1,-.002],[.99,.176,.118,0],[.9,.172,.124,.004],[.8,.168,.126,.006],[.7,.178,.134,.006],[.625,.184,.14,.004],[.592,.176,.133,.003],[.6,.13,.1,0],[.62,.001,.001,0]];
var torZ=(x,y)=>{for(var i=0;i<9;i++)if(TOR[i][0]>=y&&TOR[i+1][0]<=y){var k=(TOR[i][0]-y)/(TOR[i][0]-TOR[i+1][0]),rx=lerp(TOR[i][1],TOR[i+1][1],k),rz=lerp(TOR[i][2],TOR[i+1][2],k);return rz*sqrt(max(0,1-x*x/(rx*rx)))+lerp(TOR[i][3],TOR[i+1][3],k)}return .1};
var spine=p=>[0,1,sm(.64,.86,p[1])];
function face(M){
 egg(M,[0,1.13,0],[.056,.085,.056],1,0);
 surf(M,34,26,(u,v)=>skull(dir(u,v)),2,0);
 [-1,1].forEach(s=>{egg(M,[s*.229,1.315,-.012],[.026,.043,.03],2,0,12,8);
  var q=a=>skull(nor([sin(a[0])*cos(a[1]),sin(a[1]),cos(a[0])*cos(a[1])])),e=q([s*.36,-.03]);
  egg(M,add(e,[0,0,-.003]),[.021,.031,.013],7,6,12,10,RY(s*.36));egg(M,add(e,[-.006,.011,.0095]),[.0062,.0075,.004],7,5,8,6);
  egg(M,add(q([s*.37,.27]),[0,0,-.002]),[.034,.0068,.009],2,3,10,6,mul(RY(s*.37),RZ(-s*.05)))});
 egg(M,add(skull(nor([0,-.12,1])),[0,0,.001]),[.018,.016,.017],2,0,10,8);
 egg(M,add(skull(nor([0,-.4,1])),[0,0,-.004]),[.036,.027,.012],8,7,14,10,RX(.38));
 surf(M,8,14,(u,v)=>{var a=(v-.5)*2,c=skull(nor([a*.25,-.42+.15*a*a,1])),r=.0078*sqrt(max(.02,1-a*a*a*a));return add(c,[sin(u)*r*.3,cos(u)*r,sin(u)*r])},9,7)}
function arms(M,col,cuff,fat=1){[-1,1].forEach(s=>{limb(M,s<0?0:1,.053*fat,.045*fat,.036*(fat>1?1.5:1),col);
  var h=s<0?3:4;egg(M,[0,.052,0],[.031,.054,.042],h,0,12,10);egg(M,[s*.004,.036,.036],[.015,.033,.016],h,0,8,8,RX(.55));
  if(cuff!==null)surf(M,14,6,(u,v)=>{var a=v*PI*2,R=.034+.01*cos(a);return[sin(u)*R,.004+.012*sin(a),cos(u)*R]},h,cuff)})}
function legs(M){egg(M,[0,.6,0],[.152,.1,.118],0,2,20,12);[-1,1].forEach(s=>{limb(M,s<0?2:3,.074,.062,.052,2);
  var f=s<0?5:6;surf(M,18,12,(u,v)=>{var d=dir(u,v);return[d[0]*.058*(1+.12*d[2]),max(-.002,.04+d[1]*(.05-.012*d[2])),.036+d[2]*.108]},f,4);surf(M,18,6,(u,v)=>{var d=dir(u,v);return[d[0]*.063*(1+.12*d[2]),cl(.012+d[1]*.03,0,.02),.036+d[2]*.114]},f,8)})}
var BODY={
 suitS(){return BODY.suit(1)},
 suit(mcS){var M=mesh();lathe(M,TOR,spine,1);
  // 셔츠 앞판, 깃, 나비넥타이
  surf(M,8,14,(u,v)=>{var y=lerp(1.105,.8,v),x=u*lerp(.066,.002,v);return[x,y,torZ(x,y)+.004]},spine,5,-1,1);
  [-1,1].forEach(s=>surf(M,4,12,(u,v)=>{var y=lerp(1.1,.79,v),w=lerp(.066,.002,v),x=s*(w+u*lerp(.02,.034,sin(v*PI))),X=x;return[X,y,torZ(X,y)+.008]},spine,9,s<0?1:0,s<0?0:1));
  surf(M,24,8,(u,v)=>{var a=v*PI*2,R=.066+.016*cos(a);return[sin(u)*R*1.04,1.118+.02*sin(a),cos(u)*R]},1,5);
  [-1,1].forEach(s=>egg(M,[s*.027,1.092,.088],[.026,.017,.011],1,mcS?6:8,10,8,RZ(s*.18)));egg(M,[0,1.092,.093],[.009,.01,.009],1,mcS?6:8,8,6);
  egg(M,[.088,.985,torZ(.088,.985)+.012],mcS?[.022,.022,.014]:[.017,.017,.012],1,mcS?8:7,10,8);
  face(M);arms(M,1,5);legs(M);return M},
 dress(){var M=mesh();lathe(M,TOR.map(p=>[p[0],p[1]*.97,p[2]*.97,p[3]]),spine,0);
  lathe(M,[[.992,.166,.105,0],[.996,.182,.126,.002],[.96,.184,.131,.004],[.88,.177,.135,.006],[.78,.176,.136,.006],[.7,.186,.146,.006],[.62,.196,.155,.004]],spine,1);
  lathe(M,[[.8,.172,.132,.005],[.74,.192,.152,.003],[.68,.212,.178,0],[.58,.25,.22,-.01],[.4,.318,.295,-.03],[.2,.37,.36,-.06],[.03,.4,.41,-.085],[.004,.395,.405,-.085]],0,1,(u,v)=>1+.028*v*sin(u*11),66,24);
  surf(M,30,6,(u,v)=>{var a=v*PI*2;return[sin(u)*(.186+.011*cos(a)),.765+.02*sin(a),cos(u)*(.146+.011*cos(a))+.005]},spine,5);
  face(M);arms(M,0,null);
  [-1,1].forEach(s=>egg(M,add(HC,[s*.236,-.075,.0]),[.012,.016,.012],2,5,8,6));return M},
 hanbok(){var M=mesh();lathe(M,TOR.map(p=>p[0]<.75?[p[0]+.13,p[1]*.96,p[2],p[3]]:p),spine,1);
  lathe(M,[[.95,.15,.118,.004],[.86,.19,.16,0],[.7,.265,.24,-.005],[.45,.335,.32,-.01],[.2,.365,.355,-.015],[.03,.37,.365,-.02],[.004,.365,.36,-.02]],p=>[0,1,sm(.72,.95,p[1])],2,(u,v)=>1+.022*v*sin(u*14),70,24);
  surf(M,24,8,(u,v)=>{var a=v*PI*2,R=.068+.014*cos(a);return[sin(u)*R*1.04,1.112+.02*sin(a),cos(u)*R]},1,5);
  surf(M,3,8,(u,v)=>{var y=lerp(1.0,.76,v),x=.03+u*.022;return[x,y,torZ(.03,max(y,.8))+.02+.015*v]},spine,8,0,1);
  face(M);arms(M,1,5,1.25);return M}
};
var hairM=(H)=>{var M=mesh();surf(M,64,40,(u,v)=>{var d=dir(u,v),w=wrap(u),a=abs(w),s=sm((H.e||[.62,1.15])[0],(H.e||[.62,1.15])[1],a),b=sm(1.7,2.5,a),L=lerp(lerp(H.f+H.w(w)*(1-s),H.s,s),H.b,b),k=sm(L-.07,L+.1,d[1]),top=.02*max(0,d[1]);return skull(d,lerp(.88,1+H.k(w,d[1])+top,k))},2,3);H.x&&H.x(M);return M};
var tiara=M=>{for(var i=0;i<9;i++){var a=(i-4)*.2,q=skull(nor([sin(a)*.9,.93-.2*abs(a),.42]),1.1);egg(M,q,[.0125,.0125,.0125],2,5,8,6)}};
// 안경
function glassM(){var M=mesh();[-1,1].forEach(s=>{var q=a=>skull(nor([sin(a[0])*cos(a[1]),sin(a[1]),cos(a[0])*cos(a[1])]),1.06),R=mul(RY(s*.3),RX(0)),c=q([s*.37,-.03]);surf(M,24,8,(u,v)=>{var a=v*PI*2,rr=.062+.0052*cos(a);return add(c,at(R,[sin(u)*rr,cos(u)*rr*.92,.0052*sin(a)]))},2,6);
  var e=add(c,at(R,[s*.062,.008,0])),f=[s*.238,1.33,.0];surf(M,8,6,(u,v)=>{var m=[lerp(e[0],f[0]+s*.016,v),lerp(e[1],f[1],v),lerp(e[2],f[2],v)];return[m[0]+cos(u)*.0045,m[1]+sin(u)*.0045,m[2]]},2,6)});
 egg(M,add(skull(nor([0,.02,1]),1.06),[0,0,.003]),[.026,.005,.005],2,6,8,6);return M}
var HAIR={
 g:()=>hairM({f:.44,s:.12,b:-.5,k:u=>.09+.03*cos(u-.6),w:u=>.07*sin(u*2+.6)}),
 m:()=>hairM({f:.5,s:.12,b:-.5,k:u=>.075+.03*cos(u+.7),w:u=>.05*sin(u*2-.6)}),
 g2:()=>hairM({f:.3,s:.06,b:-.52,k:(u,y)=>.1+.02*sm(.2,.9,y),w:u=>.045*sin(u*5)}),
 g3:()=>hairM({f:.4,s:.06,b:-.5,k:(u,y)=>.125+.03*sin(u*8)*sin(y*10),w:u=>.05*sin(u*7)}),
 b:()=>hairM({f:.47,s:.02,b:-.4,e:[.7,1.25],k:()=>.07,w:u=>.1*abs(u),x:M=>{egg(M,[0,1.4,-.255],[.092,.085,.07],2,3,16,12);tiara(M)}}),
 o:()=>hairM({f:.47,s:.02,b:-.4,e:[.7,1.25],k:()=>.07,w:u=>.1*abs(u),x:M=>egg(M,[0,1.4,-.255],[.092,.085,.07],2,3,16,12)}),
 b2:()=>hairM({f:.46,s:-.62,b:-.8,e:[1.05,1.45],k:(u,y)=>.075+.03*sm(.9,1.7,abs(u))*sm(.5,-.3,y),w:u=>.1*abs(u),x:M=>{surf(M,28,18,(u,v)=>{var y=lerp(1.3,.86,v),q=sin(min(1,v*1.25+.18)*PI*.62),rx=.245*q*(1-.22*v),rz=.17*q*(1-.2*v);return[sin(u)*rx*(1+.03*sin(u*9+v*5)),y,-.115-cos(u-PI)*0+cos(u)*rz-.03*v]},p=>[2,1,sm(1.12,.95,p[1])],3);tiara(M)}}),
 b3:()=>hairM({f:.36,s:-.72,b:-.86,e:[1.0,1.35],k:(u,y)=>.085+.075*sm(.8,1.6,abs(u))*sm(.45,-.45,y),w:u=>.05*sin(u*3+.4),x:M=>tiara(M)}),
 k:()=>hairM({f:.4,s:-.35,b:-.6,e:[1.12,1.5],k:()=>.085,w:u=>.04*sin(u*3)})
};
// 면사포: 비치는 천
function veilM(){var M=mesh();surf(M,26,26,(u,v)=>{var y=lerp(1.47,.26,v),q=1-M_pow(max(0,1-v),2.2),rx=lerp(.05,.34,q)*(1+.05*sin(u*9)*v),rz=lerp(.03,.3,q);return[sin(u)*rx,y,cos(u)*rz-lerp(.27,.12,M_pow(v,.5))]},p=>[1,2,sm(.95,1.25,p[1])],5,PI-1.3,PI+1.3);egg(M,[0,1.47,-.29],[.055,.022,.03],2,5,12,8);return M}
var M_pow=M.pow;

/* ═════ 식장 · 소품 (움직이지 않는 물건) ═════ */
var sm3=()=>({v:[],i:[]});
function sfc(Q,nu,nv,f,col,a0=0,a1=PI*2){var b0=Q.v.length/9,e=.004,c=typeof col==='string'?hex(col):col;for(var j=0;j<=nv;j++)for(var i=0;i<=nu;i++){var u=lerp(a0,a1,i/nu),v=cl(j/nv,.002,.998),p=f(u,v),n=nor(cross(sub(f(u,v+e),f(u,v-e)),sub(f(u+e,v),f(u-e,v))));Q.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2])}
 for(j=0;j<nv;j++)for(i=0;i<nu;i++){var a=b0+j*(nu+1)+i;Q.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
var ball=(Q,c,r,col,nu=9,nv=6)=>sfc(Q,nu,nv,(u,v)=>{var d=dir(u,v);return[c[0]+d[0]*r[0],c[1]+d[1]*r[1],c[2]+d[2]*r[2]]},col);
var cyl=(Q,c,r0,r1,h,col,nu=12)=>{sfc(Q,nu,3,(u,v)=>{var r=lerp(r1,r0,v);return[c[0]+sin(u)*r,c[1]+h*(1-v),c[2]+cos(u)*r]},col);disc(Q,[c[0],c[1]+h,c[2]],r1,col,nu)};
var disc=(Q,c,r,col,nu=12)=>{var b=Q.v.length/9,k=typeof col==='string'?hex(col):col;Q.v.push(c[0],c[1],c[2],0,1,0,k[0],k[1],k[2]);for(var i=0;i<=nu;i++){var a=i/nu*PI*2;Q.v.push(c[0]+sin(a)*r,c[1],c[2]+cos(a)*r,0,1,0,k[0],k[1],k[2])}for(i=0;i<nu;i++)Q.i.push(b,b+1+i,b+2+i)};
function box(Q,c,s,col,ry=0){var k=typeof col==='string'?hex(col):col,R=RY(ry);[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].forEach(n=>{var u=abs(n[1])?[1,0,0]:[0,1,0],w=cross(n,u),b=Q.v.length/9;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(q=>{var p=[0,1,2].map(i=>(n[i]+u[i]*q[0]+w[i]*q[1])*s[i]/2),P=at(R,p),N=at(R,n);Q.v.push(P[0]+c[0],P[1]+c[1],P[2]+c[2],N[0],N[1],N[2],k[0],k[1],k[2])});Q.i.push(b,b+1,b+2,b,b+2,b+3)})}
var FL=['#f6c9bb','#ffffff','#eba793','#fbe3d6','#d98a74'],GR='#9db38c';
function bloom(Q,c,R,n,seed,flat=.8){for(var i=0;i<n;i++){var a=rnd(seed+i*3)*6.28,h=rnd(seed+i*3+1)*2-1,q=sqrt(1-h*h),r=R*(.22+rnd(seed+i)*.12);ball(Q,[c[0]+cos(a)*q*R*.8,c[1]+h*R*.8*flat,c[2]+sin(a)*q*R*.8],[r,r*.86,r],i%6===5?GR:FL[((i+seed)%5+5)%5|0],8,6)}}
function guest(Q,x,z,i,y=0){var S=['#d9a88d','#a9bc9c','#8b9bb0','#c9b5a8','#e3b39c','#6d6a75','#b8c7cf','#caa0a0'][i%8],H=['#33251f','#2a2529','#5a3d2a','#463229'][(i*3)%4],K=['#ffd2b0','#f7c39c','#ffdabd'][i%3];
 ball(Q,[x,y+.62,z+.02],[.165,.24,.13],S,12,8);ball(Q,[x,y+.44,z-.12],[.16,.08,.2],['#4a4a55','#7b6a5e','#3d4658'][i%3],10,6);
 ball(Q,[x,y+1.0,z],[.155,.165,.155],K,14,10);sfc(Q,14,8,(u,v)=>{var d=dir(u,v),f=d[2]<0?sm(-1,.1,d[2]):1,k=lerp(.9,1.13,sm(.25-f*.75,.45-f*.75,d[1]));return[x+d[0]*.155*k,y+1.0+d[1]*.165*k,z+d[2]*.155*k]},H);
 [-1,1].forEach(s=>ball(Q,[x+s*.052,y+1.0,z-.147],[.014,.021,.01],'#1d1a20',6,5));
 sfc(Q,6,8,(u,v)=>{var a=(v-.5)*2;return[x+a*.04+cos(u)*.001,y+.935+.014*a*a+cos(u)*.006,z-.148+.006*a*a-sin(u)*.004]},'#a8433f');
 [-1,1].forEach(s=>ball(Q,[x+s*.05,y+.6,z-.19],[.036,.05,.04],K,8,6))}
var ST=.18,SZ=-4.9; // 단상 높이, 두 사람이 서는 자리
var mark=(Q,x,z,f)=>{var b=Q.i.length;f();(Q.r=Q.r||[]).push({x:x,z:z,s:b,n:Q.i.length-b})};
function hallM(){var Q=sm3(); // 바닥에 깔린 것
 box(Q,[0,.008,1.1],[1.5,.016,10.8],'#fffdf9');[-1,1].forEach(s=>box(Q,[s*.77,.012,1.1],[.035,.024,10.8],'#ecc9b6'));
 box(Q,[0,ST/2,-5.2],[6.2,ST,2],'#f3ddcb');box(Q,[0,ST/4,-4.08],[2.2,ST/2,.26],'#ecd0bb');return Q}
function shellM(){var Q=sm3(),i;
 box(Q,[0,1.75,-6.35],[8.4,3.5,.08],'#f6e6d8');for(i=0;i<17;i++)cyl(Q,[-4+i*.5,0,-6.26],.1,.1,3.4,i%2?'#fbf0e5':'#f1dccb',8);
 for(i=0;i<=22;i++){var a=i/22*PI,x=-cos(a)*1.5,y=1.35+sin(a)*1.15;bloom(Q,[x,y,-5.95],.2,6,i*7+3)}
 [-1,1].forEach(s=>{cyl(Q,[s*1.5,ST,-5.95],.035,.035,1.2,'#e6cfbf');for(var j=0;j<4;j++)bloom(Q,[s*1.5,.32+j*.3,-5.95],.17,6,j*5+s*9+40)});
 [-1,1].forEach(s=>{cyl(Q,[s*.98,0,6.7],.07,.07,2.3,'#f3dccb');box(Q,[s*2.7,1.3,6.75],[3.3,2.6,.08],'#f8e9dc')});box(Q,[0,2.4,6.7],[2.2,.22,.14],'#e2b79f');for(i=0;i<9;i++)bloom(Q,[-1+i*.25,2.55,6.68],.14,5,i*11+90);return Q}
function seatsM(){var Q=sm3(),z,i=0;
 for(z=-1.45;z<6;z+=1.75)[-1,1].forEach(s=>mark(Q,s*1.02,z,()=>{cyl(Q,[s*1.02,0,z],.09,.06,.5,'#fff6ee',10);bloom(Q,[s*1.02,.63,z],.17,11,floor(z*10)+s*31)}));
 [-1,1].forEach(s=>mark(Q,s*1.95,-5.25,()=>{cyl(Q,[s*1.95,ST,-5.25],.12,.09,.04,'#d9b48f');cyl(Q,[s*1.95,ST,-5.25],.02,.02,.72,'#d9b48f');cyl(Q,[s*1.95,ST+.72,-5.25],.04,.04,.24,'#fffaf2')}));
 mark(Q,-2.75,-4.62,()=>{box(Q,[-2.75,ST+.36,-4.62],[.44,.72,.34],'#c07a5b');box(Q,[-2.75,ST+.74,-4.62],[.52,.04,.42],'#a35a44')});
 for(z=-1.78;z<5;z+=1.12)[-1,1].forEach(s=>[1.72,2.36,3].forEach(x=>mark(Q,s*x,z,()=>{chair(Q,s*x,z);guest(Q,s*x,z,i++*5+3,0)})));
 [-1,1].forEach(s=>[1.72,2.36].forEach(x=>mark(Q,s*x,-2.9,()=>chair(Q,s*x,-2.9))));return Q}
function chair(Q,x,z){box(Q,[x,.38,z],[.42,.05,.4],'#fff8f1');box(Q,[x,.66,z+.2],[.42,.5,.04],'#fff8f1');[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>box(Q,[x+q[0]*.18,.18,z+q[1]*.17],[.035,.36,.035],'#d9b48f'))}
function parentsM(){var Q=sm3();[[-1.72,0],[-2.36,1],[1.72,2],[2.36,3]].forEach(a=>mark(Q,a[0],-2.9,()=>guest(Q,a[0],-2.9,a[1]*3+1,0)));return Q}
// 첫 화면 예식장: 걱정 하나를 풀면 하나씩 채워진다
var HP={
 base(){var Q=sm3(),i;box(Q,[0,1.75,-6.35],[9.4,3.5,.08],'#f6e6d8');for(i=0;i<19;i++)cyl(Q,[-4.5+i*.5,0,-6.26],.1,.1,3.4,i%2?'#fbf0e5':'#f1dccb',8);return Q},
 order(){var Q=sm3(),i;for(i=0;i<=22;i++){var a=i/22*PI;bloom(Q,[-cos(a)*1.3,1.3+sin(a)*1.05,-5.95],.18,6,i*7+3)}[-1,1].forEach(s=>{cyl(Q,[s*1.3,ST,-5.95],.035,.035,1.15,'#e6cfbf');for(var j=0;j<4;j++)bloom(Q,[s*1.3,.32+j*.29,-5.95],.15,6,j*5+s*9+40)});return Q},
 bow(){var Q=sm3();box(Q,[0,ST/2,-5.2],[6.2,ST,2],'#f0d5bf');box(Q,[0,ST/4,-4.08],[2.2,ST/2,.26],'#e6c1a8');return Q},
 walk(){var Q=sm3();box(Q,[0,.008,1.1],[1.3,.016,10.8],'#fffdf9');[-1,1].forEach(s=>box(Q,[s*.67,.012,1.1],[.04,.024,10.8],'#e8b9a2'));return Q},
 guide(){var Q=sm3();[-1,1].forEach(s=>{cyl(Q,[s*1.72,ST,-5.0],.13,.1,.05,'#d9b48f');cyl(Q,[s*1.72,ST,-5.0],.025,.025,.74,'#d9b48f');cyl(Q,[s*1.72,ST+.74,-5.0],.05,.05,.26,'#fffaf2');ball(Q,[s*1.72,ST+1.09,-5.0],[.035,.08,.035],[1.6,.8,.2],10,8)});return Q},
 oops(){var Q=sm3();[-1,1].forEach(s=>{cyl(Q,[s*1.06,ST,-4.55],.1,.07,.5,'#fff6ee',10);bloom(Q,[s*1.06,ST+.64,-4.55],.2,13,s*31+60)});return Q},
 shake(){var Q=sm3(),i;for(i=0;i<=26;i++){var u=i/26*2-1,y=2.72-.3*abs(cos(u*PI));ball(Q,[u*2.9,y,-6.02],i%2?[.018,.018,.018]:[.07,.085,.07],i%2?'#c9a08a':[1.6,.8,.2],8,6)}return Q},
 vow(){var Q=sm3();cyl(Q,[.66,ST,-4.42],.11,.09,.02,'#5b4a41');cyl(Q,[.66,ST,-4.42],.013,.013,.84,'#5b4a41',8);ball(Q,[.66,ST+.88,-4.42],[.036,.042,.036],'#3a2b24',10,8);return Q},
 parents(){var Q=sm3();[[-1.12,0],[-1.7,1],[1.12,2],[1.7,3]].forEach(a=>{chair(Q,a[0],-3.0);guest(Q,a[0],-3.0,a[1]*3+1,0)});return Q},
 mistake(){var Q=sm3();[[-1.62,2.1,'#e88f7a'],[-1.9,2.42,'#f6cf74'],[-2.1,1.98,'#fbe3d6'],[1.62,2.1,'#f6cf74'],[1.9,2.42,'#e88f7a'],[2.1,1.98,'#fbe3d6']].forEach(b=>{ball(Q,[b[0],b[1],-5.75],[.17,.21,.17],b[2],14,10);cyl(Q,[b[0],b[1]-.75,-5.75],.006,.006,.55,'#c9a08a',6)});return Q},
 guest(){var Q=sm3(),i=0;[-1.85,-.85].forEach(z=>[-1,1].forEach(s=>[1.05,1.65,2.25].forEach(x=>{chair(Q,s*x,z);guest(Q,s*x,z,i++*5+3,0)})));return Q},
 forget(){var Q=sm3(),x=2.2,z=-4.7;cyl(Q,[x,ST,z],.26,.26,.42,'#f6e4d6',18);cyl(Q,[x,ST+.42,z],.2,.2,.15,'#ffffff',22);cyl(Q,[x,ST+.57,z],.14,.14,.13,'#fbe3d6',20);cyl(Q,[x,ST+.7,z],.085,.085,.1,'#ffffff',18);bloom(Q,[x,ST+.84,z],.06,8,3);return Q},
 cond(){var Q=sm3();[-1,1].forEach(s=>{var x=s*2.62;box(Q,[x,1.62,-6.12],[.78,1.4,.05],'#d9a98f');box(Q,[x,1.62,-6.09],[.66,1.28,.05],[1.6,.8,.2]);box(Q,[x,1.62,-6.05],[.04,1.28,.03],'#fff6ee');box(Q,[x,1.62,-6.05],[.66,.04,.03],'#fff6ee')});return Q}
};
var MAKE={hall:hallM,shell:shellM,seats:seatsM,parents:parentsM};Object.keys(HP).forEach(k=>{MAKE['h_'+k]=HP[k]});
var HM={on:{},nw:''};
var PROP={
 bouquet(){var Q=sm3();cyl(Q,[0,-.02,.05],.02,.028,.09,GR,8);bloom(Q,[0,.1,.06],.098,16,5,.75);return Q},
 paper(){var Q=sm3();box(Q,[-.068,0,0],[.13,.185,.008],'#a35a44',.16);box(Q,[.068,0,0],[.13,.185,.008],'#a35a44',-.16);box(Q,[-.068,0,-.008],[.116,.168,.004],'#fffdf8',.16);box(Q,[.068,0,-.008],[.116,.168,.004],'#fffdf8',-.16);[-1,1].forEach(s=>{for(var i=0;i<6;i++)box(Q,[s*.068+(i%3===2?.012:0),.06-i*.022,-.0105],[i%3===2?.06:.086,.005,.003],'#a08a7c',-s*.16)});return Q},
 mic(){var Q=sm3();cyl(Q,[0,-.05,.03],.013,.017,.13,'#3a2b24',8);ball(Q,[0,.1,.03],[.028,.03,.028],'#6a5a52',10,8);return Q},
 stand(){var Q=sm3();cyl(Q,[0,0,0],.12,.1,.02,'#5b4a41');cyl(Q,[0,0,0],.012,.012,1.02,'#5b4a41',8);ball(Q,[0,1.05,0],[.03,.034,.03],'#3a2b24',10,8);return Q},
 hanky(){var Q=sm3();box(Q,[0,.075,.03],[.085,.09,.016],'#ffffff',.2);return Q},
 ring(){var Q=sm3();sfc(Q,20,8,(u,v)=>{var a=v*PI*2,R=.026+.006*cos(a);return[sin(u)*R,cos(u)*R,.006*sin(a)]},'#e6b13e');ball(Q,[0,.034,0],[.01,.01,.01],'#ffffff',8,6);return Q},
 flame(){var Q=sm3();ball(Q,[0,.06,0],[.024,.06,.024],[1.6,.8,.2],10,8);return Q},
 cake(){var Q=sm3();cyl(Q,[0,0,0],.3,.3,.62,'#f6e4d6',18);cyl(Q,[0,.62,0],.22,.22,.15,'#ffffff',22);cyl(Q,[0,.77,0],.15,.15,.13,'#fbe3d6',20);cyl(Q,[0,.9,0],.09,.09,.1,'#ffffff',18);bloom(Q,[0,1.03,0],.05,8,3);return Q},
 knife(){var Q=sm3();box(Q,[0,.02,.12],[.014,.02,.26],'#e9edf0');box(Q,[0,.02,-.03],[.022,.026,.08],'#d9b48f');return Q},
 camera(){var Q=sm3();cyl(Q,[0,0,0],.03,.02,1.02,'#5b4a41',8);box(Q,[0,1.1,0],[.24,.17,.12],'#3a2b24');sfc(Q,14,3,(u,v)=>[sin(u)*.055,1.1+cos(u)*.055,-.06-.08*(1-v)],'#5b4a41');return Q},
 screen(){var Q=sm3();box(Q,[0,1.55,0],[1.9,1.1,.05],'#3a2b24');box(Q,[0,1.55,.03],[1.78,.98,.02],'#fdeedd');
  var fc=(x,y,k,sk,hr,cl)=>{ball(Q,[x,y-.3*k,.045],[.24*k,.17*k,.02],cl,14,10);ball(Q,[x,y+.045*k,.046],[.175*k,.19*k,.02],hr,14,10);ball(Q,[x,y,.056],[.15*k,.165*k,.02],sk,14,10);ball(Q,[x,y+.135*k,.066],[.135*k,.06*k,.02],hr,14,8);[-1,1].forEach(s=>{ball(Q,[x+s*.055*k,y+.01*k,.077],[.016*k,.022*k,.01],'#2a2020',8,6);ball(Q,[x+s*.085*k,y-.045*k,.074],[.024*k,.015*k,.008],'#f2a896',8,6)});[-2,-1,0,1,2].forEach(i=>ball(Q,[x+i*.017*k,y-(.072-.004*i*i)*k,.077],[.011*k,.009*k,.008],'#a8433f',6,5))};
  fc(-.42,1.62,1,'#f0bd98','#8d8883','#56606f');fc(.42,1.62,.96,'#ffd9bd','#3a2a24','#eea7a0');fc(0,1.4,.66,'#ffdcc2','#5a3a28','#fff6d8');return Q},
 table(){var Q=sm3();cyl(Q,[0,0,0],.1,.05,.6,'#d9b48f',10);cyl(Q,[0,.6,0],.62,.62,.04,'#fffaf4',28);for(var i=0;i<5;i++){var a=i/5*6.28;disc(Q,[sin(a)*.42,.645,cos(a)*.42],.12,'#f3dccb',14);disc(Q,[sin(a)*.42,.65,cos(a)*.42],.07,'#e3b39c',10)}bloom(Q,[0,.74,0],.11,10,8);return Q},
 tguests(){var Q=sm3();[[-.78,-.45],[0,-.88],[.78,-.45]].forEach((p,i)=>{var R=sm3();guest(R,0,0,i*5+3,0);var m=mul(TR(p[0],-.02,p[1]),RY(PI+[-.9,0,.9][i]*-1));for(var j=0;j<R.v.length;j+=9){var a=at(m,[R.v[j],R.v[j+1],R.v[j+2]]),o=at(m,[0,0,0]),n=sub(at(m,[R.v[j+3],R.v[j+4],R.v[j+5]]),o);Q.v.push(a[0],a[1],a[2],n[0],n[1],n[2],R.v[j+6],R.v[j+7],R.v[j+8])}var b=Q.v.length/9-R.v.length/9;R.i.forEach(k=>Q.i.push(k+b))});return Q},
 leaf(){var Q=sm3();box(Q,[.45,1.12,0],[.9,2.24,.06],'#e2b79f');box(Q,[.45,1.12,-.035],[.72,2.0,.02],'#efcfbb');box(Q,[.45,1.12,.035],[.72,2.0,.02],'#efcfbb');ball(Q,[.81,1.05,.07],[.03,.03,.03],'#c99a54',8,6);ball(Q,[.81,1.05,-.07],[.03,.03,.03],'#c99a54',8,6);return Q},
 sofa(){var Q=sm3();box(Q,[0,.24,0],[1.9,.36,.62],'#e8b9a2');box(Q,[0,.56,-.28],[1.9,.62,.14],'#dfa88f');[-1,1].forEach(s=>box(Q,[s*.98,.38,0],[.14,.52,.62],'#dfa88f'));return Q}
};

/* ═════ 그리기 ═════ */
var BG=[.965,.918,.867];
var SH='uniform highp sampler2DShadow D;float shade(vec3 s,float r){if(any(greaterThan(abs(s-.5),vec3(.5))))return 1.;float a=0.;for(int i=0;i<10;i++){float q=float(i)*2.4,k=sqrt((float(i)+.5)/10.)*r;a+=texture(D,vec3(s.xy+vec2(cos(q),sin(q))*k,s.z-.0018));}return a/10.;}';
var VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 b;layout(location=3)in float c;
uniform mat4 B[10],VP,LP;uniform vec3 L[16],C[10];out vec3 vN,vW,vR,vS,vC;flat out int vK;
void main(){vec3 w,m;if(b.w>.5){int i=int(b.x)*4;vec3 S=L[i],E=L[i+1],W=L[i+2],Q=L[i+3],a=mix(S,E,.55),d=mix(E,W,.45),T;float t=p.x;
 if(t<.3){T=E-S;w=mix(S,a,t/.3);}else if(t>.7){T=W-E;w=mix(d,W,(t-.7)/.3);}else{float k=(t-.3)/.4;w=mix(mix(a,E,k),mix(E,d,k),k);T=mix(E-a,d-E,k);}
 T=normalize(T);vec3 U=normalize(Q-T*dot(Q,T)),V=cross(T,U),r=U*p.y+V*p.z;w+=r*n.x+T*n.z;m=normalize(r*sqrt(max(0.,1.-n.y*n.y))+T*n.y);vR=vec3(0);}
 else{mat4 M=B[int(b.x)]*(1.-b.z)+B[int(b.y)]*b.z;w=(M*vec4(p,1)).xyz;m=normalize(mat3(M)*n);vR=p;}
 vN=m;vW=w;vK=int(c);vC=C[vK];vec4 s=LP*vec4(w+m*.012,1);vS=s.xyz*.5+.5;gl_Position=VP*vec4(w,1);}`;
var VP2=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform mat4 Mo,VP,LP;out vec3 vN,vW,vR,vS,vC;flat out int vK;
void main(){vec3 w=(Mo*vec4(p,1)).xyz;vN=normalize(mat3(Mo)*n);vW=w;vR=vec3(0);vC=c;vK=20;vec4 s=LP*vec4(w+vN*.012,1);vS=s.xyz*.5+.5;gl_Position=VP*vec4(w,1);}`;
var FS=`#version 300 es
precision highp float;in vec3 vN,vW,vR,vS,vC;flat in int vK;uniform vec3 eye,bg;uniform float al;out vec4 o;const vec3 K=normalize(vec3(-.5,.95,.7));${SH}
uniform vec3 K2;
void main(){vec3 n=normalize(vN),v=normalize(eye-vW),b=vC;if(al<1.&&dot(n,v)<0.)n=-n;
 if(vK==0&&vR.y>1.15){float a=length((vR-vec3(sign(vR.x)*.118,1.272,.185))*vec3(1.,1.25,1.));b=mix(b,vec3(.93,.33,.29),.42*exp(-a*a/.0016));}
 float d=dot(n,K2),s=shade(vS,.0024),w=clamp((d+.28)/1.28,0.,1.),l=w*mix(.12,1.,s);
 vec3 amb=mix(vec3(.52,.45,.42),vec3(.74,.70,.68),n.y*.5+.5);if(vK==20)amb=mix(vec3(.62,.575,.55),vec3(.70,.665,.64),n.y*.5+.5);float ao=smoothstep(-.1,.55,vW.y)*.22+.78;
 vec3 q=b*(amb*ao+vec3(1.02,.95,.86)*l*.72);if(vK==0)q+=b*vec3(.2,.05,.02)*(1.-abs(d))*.5;
 float f=pow(1.-max(dot(n,v),0.),3.);q+=f*vec3(.75,.6,.5)*.13;vec3 h=normalize(K2+v);float sp=pow(max(dot(n,h),0.),vK==6?90.:vK==3?34.:22.);q+=sp*s*(vK==6?.7:vK==3?.06:vK==0?.045:.03);
 if(vC.r>1.2)q=vec3(1.,.78,.36);if(al<1.)q=mix(q,vec3(1.,.985,.96),.8);
 vec3 c=pow(q,vec3(.4545));float g=smoothstep(8.,16.,length(eye-vW));o=vec4(mix(c,bg,g),al);}`;
var GV=`#version 300 es
precision highp float;layout(location=0)in vec3 p;uniform mat4 VP,LP;out vec3 w,s;void main(){w=p;s=(LP*vec4(p,1)).xyz*.5+.5;gl_Position=VP*vec4(p,1);}`;
var GF=`#version 300 es
precision highp float;in vec3 w,s;uniform vec3 F[8],eye,bg;uniform float room;out vec4 o;${SH}
void main(){vec3 c=mix(vec3(.945,.865,.79),vec3(.957,.894,.83),room);
 if(room>.5){float z=w.z/.37,a=fwidth(z);float l=1.-smoothstep(a,a*2.5,abs(fract(z)-.5)*1.);c=mix(c,vec3(.90,.80,.71),l*.55*step(abs(w.x),1.15));float r=abs(w.x)-1.15,e=fwidth(r);c=mix(c,vec3(.90,.80,.71),(1.-smoothstep(e,e*2.5,abs(r)))*.55);}
 float k=0.;for(int i=0;i<8;i++){vec2 d=w.xz-F[i].xy;k+=F[i].z*exp(-dot(d,d)/.05);}
 float h=shade(s,.0045);c*=mix(vec3(.86,.80,.76),vec3(1),h);c*=1.-.2*min(1.,k);float g=smoothstep(5.,13.,length(eye-w));o=vec4(mix(c,bg,g),1);}`;
var cv3,cv2,gl,g,box3,prC,prP,prSC,prSP,prG,gVA,shT,shF,SMs=1280,GEO={},STAT={},broken=false;
function prog(v,f){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(a=>{var o=gl.createShader(a[0]);gl.shaderSource(o,a[1]);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);var u={};return{p:p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}}
function upload(M,fmt){var a=gl.createVertexArray(),st=fmt.reduce((x,y)=>x+y,0)*4,o=0;gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M.v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(M.i),gl.STATIC_DRAW);fmt.forEach((n,l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,o);o+=n*4});return{a:a,n:M.i.length,r:M.r}}
var CF=[3,3,4,1],PF=[3,3,3];
var bodyG=k=>GEO['b'+k]||(GEO['b'+k]=upload(BODY[k](),CF)),hairG=k=>GEO['h'+k]||(GEO['h'+k]=upload(HAIR[k](),CF)),veilG=()=>GEO.veil||(GEO.veil=upload(veilM(),CF)),glassG=()=>GEO.gls||(GEO.gls=upload(glassM(),CF)),propG=k=>STAT[k]||(STAT[k]=upload((MAKE[k]||PROP[k])(),PF));
function setup(){GEO={};STAT={};var nul='#version 300 es\nprecision mediump float;void main(){}';
 prC=prog(VS,FS);prP=prog(VP2,FS);prSC=prog(VS,nul);prSP=prog(VP2,nul);prG=prog(GV,GF);
 gVA=gl.createVertexArray();gl.bindVertexArray(gVA);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());var G=40;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-G,0,-G,G,0,-G,-G,0,G,G,0,G]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SMs,SMs);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));
 shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST)}
var lookM=(e,c)=>{var z=nor(sub(e,c)),x=nor(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
var persp=(f,a,n,r)=>{var t=1/M.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
var projP=(m,p)=>{var w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w]};

/* ═════ 등장인물 ═════ 색 순서: 살 윗옷 아래옷 머리 신발 흰색 눈 입 포인트 깃 */
var WHO={
 G:{k:'suit',h:'g',s:1.03,c:['#f7c9a4','#33302f','#33302f','#33251f','#1f1c1c','#ffffff','#1d1a20','#c9635a','#1b1919','#1d1b1b']},
 B:{k:'dress',h:'b',s:.98,veil:1,c:['#ffdcc2','#fffdf9','#fffdf9','#5a3a28','#f7efe6','#fff3e6','#1d1a20','#cf5b55','#f0d9c9','#ffffff']},
 L:{k:'suit',h:'g',s:1,c:['#ffdcc2','#fffdf9','#ffdcc2','#5a3a28','#fbf3ea','#ffffff','#1d1a20','#cf5b55','#e8cdbb','#ffffff']},
 S:{k:'suit',b:'suitS',h:'m',s:1.03,c:['#f7c39c','#5a5f68','#5a5f68','#2a2529','#2b2626','#ffffff','#1d1a20','#a8433f','#f2c230','#474c55']},
 F:{k:'suit',h:'m',s:1.01,c:['#f0bd98','#56606f','#56606f','#8d8883','#2b2b30','#ffffff','#1d1a20','#a8433f','#c98263','#454d5a']},
 F2:{k:'suit',h:'g',s:1.01,c:['#eeb48c','#4b4f4a','#4b4f4a','#77716c','#2b2b30','#ffffff','#1d1a20','#a8433f','#8b9b7c','#3b3f3a']},
 M:{k:'hanbok',h:'o',s:.94,c:['#ffd9bd','#fff1ea','#eea7a0','#3a2a24','#fff','#ffffff','#1d1a20','#c9524c','#d9706a','#fff'].map(x=>x==='#fff'?'#ffffff':x)},
 M2:{k:'hanbok',h:'o',s:.94,c:['#ffd2b0','#f3f7f4','#8fb7bd','#3a2a24','#ffffff','#ffffff','#1d1a20','#c9524c','#5f929b','#ffffff']},
 P:{k:'suit',h:'g',s:1,c:['#ffd2b0','#8b9bb0','#4b5668','#463229','#37415a','#ffffff','#1d1a20','#a8433f','#c98263','#76869c']},
 K:{k:'hanbok',h:'k',s:.62,c:['#ffd9bd','#fff6d8','#f3a59a','#3a2a24','#ffffff','#ffffff','#1d1a20','#c9524c','#e07a6e','#ffffff']}
};
Object.keys(WHO).forEach(k=>{WHO[k].cl=new Float32Array([].concat.apply([],WHO[k].c.map(hex)))});
var LKHC=['#2b221e','#5a3a28','#8a5a3a','#b98a5a','#77716c'],LKSK=['#ffdcc2','#f7c9a4','#e9b48c'],LKST=[['#33302f','#1b1919'],['#2c3a57','#1c2740'],['#6b7078','#474c55'],['#efe3d0','#5a3a28']],LKDR=[['#fffdf9','#f0d9c9'],['#fbeee6','#eeb9a8'],['#f6efe0','#e0c89c']];
function setLook(o){if(!o)return;var G=o.g||{},B=o.b||{},i=(a,k)=>a[k]||a[0];
 WHO.G.h=i(['g','m','g2','g3'],G.h);WHO.G.gs=!!G.l;var s=i(LKST,G.s);WHO.G.c[0]=LKSK[G.k===undefined?1:G.k]||LKSK[1];WHO.G.c[1]=WHO.G.c[2]=s[0];WHO.G.c[3]=i(LKHC,G.c);WHO.G.c[8]=WHO.G.c[9]=s[1];
 WHO.B.h=i(['b','b2','b3'],B.h);WHO.B.gs=!!B.l;WHO.B.veil=B.v===0?0:1;WHO.B.c[0]=i(LKSK,B.k);WHO.B.c[3]=LKHC[B.c===undefined?1:B.c]||LKHC[1];var d=i(LKDR,B.s);WHO.B.c[1]=WHO.B.c[2]=d[0];WHO.B.c[8]=d[1];WHO.L.c[0]=WHO.B.c[0];
 ['G','B','L'].forEach(k=>{WHO[k].cl=new Float32Array([].concat.apply([],WHO[k].c.map(hex)))})}
// 손 자리(가슴 기준, 오른쪽 값을 좌우로 뒤집어 쓴다): 옆, 높이, 앞
var HAND={side:[.235,.63,.03],thigh:[.17,.62,.13],clasp:[.035,.76,.2],belly:[.05,.82,.19],open:[.27,.92,.27],up:[.24,1.08,.24],mid:[.13,.9,.27],heart:[-.02,.97,.165],give:[.13,.93,.4],wave:[.36,1.25,.2],paper:[.105,.93,.31],mic:[.05,1.14,.235],hug:[.13,1.0,.4],face:[.07,1.27,.265],link:[.13,.84,.22],hold:[.3,.7,.22],reach:[.12,.9,.44],bq:[.045,.84,.235],point:[.02,.95,.27],low:[.2,.74,.2],cam:[.15,1.2,.25],clapA:[.02,.98,.28],clapB:[.13,.98,.27]};
var CYC=.74,ypos=z=>z<-4.21?ST:z<-3.95?lerp(ST,0,(z+4.21)/.26):0;
function ik(S,Wt,a,b,pole){var d=sub(Wt,S),l=hypot(d[0],d[1],d[2]),m=(a+b)*.998,u=nor(d);if(l>m){l=m;Wt=add(S,u,m)}l=max(l,.06);var q=(a*a-b*b+l*l)/(2*l),h=sqrt(max(0,a*a-q*q)),pp=nor(add(pole,u,-dot(pole,u)));return{E:add(add(S,u,q),pp,h),W:Wt,n:nor(cross(u,pp))}}
function pose(p,o,t,dt){
 var W=WHO[p.w],s=p.s,skirt=W.k!=='suit',K=r=>s.on?1-M.exp(-dt*r):1,f=(n,v,r)=>s[n]=s[n]===undefined?v:s[n]+(v-s[n])*K(r),z=o.z||0,x=o.x||0,Y=o.y!==undefined?o.y:(cur.hall?ypos(z):0),v=o.v||0,yaw0=o.yaw||0;
 s.yaw=s.on?s.yaw+wrap(yaw0-s.yaw)*K(6):yaw0;var yaw=s.yaw,hy=o.hy||0,hp=o.hp||0;
 if(o.look){var h0=[x,Y+1.33*W.s,z],d=sub(o.look,h0);hy=cl(wrap(atan2(d[0],d[2])-yaw),-1.05,1.05);hp=cl(-atan2(d[1],hypot(d[0],d[2])),-.4,.5)-(o.bend||0)*.2}
 f('bend',o.bend||0,o.slow||6);f('hp',hp,7);f('hy',hy,5);f('hz',o.hz||0,5);f('talk',o.talk||0,24);f('sh',o.shrug||0,o.snap||7);f('br',o.br===undefined?.5+.5*sin(t*1.6+p.i):o.br,3);f('fw',o.fw===undefined?.088:o.fw,5);f('toe',o.toe||0,8);f('eye',o.eye===undefined?1:o.eye,12);f('sm',o.smile===undefined?1:o.smile,8);
 ['hl','hr'].forEach(n=>{var h=o[n]||'side';h=typeof h==='string'?HAND[h]:h;s[n]=s[n]?s[n].map((a,i)=>a+(h[i]-a)*K(o.hk||7)):h.slice()});
 var bl=(t*.27+p.i*.37)%1,blink=bl>.965?abs(bl-.9825)/.0175:1;
 var ph=(o.gone||0)/(o.cyc||CYC)*2*PI,A=1-M.pow(1-v,2),sway=(1-v)*sin(t*.62+p.i)*.6,be=s.bend,k=W.s,root=mul(TR(x,Y,z),mul(RY(yaw),SC(k,k,k)));
 var pb=skirt?be*.12:be*.42,cb=be-pb;
 var pel=mul(root,mul(TR(sway*.014,-.004-A*.02+A*.016*cos(2*ph)-be*.008,-be*.085),about([0,HIP,0],mul(RY(A*.12*sin(ph)),mul(RX(pb),RZ(-sway*.02+A*.03*sin(ph))))))),
  che=mul(pel,about([0,WAIST,0],mul(mul(RY((o.tw||0)-A*.18*sin(ph)),RX(cb+(s.br-.5)*-.03)),mul(RZ(sway*.02),SC(1+s.br*.035,1+s.br*.012,1+s.br*.07))))),
  hea=mul(che,about([0,NECK,0],mul(mul(TR(0,-s.sh*.03,0),RY(s.hy+A*.07*sin(ph))),mul(RX(s.hp-be*.1),RZ(s.hz)))));
 var B=[pel,che,hea],Lm=[],hands=[],feet=[],arm={};
 [-1,1].forEach((sd,i)=>{var h=(i?s.hr:s.hl),sw=sin(ph)*A*sd,q=[h[0]*sd,h[1]+s.sh*.05,h[2]],nm=i?o.hr:o.hl;if(v>0&&(!nm||nm==='side'))q=add(q,[-sd*.02*A,.03*A*abs(sw),sw*.16]);if(nm==='wave')q[0]+=.06*sin(t*9);
  var S=at(che,[sd*.158,1.02+s.sh*.075,0]),tg=at(che,q),gr=i?o.gr:o.gl,gk=i?'kr':'kl';f(gk,gr?1:0,6);
  if(gr){var w=null;if(gr.w){var c=cast[gr.w];if(c&&c.arm)w=gr.p==='hand'?c.arm[gr.s].W:[0,1,2].map(j=>lerp(c.arm[gr.s].E[j],c.arm[gr.s].W[j],gr.p===undefined?.45:gr.p));if(w)w=add(w,gr.o||[0,.035,0])}else w=gr;if(w)s['w'+gk]=w}
  if(s['w'+gk]&&s[gk]>.01)tg=[0,1,2].map(j=>lerp(tg[j],s['w'+gk][j],s[gk]));
  var up=h[1]>1.15,o0=at(root,[0,0,0]),pl=at(root,up?[sd*.8,-.7,.1]:[sd*.6,-.45,-.7]),I=ik(S,tg,.235*k,.215*k,sub(pl,o0));Lm.push(S,I.E,I.W,I.n);arm[i?'r':'l']=I;
  var y=nor(sub(I.W,I.E)),xx=I.n,zz=cross(xx,y),c2=k*1.1;hands.push(new Float32Array([xx[0]*c2,xx[1]*c2,xx[2]*c2,0,y[0]*c2,y[1]*c2,y[2]*c2,0,zz[0]*c2,zz[1]*c2,zz[2]*c2,0,I.W[0],I.W[1],I.W[2],1]))});
 [-1,1].forEach((sd,i)=>{var fz=0,ly=0,tilt=0;if(v>0){var u=((ph/(2*PI)+(i?.5:0))%1+1)%1,a=(o.cyc||CYC)/4;if(u<.5){fz=lerp(a,-a,u*2);tilt=u>.38?(u-.38)*3:u<.08?-(.08-u)*4:0}else{var w=u*2-1;fz=lerp(-a,a,w*w*(3-2*w));ly=sin(w*PI)*.075;tilt=lerp(.42,-.3,w)}fz*=A;tilt*=A;ly*=A}
  tilt+=s.toe*.16;
  var F=mul(root,mul(TR(sd*s.fw,ly,fz-.02),mul(RY(sd*.2*(1-A*.7)*cl((s.fw-.05)/.04)),about([0,0,tilt>0?.12:-.05],RX(tilt))))),An=at(F,[0,.075,-.012]),S=at(pel,[sd*.078,.585,0]),kn=sub(at(root,[sd*.08,0,1]),at(root,[0,0,0])),I=ik(S,An,.26*k,.256*k,kn);Lm.push(S,I.E,I.W,I.n);feet.push(F)});
 var mo=[0,HC[1]-.087,.2],tk=s.talk;
 B.push(hands[0],hands[1],feet[0],feet[1],mul(hea,about([0,HC[1]-.007,0],SC(1,max(.1,min(s.eye,blink)),1))),mul(hea,about(mo,tk>.12?SC(.75+.25*tk,.25+.75*tk,1):SC(.01,.01,.01))),mul(hea,about(mo,tk>.12?SC(.01,.01,.01):mul(SC(.55+.45*s.sm,.4+.6*s.sm,1),IDM))));
 if(!p.B){p.B=new Float32Array(160);p.L=new Float32Array(48)}B.forEach((m,i)=>p.B.set(m,i*16));p.L.set([].concat.apply([],Lm));
 p.arm=arm;p.hand=hands;p.che=che;p.hea=hea;p.head=at(hea,[0,1.335,.1]);p.top=at(hea,[0,1.66,0]);p.eyeP=at(hea,[0,1.34,.16]);p.x=x;p.z=z;p.y=Y;p.o=o;s.on=1}

/* ═════ 장면에서 쓰는 도구 ═════ */
// 걷기: t0~t1 동안 a에서 b로
function wk(t,t0,t1,a,b){var w=cl((t-t0)/(t1-t0)),e=min(.22,.5/(t1-t0)*1.2),n=1-e,s=w<e?w*w/(2*e)/n:w>1-e?1-(1-w)*(1-w)/(2*e)/n:(w-e/2)/n,v=w<=0||w>=1?0:min(1,w/e,(1-w)/e);return{z:lerp(a,b,s),v:v,gone:abs(b-a)*s,s:s}}
var hold=(t,a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t));
var bowK=(t,t0,d=3)=>hold(t,t0,t0+d*.36,t0+d*.56,t0+d*.96);
var tk=(t,i=0)=>abs(sin(t*8.3+i))*(.45+.55*abs(sin(t*3.1+i)));
var mix=(a,b)=>Object.assign({},a,b);
var CP={G:{w:'G',x:-.31,z:SZ,hl:'belly',hr:'side'},B:{w:'B',x:.33,z:SZ,hl:'bq',hr:'bq',bq:'r'}}; // 단상 위 기본 자세
var mc=(o)=>mix({w:'S',x:-2.75,z:-5.0,yaw:.35,hr:'mic',hl:'side',mic:1},o||{});
var coupleLink=(g,b)=>[mix({w:'G',x:-.3,hl:'link',hr:'side'},g),mix({w:'B',x:.31,hr:'low',hl:'bq',bq:'l',gr:{w:'G',s:'l',p:.22}},b)];
var role='both',me=(f)=>{var a=role==='g'?['G']:role==='b'?['B']:['G','B'];return a.map((w,i)=>mix({w:w,x:a.length>1?(i?.44:-.44):0,i:i},f(w,i)))};
var front=(d=2.9,y=.86,yaw=.32,p=.1)=>()=>({c:[0,y,0],d:role==='both'?d*1.18:d,yaw:yaw,p:p});
var stageCam=(d=4.1,yaw=.3,x=0,y=1.02,p=.14)=>()=>({c:[x,y,SZ],d:d,yaw:yaw,p:p});

/* ═════ 장면 목록 ═════ f(t) → 인물, cam(t) → 카메라, fx(t) → 화살표·글자, cap(t) → 위쪽 글자, pov → 내 눈으로 보기 */
var S={};
// ── 몸 풀기 ──
S.breath={dur:15,cam:front(2.5,1.0,.18,.05),f:t=>{var b=ph.on?ph.v():t<4?sm(0,4,t):t<9?1:1-sm(9,15,t);return me(()=>({br:b*2.2-.4,shrug:b*.12,hl:'belly',hr:'belly',eye:.35,bend:.02}))},fx:t=>{var k=ph.on?ph.k:t<4?0:t<9?1:2;return me(w=>({k:k===0?'in':k===2?'out':'',w:w})).filter(x=>x.k)},cap:t=>ph.on?'':t<4?'코로 마셔요':t<9?'멈춰요':'길게 내쉬어요'};
S.up={dur:3.4,cam:front(2.4,1.02,.15,.04),f:t=>me(()=>({shrug:sm(.3,1.5,t)*(1-sm(3,3.3,t)),br:sm(.3,1.5,t)*2,smile:.4})),fx:t=>me(w=>({k:'arr',w:w,d:1,a:hold(t,.3,.7,2.8,3.2)}))};
S.hold3={dur:4,cam:front(2.4,1.02,.15,.04),f:t=>me(()=>({shrug:1+.04*sin(t*22),br:2,smile:.2})),fx:t=>[{k:'num',t:max(1,3-floor(t/1.34))+''}]};
S.down={dur:3.6,cam:front(2.4,1.02,.15,.04),f:t=>me(()=>({shrug:t<1.2?1:-.12*hold(t,1.2,1.4,1.8,2.6),snap:16,br:t<1.2?2:0,eye:t>1.3&&t<2.6?.12:1})),fx:t=>me(w=>({k:t>1.2&&t<2.8?'arr':'',w:w,d:-1,a:hold(t,1.2,1.4,2.2,2.7)})).concat(t>1.2?me(w=>({k:t<2.8?'out':'',w:w})):[]).filter(x=>x.k)};
var footCam=()=>({c:[0,.1,.05],d:1.05,yaw:.5,p:.36});
S.toes={dur:3.4,cam:footCam,f:t=>[{w:role==='b'?'L':'G',toe:sm(.4,1,t)*(1-sm(2.9,3.2,t))}],fx:t=>[{k:'press',a:hold(t,.4,1,2.8,3.2)}]};
S.hold5={dur:5,cam:footCam,f:t=>[{w:role==='b'?'L':'G',toe:1+.08*sin(t*20)}],fx:t=>[{k:'press',a:1},{k:'num',t:max(1,5-floor(t))+''}]};
S.relax={dur:3.4,cam:footCam,f:t=>[{w:role==='b'?'L':'G',toe:1-sm(.5,1,t)}],fx:t=>[{k:'ripple',a:cl((t-.8)/2)}]};
S.exhale={dur:4.2,cam:front(2.3,1.08,.2,.04),f:t=>me(()=>({br:t<1.1?sm(0,1.1,t)*1.8:1.8-2.1*sm(1.1,3.6,t),hl:'belly',hr:'belly',eye:.2,smile:.3})),fx:t=>t>1.1&&t<3.7?me(w=>({k:'out',w:w})):[]};
// ── 걷기 ──
var room=(w,st,o)=>{var step=(st.cyc||CYC)/2,T=st.per||2;return{dur:120,jump:1,cam:t=>({c:[0,.88,wz(t)],d:3.75,yaw:st.yaw===undefined?.62:st.yaw,p:.12}),f:t=>[mix({w:w,z:wz(t),v:1,gone:t/T*step,cyc:st.cyc||CYC,look:[0,1.45,wz(t)+6]},o||{})],fx:t=>[{k:'gaze',w:w,to:[0,1.42,wz(t)+2.1]},{k:'beat',n:floor(t/T*2)%2,s:floor(t/T)+1}]};function wz(t){return t/T*step}};
S.lookG={dur:5,cam:()=>({c:[0,.98,.55],d:3.2,yaw:.95,p:.06}),f:t=>[{w:'G',look:t<1.6?[0,.05,.8]:[0,1.5,6]}],fx:t=>[{k:'gaze',w:'G',to:t<1.6?[0,.02,.75]:[0,1.42,2.0],bad:t<1.6}],cap:t=>t<1.6?'바닥을 보면 고개가 숙여져요':'멀리 앞을 봐요'};
S.lookB={dur:5,cam:()=>({c:[0,.98,.55],d:3.2,yaw:.95,p:.06}),f:t=>[{w:'B',hl:'bq',hr:'bq',bq:'r',look:t<1.6?[0,.05,.8]:[0,1.5,6]}],fx:t=>[{k:'gaze',w:'B',to:t<1.6?[0,.02,.75]:[0,1.42,2.0],bad:t<1.6}],cap:t=>t<1.6?'바닥을 보면 고개가 숙여져요':'고개를 들고 앞을 봐요'};
S.walkG=room('G',{per:2,cyc:.8});
S.walkB=room('B',{per:2,cyc:.6},{hl:'bq',hr:'bq',bq:'r'});
var ME=d=>role==='g'?'G':role==='b'?'B':d||'G'; // 둘 다 있는 장면은 지금 연습하는 사람의 눈으로 봐요
S.march={dur:8,hall:1,cam:t=>({c:[0,.95,lerp(-1.5,.6,t/8)],d:3.6,yaw:.3,p:.13}),f:t=>{var z=lerp(-1.5,.6,t/8),L=sin(t*.9);return coupleLink({z:z,v:1,gone:z+3,cyc:.6,hy:-.5*max(0,L)},{z:z,v:1,gone:z+3,cyc:.6,hy:.5*max(0,-L),smile:1}).concat([mc()])},fx:()=>[{k:'petal'}],pov:t=>({w:'G',to:[sin(t*.9)*3,1.1,8]})};
S.arm={dur:5,cam:()=>({c:[0,.9,0],d:3.7,yaw:.12,p:.08}),f:t=>{var k=t>1.3;return[{w:'G',x:-.3,hl:t>.6?'link':'side',look:t<2?[.4,1.2,.5]:null},{w:'B',x:.31,hl:'bq',hr:'side',bq:'l',gr:k?{w:'G',s:'l',p:.22}:null,look:t<2?[-.4,1.3,.5]:null}]},cap:t=>t<1.3?'신랑이 팔을 구부리면':'신부가 가볍게 손을 얹어요'};
S.sides={dur:6,hall:1,cam:t=>({c:[0,1.05,.3],d:3.2,yaw:.05,p:.1}),f:t=>{var L=sin(t*1.05);return coupleLink({z:0,hy:-.8*L},{z:0,hy:-.8*L}).concat([])},fx:t=>[{k:'gaze',w:'G',to:[-sin(t*1.05)*1.9,1.05,1.0]},{k:'petal'}],cap:t=>sin(t*1.05)<0?'왼쪽 하객에게 웃고':'오른쪽 하객에게 웃어요',pov:t=>({w:'B',to:[-sin(t*1.05)*3,1.0,3]})};
// ── 인사 ──
var bowS=(w,am,o,cam)=>({dur:5,cam:cam||(()=>({c:[0,.86,0],d:3.7,yaw:.85,p:.08})),f:t=>{var b=bowK(t,.7,3.4);return[mix({w:w,bend:am*b,slow:9,fw:.056,hp:.12*b},o||{})]},fx:t=>[{k:'cnt',t:t>.7&&t<4.1?(t<1.3?'하나':t<2.3?'둘':t<3.2?'하나':'둘'):''},{k:'arc',w:w,a:bowK(t,.7,3.4)}]});
S.bowG=bowS('G',.98,{hl:'thigh',hr:'thigh'});
S.bowB=bowS('B',.6,{hr:'heart',hl:'low',bq:'l'});
S.feet={dur:4,cam:()=>({c:[0,.12,.05],d:1.25,yaw:.02,p:.42}),f:t=>[{w:role==='b'?'L':'G',fw:t<1.1||t>3.8?.15:.052}],fx:t=>t>1.1&&t<2.2?[{k:'inw',a:hold(t,1.1,1.3,1.9,2.2)}]:t>2.2?[{k:'okk'}]:[]};
S.feetB=mix(S.feet,{f:t=>[{w:'L',fw:t<1.1||t>3.8?.15:.052}]});
S.hands={dur:4.4,cam:()=>({c:[0,.8,0],d:2.3,yaw:.4,p:.06}),f:t=>[{w:'G',hl:t<1?'side':t<2.8?'side':'thigh',hr:t<1?'side':t<2.8?'side':'thigh',fw:.056}],fx:t=>[{k:'dot',w:'G',s:'l'},{k:'dot',w:'G',s:'r'}],cap:t=>t<2.6?'허벅지 옆에':'또는 앞에, 가볍게'};
S.chestH={dur:4,cam:()=>({c:[0,.98,0],d:2.2,yaw:.25,p:.05}),f:t=>[{w:'B',hr:t<.9?'side':'heart',hl:'low',bq:'l',fw:.056}],fx:t=>t>1.2?[{k:'dot',w:'B',s:'r'}]:[]};
var ff=(g,b,o)=>({dur:5.4,cam:()=>({c:[0,.88,0],d:3.9,yaw:.0,p:.1}),f:t=>{var a=g?bowK(t,g,3.6):0,c=b?bowK(t,b,3.6):0;return[mix({w:'G',x:-.62,yaw:PI/2,hl:'thigh',hr:'thigh',bend:.62*a,slow:9,fw:.056},o||{}),{w:'B',x:.62,yaw:-PI/2,hr:'heart',hl:'low',bq:'l',bend:.42*c,slow:9}]}});
S.faceEach=mix(ff(0,0),{fx:()=>[{k:'gaze',w:'G',to:[.2,1.32,.12]},{k:'gaze',w:'B',to:[-.2,1.3,.12]}]});
S.bowBf=mix(ff(0,.6),{fx:t=>[{k:'arc',w:'B',a:bowK(t,.6,3.6)}],cap:()=>'신부가 먼저, 천천히'});
S.bowBoth=mix(ff(.75,.6),{fx:t=>[{k:'arc',w:'G',a:bowK(t,.75,3.6)}],cap:()=>'신랑이 신부 속도에 맞춰요'});
S.nodB=mix(bowS('B',.52,{hr:'heart',hl:'low',bq:'l'}),{dur:7,jump:1,cam:t=>({c:[0,.88,wk(t,0,2.4,-.9,0).z],d:3.7,yaw:.8,p:.1}),f:t=>{var a=wk(t,0,2.4,-.9,0),b=bowK(t,2.9,3);return[{w:'B',z:a.z,v:a.v,gone:a.gone,cyc:.6,hr:t>2.5?'heart':'bq',hl:t>2.5?'low':'bq',bq:'l',bend:.52*b,slow:9}]},fx:t=>t>2.4?[{k:'arc',w:'B',a:bowK(t,2.9,3)}]:[],cap:t=>t<2.4?'걷다가':t<2.9?'멈추고':'가볍게 목례해요'});
// ── 신랑 입장: 인사 세 번 ──
var GIN=[[5.6,3.7,'버진로드 위에서'],[3.7,-1.2,'2/3 지점에서'],[-1.2,SZ,'단상에서 하객을 보고']];
function ginP(t){var seg=6.2,i=min(2,floor(t/seg)),u=t-i*seg,a=wk(u,0,i===1?3:2.6,GIN[i][0],GIN[i][1]),b=bowK(u,3.2,2.7);return{i:i,u:u,z:a.z,v:a.v,gone:5.6-a.z,b:b}}
S.gin={dur:18.6,hall:1,cam:t=>{var p=ginP(t);return p.i===2&&p.u>2.2?{c:[0,1,SZ],d:4,yaw:.35,p:.13}:{c:[0,.95,p.z-.2],d:3.7,yaw:PI-.55,p:.14}},f:t=>{var p=ginP(t),tr=p.i===2&&p.u>2.5;return[{w:'G',x:0,z:p.z,yaw:tr?0:PI,v:p.v,gone:p.gone,cyc:.8,bend:.9*p.b,slow:9,hl:p.b>.05||p.u>2.7?'thigh':'side',hr:p.b>.05||p.u>2.7?'thigh':'side',look:p.b>.02?null:tr?[0,1.4,3]:[0,1.6,-9]},mc({talk:t<1.2?tk(t):0})]},fx:t=>{var p=ginP(t);return p.v>0&&t>1.6?[{k:'gaze',w:'G',to:[0,1.5,p.z-2.2]}]:[]},cap:t=>{var p=ginP(t);if(role==='b')return p.u<2.8?'신랑이 먼저 걸어가요. 다음이 내 차례예요':'신랑이 '+['버진로드 위에서','2/3 지점에서','단상에서'][p.i]+' 인사해요';return p.u<2.8?(p.i===2?'단상으로 걸어가요':'멀리 단상 끝을 보고 걸어요'):'인사 '+(p.i+1)+' · '+GIN[p.i][2]},pov:t=>{var p=ginP(t);return{w:'G',to:p.i===2&&p.u>2.5?[0,1.0,3]:[0,1.3-p.b*1.1,p.z-4+p.b*2.6]}}};
S.bow3=S.gin;S.gGo={dur:6,hall:1,cam:()=>({c:[-.1,1,5.2],d:3.6,yaw:PI-.5,p:.13}),f:t=>{var a=wk(t,2.6,6,5.7,4);return[{w:'G',x:0,z:a.z,yaw:PI,v:a.v,gone:a.gone,cyc:.8,look:[0,1.6,-9]}]},fx:t=>t<2.6?[{k:'cue',t:'사회자: “신랑 입장!”'}]:[{k:'gaze',w:'G',to:[0,1.5,2]}],cap:t=>t<2.6?'신호를 들을 때까지 서 있다가':'듣고 나서 출발해요',pov:()=>({w:'G',to:[0,1.3,-4]})};
// ── 신부 입장 ──
S.bin={dur:13,hall:1,cam:t=>{var z=binZ(t).z;return t>9.6?{c:[0,1,z-.5],d:3.9,yaw:PI-.95,p:.15}:{c:[0,.95,z-.2],d:3.7,yaw:PI-.5,p:.14}},f:t=>{var a=binZ(t),b=bowK(t,4.2,2.6),gz=wk(t,8.6,10.6,-3.4,-2.35);return[{w:'F',x:-.31,z:a.z,yaw:PI,v:a.v,gone:a.gone,cyc:.6,hr:'link',hl:'side',look:t>9?[0,1.4,-4]:null},{w:'B',x:.29,z:a.z,yaw:PI,v:a.v,gone:a.gone,cyc:.6,gl:{w:'F',s:'r',p:.22},hr:t>3.8&&t<7?'heart':'bq',bq:t>3.8&&t<7?'':'r',bend:.45*b,slow:9,look:b>.02?null:[0,1.4,-4]},{w:'G',x:-.1,z:gz.z,yaw:0,v:gz.v,gone:gz.gone,look:[.3,1.35,a.z]},mc()]},fx:t=>t<3.8||t>7?[{k:'gaze',w:'B',to:[0,1.35,binZ(t).z-1.7]}]:[],cap:t=>role==='g'?(t<8.6?'걸어오는 신부를 보며 웃어요':'신부가 가까워지면 몇 걸음 마중 나가요'):t<3.9?'신랑 얼굴을 보고 천천히 걸어요':t<7?'멈추고, 가볍게 목례해요':t<9?'다시 천천히 걸어요':'신랑이 몇 걸음 마중 나와요',pov:t=>role==='g'?{w:'G',to:[.2,1.25,binZ(t).z]}:{w:'B',to:[0,1.25-bowK(t,4.2,2.6)*1.1,binZ(t).z-3.4]}};
function binZ(t){if(t<4)return wk(t,0,3.6,5.6,3.7);var a=wk(t,7,11.4,3.7,-1.3);a.gone+=1.9;return a}
S.binS=mix(S.bin,{f:t=>S.bin.f(t).filter(c=>c.w!=='F').map(c=>c.w==='B'?mix(c,{x:0,gl:null,hl:t>3.8&&t<7?'low':'bq'}):c)});
S.dadArm={dur:5,hall:1,cam:()=>({c:[0,.95,5.4],d:3.2,yaw:PI-.25,p:.1}),f:t=>[{w:'F',x:-.31,z:5.4,yaw:PI,hr:t>.7?'link':'side',look:t<2?[.4,1.2,4.9]:null},{w:'B',x:.29,z:5.4,yaw:PI,hl:'side',gl:t>1.4?{w:'F',s:'r',p:.22}:null,hr:'bq',bq:'r'}],cap:t=>t<1.4?'아버님이 팔을 내어 주시면':'손만 가볍게 얹어요'};
S.dadWalk={dur:8,hall:1,cam:t=>({c:[0,.95,lerp(4.8,3.4,t/8)],d:3.5,yaw:PI-.5,p:.13}),f:t=>{var z=lerp(4.8,3.4,t/8);return[{w:'F',x:-.31,z:z,yaw:PI,v:1,gone:8-z,cyc:.55,hr:'link'},{w:'B',x:.29,z:z,yaw:PI,v:1,gone:8-z,cyc:.55,gl:{w:'F',s:'r',p:.22},hr:'bq',bq:'r',look:[0,1.4,-4]},{w:'G',x:-.1,z:-3.4,yaw:0},mc()]},fx:t=>[{k:'gaze',w:'B',to:[0,1.35,lerp(4.8,3.4,t/8)-1.7]},{k:'beat',n:floor(t)%2,s:floor(t/2)+1}],pov:t=>({w:'B',to:[0,1.3,-4]})};
S.dadNod=mix(S.bin,{dur:5.6,f:t=>{var b=bowK(t,1.2,3);return[{w:'F',x:-.31,z:3.7,yaw:PI,hr:'link',bend:.3*b,slow:9},{w:'B',x:.29,z:3.7,yaw:PI,gl:{w:'F',s:'r',p:.22},hr:'heart',bend:.45*b,slow:9},{w:'G',x:-.1,z:-3.4,yaw:0},mc()]},cam:()=>({c:[0,.95,3.6],d:3.5,yaw:PI-.5,p:.13}),fx:t=>[{k:'arc',w:'B',a:bowK(t,1.2,3)}],cap:()=>'걸음을 멈추고 목례 한 번',pov:null});
S.gBowDad={dur:5.4,hall:1,cam:()=>({c:[0,.92,-2.35],d:3.8,yaw:-2.2,p:.14}),f:t=>{var b=bowK(t,.9,3.2);return[{w:'F',x:-.31,z:-1.85,yaw:PI,hr:'link',bend:.16*bowK(t,1.4,3)},{w:'B',x:.34,z:-1.85,yaw:PI,gl:{w:'F',s:'r',p:.22},hr:'bq',bq:'r',look:[0,1.3,-3]},{w:'G',x:-.3,z:-2.95,yaw:0,hl:'thigh',hr:'thigh',fw:.056,bend:.9*b,slow:9}]},fx:t=>[{k:'arc',w:'G',a:bowK(t,.9,3.2)}]};
S.give={dur:6,hall:1,cam:()=>({c:[0,.95,-2.2],d:3.2,yaw:PI/2+.5,p:.13}),f:t=>[{w:'F',x:-.52,z:-2.05,yaw:PI-.6,hr:t<3.6?[.1,.9,.36]:'side',look:[.1,1.1,-2.6]},{w:'B',x:.36,z:-1.95,yaw:PI,hl:'side',gl:t<2?{w:'F',s:'r',p:'hand',o:[0,.03,0]}:{w:'G',s:'l',p:'hand',o:[0,.02,0]},hr:'bq',bq:'r',look:[-.1,1.3,-3]},{w:'G',x:-.1,z:-2.75,yaw:.25,hl:t>1.2?[.0,.88,.4]:'side',hr:'side',look:[.3,1.25,-1.9]}],cap:t=>t<2?'아버님이 신부 손을':'신랑에게 건네요'};
S.toStage={dur:8.4,hall:1,cam:()=>({c:[0,.95,-4.4],d:4.8,yaw:.45,p:.16}),f:t=>{var a=wk(t,0,3,-2.6,SZ),b=bowK(t,4.6,3),tr=t>3.1;return[{w:'G',x:tr?-.36:-.36,z:a.z,yaw:tr?0:PI,v:a.v,gone:a.gone,hr:tr?'thigh':[.2,.72,.12],hl:tr?'thigh':'side',bend:.72*b,slow:9},{w:'B',x:.4,z:a.z,yaw:tr?0:PI,v:a.v,gone:a.gone,cyc:.6,gl:!tr?{w:'G',s:'r',p:'hand',o:[0,0,0]}:null,hr:tr?'heart':'bq',hl:tr?'low':'side',bq:tr?'l':'r',bend:.45*b,slow:9},mc({talk:t>3.2&&t<4.6?tk(t):0})]},cap:t=>t<3.1?'손잡고 단상으로':t<4.5?'하객을 보고 나란히':'함께 인사 한 번',pov:t=>({w:'G',to:t<3.1?[0,1.3,-9]:[0,1.0-bowK(t,4.6,3),2]})};
S.guestBow=mix(S.toStage,{dur:5.4,f:t=>S.toStage.f(t+3.1),cap:t=>t<1.4?'하객을 보고 나란히':'함께 인사 한 번',cam:stageCam(4,.3),pov:t=>({w:ME(),to:[0,1.0-bowK(t+3.1,4.6,3),2]})});
// ── 서약 ──
var read=(o)=>t=>me(()=>mix({hl:'paper',hr:'paper',paper:1,hp:.2,smile:.5},o(t)));
var rc=front(2.5,1.02,.3,.05);
S.paper={dur:4,cam:rc,f:read(t=>({hl:t<.8?'low':'paper',hr:t<.8?'low':'paper'})),fx:t=>t>1.4?me(w=>({k:'pap',w:w})):[]};
S.slash={dur:4.4,cam:()=>({c:[0,.86,0],d:role==='both'?3.1:2.7,yaw:.2,p:.05}),f:read(()=>({hp:.25})),fx:t=>[{k:'lines',a:t/4.4}]};
S.read={dur:6,cam:rc,f:read(t=>({talk:(t%2.2)<1.6?tk(t):0,br:(t%2.2)<1.6?.2:1.6})),fx:t=>me(w=>({k:(t%2.2)<1.6?'say':'in',w:w})),cap:t=>(t%2.2)<1.6?'천천히 읽고':'"/"에서 숨 한 번'};
S.cry={dur:4.4,cam:rc,f:read(t=>({eye:.3,smile:.1,hp:.12,br:.5+.4*sin(t*5)})),fx:()=>me(w=>({k:'tear',w:w})),cap:()=>'읽기를 멈춰요'};
S.cryOut={dur:4.4,cam:rc,f:read(t=>({eye:.15,smile:.3,hp:.05,br:t<1?1.8*sm(0,1,t):1.8-2.2*sm(1,3.8,t)})),fx:t=>me(w=>({k:'tear',w:w})).concat(t>1&&t<3.8?me(w=>({k:'out',w:w})):[]),cap:t=>t<1?'숨을 마시고':'"후—" 길게 내쉬어요'};
S.point={dur:4,cam:rc,f:read(t=>({hr:t<.7?'paper':[-.0+.05*sin(t*1.4),.95+.02*cos(t*1.4),.27],hp:.28,smile:.3})),fx:t=>t>.9?me(w=>({k:'dot',w:w,s:'r'})):[]};
var mcSide={w:'S',x:-1.35,z:.25,yaw:1.25,hr:'mic',mic:1};
S.seeMC={dur:5,cam:()=>({c:[-.5,1,.1],d:role==='both'?4:3.5,yaw:.35,p:.08}),f:t=>me(()=>({hl:'paper',hr:'paper',paper:1,hp:t<1.2?.25:0,look:t<1.2?null:[-1.35,1.38,.25]})).concat([mix(mcSide,{look:[0,1.3,0],talk:t>2?tk(t):0})]),fx:t=>t>1.4?me(w=>({k:'gaze',w:w,to:[-1.1,1.38,.28]})).slice(0,1).concat(t>2?[{k:'say',w:'S'}]:[]):[],cap:t=>t<1.2?'막히면':t<2?'고개를 들어 사회자를 봐요':'다음 구절을 불러줘요'};
S.repeat={dur:5.6,cam:S.seeMC.cam,f:t=>{var a=t<2.4;return me(()=>({hl:'paper',hr:'paper',paper:1,talk:a?0:tk(t),look:a?[-1.35,1.38,.25]:null,hp:a?0:.18})).concat([mix(mcSide,{look:[0,1.3,0],talk:a?tk(t):0})])},fx:t=>t<2.4?[{k:'say',w:'S'}]:me(w=>({k:'say',w:w})),cap:t=>t<2.4?'사회자가 불러주면':'그대로 따라 읽어요'};
// ── 실수 ──
S.stop={dur:4.6,jump:1,cam:t=>({c:[0,.88,wk(t,0,1.7,-.7,0).z],d:role==='both'?4:3.7,yaw:.6,p:.1}),f:t=>{var a=wk(t,0,1.7,-.7,0);return me(w=>({z:a.z,v:a.v,gone:a.gone,cyc:w==='B'?.6:CYC,hl:w==='B'?'bq':'side',hr:w==='B'?'bq':'side',bq:w==='B'?'r':'',smile:.6}))},fx:t=>t>1.8?[{k:'okk',y:1.95}]:[],cap:t=>t<1.8?'걷다가':'두 발을 붙이고 멈춰요'};
S.smileP={dur:4.4,cam:()=>({c:[0,1.05,0],d:2.7,yaw:.05,p:.06}),f:t=>[{w:'G',x:-.4,yaw:.35,look:[.4,1.3,.1],eye:t>1?.18:1},{w:'B',x:.4,yaw:-.35,look:[-.4,1.35,.1],hl:'bq',hr:'bq',bq:'r',eye:t>1?.18:1}],fx:t=>t>1?[{k:'heart',w:'G'},{k:'heart',w:'B'}]:[]};
S.laugh={dur:3.6,cam:front(2.3,1.08,.2,.04),f:t=>me((w,i)=>({eye:.1,talk:.55+.4*abs(sin(t*9+i)),shrug:.18+.18*sin(t*18),bend:.06+.05*sin(t*6),hz:.08*sin(t*5+i)})),fx:()=>me(w=>({k:'ha',w:w}))};
S.laughT={dur:4,cam:S.smileP.cam,f:t=>S.smileP.f(2).map((c,i)=>mix(c,{eye:.1,talk:.4+.4*abs(sin(t*9+i)),shrug:.15+.15*sin(t*17+i)})),fx:()=>[{k:'ha',w:'G'},{k:'ha',w:'B'}]};
S.settle={dur:5,cam:S.smileP.cam,f:t=>S.smileP.f(0).map(c=>mix(c,{look:t>2.6?[0,1.3,4]:c.look,yaw:t>2.6?0:c.yaw,br:t<1?1.6*sm(0,1,t):1.6-1.6*sm(1,2.6,t)})),fx:t=>t>1&&t<2.6?[{k:'out',w:'G'},{k:'out',w:'B'}]:[],cap:t=>t<2.6?'숨 한 번 쉬고':'다시 이어가요'};
S.seeS={dur:4.8,cam:()=>({c:[-.5,1,.1],d:role==='both'?4:3.5,yaw:.35,p:.08}),f:t=>me(w=>({look:t<1?null:[-1.35,1.38,.25],hl:w==='B'?'bq':'side',hr:w==='B'?'bq':'side',bq:w==='B'?'r':''})).concat([mix(mcSide,{look:[0,1.3,0],talk:t>1.9?tk(t):0})]),fx:t=>t>1.2?[{k:'gaze',w:role==='b'?'B':'G',to:[-1.1,1.38,.28]}].concat(t>1.9?[{k:'say',w:'S'}]:[]):[],cap:t=>t<1.9?'고개만 돌려 사회자를 봐요':'사회자가 바로 이어가요'};
// ── 부모님 ──
var PX0=.95,PX1=2.02,PA=(o1,o2)=>[mix({w:'F',x:PX0,z:-3.05,yaw:PI},o1||{}),mix({w:'M',x:PX1,z:-3.05,yaw:PI,hl:'clasp',hr:'clasp'},o2||{})];
var pc=()=>({c:[1.5,.9,-3.5],d:4.1,yaw:PI-.52,p:.27});
S.pStand={dur:4.4,hall:1,par:1,cam:pc,f:()=>[{w:'G',x:PX0,z:-4.05,yaw:0,y:0,fw:.056,look:[PX0,1.3,-3]},{w:'B',x:PX1,z:-4.05,yaw:0,y:0,hl:'bq',hr:'bq',bq:'r',look:[PX1,1.25,-3]}].concat(PA()),fx:()=>[],pov:()=>({w:ME('B'),to:[1.68,1.22,-3]})};
S.pBow={dur:5.4,hall:1,par:1,cam:pc,f:t=>{var b=bowK(t,.8,3.4);return[{w:'G',x:PX0,z:-4.1,yaw:0,y:0,fw:.056,hl:'thigh',hr:'thigh',bend:.98*b,slow:9},{w:'B',x:PX1,z:-4.1,yaw:0,y:0,hr:'heart',hl:'low',bq:'l',bend:.62*b,slow:9}].concat(PA({bend:.12*bowK(t,1.4,3)},{bend:.12*bowK(t,1.4,3)}))},fx:t=>[{k:'arc',w:'G',a:bowK(t,.8,3.4)}],pov:t=>({w:'B',to:[1.68,1.24,-3]})};
S.pHug={dur:6,hall:1,par:1,cam:()=>({c:[1.5,.95,-3.4],d:3.8,yaw:PI-.62,p:.24}),f:t=>{var k=sm(.6,1.8,t)*(1-sm(5.3,5.9,t)),h=k>.6?'hug':k>.1?'reach':'side';return[{w:'G',x:PX0,z:-4+.52*k,yaw:0,y:0,hl:h,hr:h,bend:.1*k,eye:k>.8?.12:1},{w:'B',x:PX1,z:-4.05+.5*k,yaw:0,y:0,hl:h,hr:h,bend:.14*k,eye:k>.8?.12:1}].concat(PA({hl:h,hr:h,bend:.1*k,eye:k>.8?.15:1},{hl:h,hr:h,bend:.1*k,eye:k>.8?.15:1}))},fx:t=>t>1.8&&t<5.3?[{k:'heart',w:'G'},{k:'heart',w:'M'}]:[],cap:t=>t<1.4?'두 팔을 벌려':'꼭 안아드려요'};
S.parents={dur:12,hall:1,par:1,cam:pc,f:t=>t<5?S.pBow.f(t):S.pHug.f(cl(t-5.2,0,6)),fx:t=>t<5?S.pBow.fx(t):S.pHug.fx(t-5.2),cap:t=>t<5?'신부 측 부모님께 먼저 인사':'일어나시면 안아드려요',pov:t=>t<5?{w:ME('B'),to:[1.68,1.24,-3]}:null};
S.tears={dur:4.4,hall:1,par:1,cam:()=>({c:[1.45,1.0,-3.9],d:2.9,yaw:.5,p:.08}),f:t=>[{w:'G',x:1.05,z:-4.0,yaw:.25,y:0,look:[1.85,1.25,-3.9]},{w:'B',x:1.85,z:-4.02,yaw:-.1,y:0,hl:'bq',hr:'bq',bq:'r',eye:.3,smile:.5}],fx:()=>[{k:'tear',w:'B'}]};
S.wipe=mix(S.tears,{dur:5,f:t=>[{w:'G',x:1.05,z:-3.95,yaw:1.15,y:0,look:[1.85,1.3,-3.9],hr:'side',hl:'low',gl:t>.9?[1.68+.02*sin(t*5),1.27+.02*cos(t*5),-3.82]:null,hanky:'l'},{w:'B',x:1.85,z:-4.02,yaw:-.75,y:0,hl:'bq',hr:'bq',bq:'r',eye:.2,smile:1,look:[1.05,1.35,-3.8]}],fx:t=>t<1.6?[{k:'tear',w:'B'}]:[{k:'heart',w:'B'}]});
S.nextP={dur:6.4,hall:1,par:1,cam:()=>({c:[.1,.85,-3.55],d:5.4,yaw:PI-.35,p:.34}),f:t=>{var a=wk(t,2,5.6,0,2.9),x=1.05-a.gone;return[{w:'G',x:x-.05,z:-4.0,yaw:t>1.8&&t<5.6?-PI/2:0,y:0,v:a.v,gone:a.gone,hl:'link'},{w:'B',x:x+.7,z:-4.0,yaw:t>1.8&&t<5.6?-PI/2:0,y:0,v:a.v,gone:a.gone,cyc:.6,hl:'bq',hr:'bq',bq:'r',br:t<.6?1.7:1.7-1.9*sm(.6,2,t),eye:t<1.8?.2:1}].concat(PA(),[{w:'F2',x:-1.78,z:-3.05,yaw:PI},{w:'M2',x:-1.08,z:-3.05,yaw:PI,hl:'clasp',hr:'clasp'}])},fx:t=>t>.6&&t<1.9?[{k:'out',w:'B'}]:[],cap:t=>t<2?'"후—" 한 번 내쉬고':'신랑 측 부모님께 가요'};
// ── 하객 ──
S.lcr={dur:7,hall:1,cam:stageCam(3.7,.25),f:t=>{var i=min(2,floor(t/2.33)),X=[-2.4,0,2.4][i];return[mix(CP.G,{hl:'link',hr:'belly',look:[X,1,-.5]}),mix(CP.B,{hl:'bq',hr:'low',bq:'l',gr:{w:'G',s:'l',p:.22},look:[X,1,-.5]}),mc()]},fx:t=>{var i=min(2,floor(t/2.33));return[{k:'gaze',w:'G',to:[[-1.5,-.2,1.1][i],1.05,-3.2]}]},cap:t=>['왼쪽을','가운데를','오른쪽을'][min(2,floor(t/2.33))]+' 봐요',pov:t=>({w:'G',to:[[-2.4,0,2.4][min(2,floor(t/2.33))],1,-.5]})};
var gu=(o,p)=>[{w:role==='b'?'B':'G',x:-.5,yaw:.75,look:[.55,1.3,.35]},{w:'P',x:.55,z:.35,yaw:-1.1,look:[-.5,1.3,0]}].map((c,i)=>mix(c,i?p||{}:o));
var guc=()=>({c:[0,.92,.15],d:3.7,yaw:.05,p:.08});
S.name={dur:4.4,cam:guc,f:t=>gu({hr:'wave',talk:t>.5&&t<3?tk(t):0},{hr:t>1.6?'wave':'side'}),fx:t=>t>.5&&t<3.2?[{k:'txt',w:role==='b'?'B':'G',t:'민수야, 고마워!'}]:[{k:'heart',w:'P'}]};
S.eye2={dur:4.4,cam:guc,f:()=>gu({hl:'clasp',hr:'clasp'},{hl:'clasp',hr:'clasp'}),fx:t=>[{k:'gaze',w:role==='b'?'B':'G',to:[.35,1.32,.32]},{k:'num',t:t<1.2?'하나':t<3.6?'둘':'✓'}]};
S.nextG={dur:5,cam:()=>({c:[.25,.86,.3],d:4.3,yaw:-.92,p:.2}),f:t=>{var a=wk(t,1.4,3.6,0,.9);return[{w:role==='b'?'B':'G',x:-.6+a.gone,z:-.2,yaw:t>1.3&&t<3.7?PI/2:.6,v:a.v,gone:a.gone,cyc:.6,look:t<1.3?[.1,1.3,.6]:[1.5,1.3,.6],eye:t<1.3||t>3.8?.2:1},{w:'P',x:.0,z:.75,yaw:PI-.7,look:[-.5+a.gone,1.3,0]},{w:'F2',x:1.15,z:.7,yaw:PI+.6,look:[.3,1.3,0]}]},cap:t=>t<1.3?'웃으며 눈 맞추고':'다음 분께 가요'};
var tb=t0=>({dur:5.4,props:[['table',TR(0,0,-.1)],['tguests',TR(0,0,-.1)]],cam:()=>({c:[0,.88,.1],d:3.7,yaw:PI-.5,p:.3}),f:t0});
S.table=mix(tb(t=>[{w:'G',x:-.4,z:.85,yaw:PI,look:[0,1,-.6],bend:.3*bowK(t,1.6,3),slow:9,talk:t>.3&&t<1.6?tk(t):0},{w:'B',x:.42,z:.87,yaw:PI,look:[0,1,-.6],hr:'heart',hl:'low',bend:.3*bowK(t,1.6,3),slow:9}]),{fx:t=>t<1.8?[{k:'txt',w:'G',t:'맛있게 드세요'}]:[]});
S.tableEye=mix(tb(t=>{var X=[-.8,0,.8][min(2,floor(t/1.8))];return[{w:'G',x:-.4,z:.85,yaw:PI,look:[X,1,-.7]},{w:'B',x:.42,z:.87,yaw:PI,look:[X,1,-.7],hl:'clasp',hr:'clasp'}]}),{fx:t=>[{k:'gaze',w:'G',to:[[-.6,0,.6][min(2,floor(t/1.8))],1.05,-.35]}]});
S.photoT=mix(tb(t=>[{w:'G',x:-.4,z:.85,yaw:0,hl:'link',eye:t>2?.2:1},{w:'B',x:.42,z:.87,yaw:0,hl:'wave',hr:'low',gr:{w:'G',s:'l',p:.22},eye:t>2?.2:1}]),{cam:()=>({c:[0,1,.6],d:3.4,yaw:.15,p:.12}),fx:t=>t>2&&t<2.35?[{k:'flash'}]:[]});
// ── 식순 ──
S.wait={dur:7,cam:()=>({c:[0,.92,.1],d:3.8,yaw:.2,p:.12}),props:[['sofa',TR(0,0,-.45)]],f:t=>[{w:'G',x:-.42,z:.12,yaw:.45,look:[.42,1.3,.2],hl:'hold',hr:'side',talk:t>1&&t<3?tk(t):0},{w:'B',x:.44,z:.12,yaw:-.45,look:[-.4,1.35,.2],hr:'side',gr:{w:'G',s:'l',p:'hand',o:[0,0,0]},hl:'bq',bq:'l',eye:t>3?.2:1}],fx:t=>t>1&&t<3.4?[{k:'txt',w:'G',t:'오늘 정말 예쁘다'}]:t>3.4?[{k:'heart',w:'B'}]:[]};
S.doorW={dur:10,hall:1,props:t=>{var a=1.75*sm(6.6,8,t);return[['leaf',mul(TR(-.92,0,6.62),RY(a))],['leaf',mul(mul(TR(.92,0,6.62),SC(-1,1,1)),RY(a))]]},cam:()=>({c:[0,1.0,7.6],d:3.5,yaw:.45,p:.1}),f:t=>{var br=t<2.4?1.8*sm(0,2.4,t):1.8-2*sm(3,6.4,t),e=t<6.4?.5:1,k=t>6.8?[0,1.4,-4]:null;return[{w:'G',x:-.38,z:7.5,yaw:PI-(t<6.4?.35:0),hl:'belly',hr:'belly',br:br,eye:e,y:0,look:k},{w:'B',x:.42,z:7.5,yaw:PI+(t<6.4?.35:0),hl:'bq',hr:'bq',bq:'r',br:br,eye:e,y:0,look:k},mc()]},fx:t=>t<2.4?[{k:'in',w:'G'},{k:'in',w:'B'}]:t>3&&t<6.4?[{k:'out',w:'G'},{k:'out',w:'B'}]:[],cap:t=>t<2.4?'문 앞에서 숨 한 번':t<6.5?'길게 내쉬어요':'신호에 문이 열려요',pov:()=>({w:ME(),to:[0,1.3,2]})};
S.candle={dur:9,hall:1,props:[],cam:()=>({c:[0,1.0,-5],d:6.6,yaw:.12,p:.16}),f:t=>{var b=bowK(t,5.4,3),L=t>1.2&&t<4.6;return[{w:'M',x:1.6,z:-4.85,yaw:t<4.8?PI-.7:-PI/2,hl:'clasp',hr:'clasp',gl:L?[1.9,ST+1.0,-5.2]:null,bend:.4*b,slow:9,look:t<4.6?[1.95,1.2,-5.25]:null},{w:'M2',x:-1.6,z:-4.85,yaw:t<4.8?PI+.7:PI/2,hl:'clasp',hr:'clasp',gr:L?[-1.9,ST+1.0,-5.2]:null,bend:.4*b,slow:9,look:t<4.6?[-1.95,1.2,-5.25]:null},mc({talk:t<1?tk(t):0})]},fire:t=>t>2.2,cap:t=>t<4.8?'어머님 두 분이 초를 밝혀요':'서로 인사하세요'};
S.open={dur:8,hall:1,cam:()=>({c:[-1.7,1,-4.7],d:4.6,yaw:.35,p:.14}),f:t=>[mc({talk:tk(t),bend:.35*bowK(t,4.6,2.8),slow:9,hl:t<4.4?'open':'side',x:-2.1,z:-4.7})],fx:t=>t<4.4?[{k:'txt',w:'S',t:'결혼식을 시작하겠습니다!'}]:[],cap:t=>t<4.4?'사회자가 결혼식을 열어요':'박수 소리를 들으며 기다려요'};
S.ring={dur:8.6,hall:1,cam:stageCam(3,.12,0,1.02,.1),f:t=>{var a=t<4.2;return[mix(CP.G,{x:-.44,yaw:PI/2,look:[.1,.95,SZ],hr:a?[.03,.93,.4]:'side',hl:a?[.02,.9,.4]:[.02,.92,.42],bend:.05}),mix(CP.B,{x:.48,yaw:-PI/2,look:[-.05,.95,SZ],hl:a?'side':[.02,.91,.42],bq:'',hr:a?[-.0,.9,.42]:[.03,.94,.4],bend:.05})]},ringAt:t=>t<4.2?['G','r']:['B','r'],cap:t=>t<4.2?'신랑이 먼저 끼워줘요':'이어서 신부가 끼워줘요'};
S.vow={dur:9,hall:1,cam:stageCam(3.3,.25,0,1.05,.1),f:t=>{var a=t<4,l=t>7.2;return[mix(CP.G,{yaw:l?.7:.2,hl:'paper',hr:'paper',paper:1,talk:a?tk(t):0,hp:l?0:.18,look:l?[.4,1.45,SZ]:null}),mix(CP.B,{yaw:l?-.7:-.2,hl:'paper',hr:'paper',bq:'',paper:1,talk:!a&&!l?tk(t):0,hp:l?0:.18,look:l?[-.4,1.5,SZ]:null}),mc()]},fx:t=>t<4?[{k:'say',w:'G'}]:t<7.2?[{k:'say',w:'B'}]:[{k:'heart',w:'G'},{k:'heart',w:'B'}],cap:t=>t<7.2?'서약문을 보고 천천히 읽어요':'마지막 줄은 서로를 보며',pov:t=>{var b=role==='b';return{w:b?'B':'G',to:t<7.2?[b?.33:-.31,1.12,SZ+.4]:[b?-.5:.5,1.42,SZ+.05],pap:t<7.2}}};
S.declare={dur:7.4,hall:1,cam:()=>({c:[-.92,1.02,SZ],d:5.1,yaw:.22,p:.14}),f:t=>{var l=t>5;return[mix(CP.G,{hl:'link',hr:'belly',look:l?[.4,1.45,SZ]:[0,1,-1]}),mix(CP.B,{hl:'bq',hr:'low',bq:'l',gr:{w:'G',s:'l',p:.22},look:l?[-.4,1.5,SZ]:[0,1,-1]}),mc({talk:l?0:tk(t),hl:'paper'})]},fx:t=>t<5?[{k:'txt',w:'S',t:'부부가 되었음을 선언합니다'}]:[{k:'clap'}],cap:t=>t<5?'하객석을 보고 들어요':'박수가 나오면 서로를 봐요',pov:t=>({w:'G',to:t<5?[0,.95,1]:[.5,1.4,SZ+.05]})};
S.bless=mix(S.declare,{fx:t=>t<5?[{k:'txt',w:'S',t:'두 분, 오래오래 행복하세요'}]:[{k:'clap'}],cap:t=>t<5?'덕담을 들으며 하객을 봐요':'하객이 일어나면 팔짱을 끼고 행진 준비'});
var spk=(w,song)=>({dur:8,hall:1,cam:()=>({c:[.7,.95,-4.3],d:4.9,yaw:-.62,p:.18}),props:[['stand',TR(1.78,0,-3.62)]],f:t=>[mix(CP.G,{hl:'link',hr:'belly',yaw:.45,look:[1.8,1.35,-3.4]}),mix(CP.B,{hl:'bq',hr:'low',bq:'l',yaw:.45,gr:{w:'G',s:'l',p:.22},look:[1.8,1.35,-3.4],hz:song?.07*sin(t*2):0}),{w:w,x:1.8,z:-3.4,yaw:PI+.6,talk:song?.35+.6*abs(sin(t*2.6)):tk(t),hl:song?'open':'paper',hr:song?'heart':'paper',paper:!song,look:[0,1.4,SZ],hz:song?.1*sin(t*2):0}],fx:()=>[{k:'gaze',w:'B',to:[1.35,1.38,-3.75]},{k:song?'note':'say',w:w}],pov:()=>({w:'B',to:[1.8,1.25,-3.4]})});
S.speech=spk('P',0);S.song=spk('P',1);
S.allBow={dur:11,hall:1,par:1,cam:stageCam(6,.12,.05,.95,.16),f:t=>{var b=bowK(t,2,3.4),r=(w,x,o)=>mix({w:w,x:x,z:SZ,bend:.6*b,slow:9,hl:'thigh',hr:'thigh'},o||{});var X=t<5.4?null:[[-2.6,0,2.6][min(2,floor((t-5.4)/1.87))],1,-.6];return[r('G',-.36,{look:X}),r('B',.42,{look:X,hr:'heart',hl:'low',bq:'l',bend:.45*b}),r('F',1.2),r('M',1.92,{hl:'clasp',hr:'clasp',bend:.4*b}),r('M2',-1.1,{hl:'clasp',hr:'clasp',bend:.4*b}),r('F2',-1.82)]},cap:t=>t<1.9?'양가 부모님과 나란히':t<5.4?'신호에 맞춰 함께 인사':'고개 들고 왼쪽 → 가운데 → 오른쪽',fx:()=>[],pov:t=>({w:'G',to:t<5.4?[0,1-bowK(t,2,3.4),0]:[[-2.6,0,2.6][min(2,floor((t-5.4)/1.87))],1,-.6]})};
S.out={dur:12,hall:1,cam:t=>{var z=outZ(t).z;return{c:[0,.98,z],d:t<3?4.2:3.8,yaw:.28,p:.14}},f:t=>{var a=outZ(t),L=sin(t*1.1);return coupleLink({z:a.z,v:a.v,gone:a.gone,cyc:.62,hl:t<3?'belly':'wave',hr:'link',hy:-.55*max(0,L)},{z:a.z,v:a.v,gone:a.gone,cyc:.62,hy:.55*max(0,-L),hl:'bq',hr:'low',bq:'l',gl:null}).concat([mc({talk:t<2.6?tk(t):0})])},fx:t=>t<2.8?[{k:'txt',w:'S',t:'신랑, 신부 행진!'}]:[{k:'petal'},{k:'clap'}],cap:t=>t<2.8?'"행진!" 신호를 기다려요':'양옆 하객을 보며 웃어요',pov:t=>({w:'G',to:t<2.8?[0,1,2]:[sin(t*1.1)*3,1.05,outZ(t).z+4]})};
function outZ(t){return wk(t,3,12.6,SZ,2.4)}
S.photo={dur:6,hall:1,par:1,props:[['camera',TR(1.75,0,-2.3)]],cam:stageCam(6,-.12,.05,.95,.16),f:t=>{var e=t%3>2?.2:1;return coupleLink({z:SZ,eye:e,hr:'belly'},{z:SZ,eye:e}).concat([{w:'F',x:1.18,z:SZ-.1,eye:e},{w:'M',x:1.86,z:SZ-.05,hl:'clasp',hr:'clasp',eye:e},{w:'M2',x:-1.12,z:SZ-.05,hl:'clasp',hr:'clasp',eye:e},{w:'F2',x:-1.84,z:SZ-.1,eye:e}])},fx:t=>t%3>2&&t%3<2.3?[{k:'flash'}]:[],cap:()=>'카메라를 보고 웃어요',pov:()=>({w:'G',to:[1.75,1.05,-2.3]})};
S.bqGive={dur:8,hall:1,cam:()=>({c:[0,.95,-2.35],d:3.6,yaw:PI/2+.35,p:.13}),f:t=>{var b=bowK(t,3.4,3);return[{w:'F',x:-.4,z:-1.85,yaw:PI,hr:'link',bend:.15*b},{w:'B',x:.34,z:-1.85,yaw:PI,gl:{w:'F',s:'r',p:.22},hr:t>1.4?'bq':'reach',bq:t>1.8?'r':'',look:[0,1.3,-3]},{w:'G',x:t>3?-.32:.15,z:-2.85,yaw:0,hl:t<2?'reach':'thigh',hr:t<2?'reach':'thigh',bq:t<=1.8?'l':'',fw:.056,bend:.85*b,slow:9}]},cap:t=>t<2.6?'신부에게 부케를 건네고':'발을 붙이고 인사드려요'};
S.kid={dur:8,hall:1,cam:t=>({c:[0,.85,wk(t,0,7.4,3.4,-1.6).z-.2],d:3.7,yaw:PI-.55,p:.2}),f:t=>{var a=wk(t,0,7.4,3.4,-1.6);return[{w:'K',x:0,z:a.z,yaw:PI,v:a.v,gone:a.gone,cyc:.42,hl:'bq',hr:'bq',bq:'r'},mix(CP.G,{look:[0,.8,a.z]}),mix(CP.B,{look:[0,.8,a.z]}),mc()]},cap:()=>'걸어오는 화동을 보며 웃어요',pov:t=>({w:'B',to:[0,.75,wk(t,0,7.4,3.4,-1.6).z]})};
S.cake={dur:7,hall:1,props:[['cake',mul(TR(.03,ST,SZ+.5),SC(.8,.8,.8))]],cam:stageCam(3.4,.3,0,1.05,.14),f:t=>{var y=ST+1.0-.16*sm(2.4,3.6,t);return[mix(CP.G,{x:-.3,yaw:.25,hr:'side',gl:[-.02,y,SZ+.33],look:t<4?[0,1.1,SZ+.5]:[0,1.3,2],knife:'l'}),mix(CP.B,{x:.4,yaw:-.25,hl:'low',bq:'',gr:[.06,y+.03,SZ+.33],look:t<4?[0,1.1,SZ+.5]:[0,1.3,2]})]},fx:t=>t<2.4?[{k:'num',t:t<.9?'하나':t<1.7?'둘':'셋!'}]:t>4.8&&t<5.1?[{k:'flash'}]:[],cap:t=>t<4?'함께 잡고 "셋!"에':'카메라를 보고 웃어요'};
S.video={dur:7,hall:1,props:[['screen',TR(1.9,ST,-5.75)]],cam:()=>({c:[.7,1.15,SZ],d:4.6,yaw:.1,p:.1}),f:t=>[mix(CP.G,{hl:'link',hr:'belly',yaw:1.6,look:[1.9,1.65,-5.7]}),mix(CP.B,{hl:'bq',hr:'low',bq:'l',yaw:1.8,look:[1.9,1.65,-5.7]})],fx:()=>[{k:'heart',w:'B'}],pov:()=>({w:'B',to:[1.9,1.6,-5.7]})};
S.stand={dur:6,hall:1,cam:stageCam(3,.2,0,1.0,.08),f:()=>coupleLink({z:SZ,hr:'belly'},{z:SZ,hl:'bq'}),fx:t=>t<2?[{k:'dot',w:'G',s:'r'}]:t<4?[{k:'dot',w:'G',s:'l'}]:[{k:'dot',w:'B',s:'l'}],cap:t=>t<2?'신랑 한 손: 가볍게 주먹 쥐고 배 위':t<4?'신랑 다른 손: 팔짱이나 손잡기':'신부: 부케를 잡아요'};
S.duo={dur:8,hall:1,cam:stageCam(3.15,.1,0,1.06,.07),f:t=>{var w=t%4>1&&t%4<2.9,k=.05*sin(t*1.57);return[mix(CP.G,{x:-.3,hl:w?'wave':'belly',hr:'link',eye:w?.25:1,bend:0}),mix(CP.B,{x:.31,hl:'bq',hr:'low',bq:'l',gr:{w:'G',s:'l',p:.22},eye:t%4>1.6&&t%4<2.9?.25:1})]},fx:t=>[{k:'petal'}]};
// 첫 화면 예식장
var hk=()=>Object.keys(HP).filter(k=>k!=='base');
S.home={dur:600,sr:3.4,cam:()=>({c:[0,1.2,-4.6],d:6.3,yaw:0,p:.2}),
 props:t=>[['h_base',IDM]].concat(hk().filter(k=>HM.on[k]).map(k=>{if(k!==HM.nw)return['h_'+k,IDM];var u=cl((t-.5)/.8),b=u<=0?.001:u<1?1-Math.pow(2,-9*u)*cos(u*9):1;return['h_'+k,SC(1,max(.001,b),1)]})),
 gh:()=>hk().filter(k=>!HM.on[k]).map(k=>['h_'+k,IDM]),
 f:t=>{var y=HM.on.bow?ST:ypos(SZ);return coupleLink({z:SZ,y:y,hl:'belly',hr:'link',look:[sin(t*.5)*.5,1.35,2],eye:t%9>7.6?.2:1},{z:SZ,y:y,hl:'bq',hr:'low',bq:'l',eye:t%9>7.6?.2:1})},
 fx:t=>HM.on.RH?[{k:'petal'}]:[]};
// ── 돌발 상황 (골라 본 뒤 정답 동작) ──
S.qDress={dur:7.4,hall:1,cam:t=>({c:[0,.85,2.6],d:3.4,yaw:PI-.6,p:.14}),f:t=>{var a=wk(t,0,1.6,3.4,2.7),c=wk(t,5.4,7.2,2.7,2.1),z=t<5.4?a.z:c.z,k=hold(t,3,3.6,4.6,5.2);return[{w:'B',x:0,z:z,yaw:PI,v:t<5.4?a.v:c.v,gone:a.gone+c.gone,cyc:.6,hr:'bq',bq:'r',hl:k>.2?[.12,.5,.24]:'side',bend:.42*k,slow:7,eye:t>1.7&&t<3?.2:1,look:k>.1?null:[0,1.4,-4]},mc()]},cap:t=>t<1.6?'드레스를 밟았다면':t<3?'멈추고, 웃고':t<5.4?'앞자락을 살짝 정리한 뒤':'다시 걸어요'};
S.qBow=mix(S.gin,{dur:6.2});
S.qClap={dur:5,hall:1,cam:stageCam(3.8,.25),f:t=>[mix(CP.G,{hl:'link',look:[sin(t)*2,1,0]}),mix(CP.B,{hl:'bq',hr:'low',bq:'l',gr:{w:'G',s:'l',p:.22},look:[sin(t)*2,1,0],eye:.3})],fx:()=>[{k:'clap'},{k:'heart',w:'G'}],cap:()=>'웃으며 축하를 받아요'};
S.qWait={dur:6,hall:1,cam:()=>({c:[0,.95,5.2],d:3.4,yaw:PI-.4,p:.12}),f:t=>[{w:'G',z:5.3,x:-.31,yaw:PI,hl:'side',hr:'link',eye:t>2?.3:1},{w:'B',z:5.3,x:.3,yaw:PI,hr:'bq',hl:'side',gl:{w:'G',s:'r',p:.22},bq:'r'},mc({talk:tk(t)})],fx:()=>[{k:'pause'}],cap:()=>'그 자리에서 웃으며 기다려요'};
S.qRing=mix(S.ring,{dur:6,f:t=>S.ring.f(1).map(c=>mix(c,{look:t>2.4?(c.w==='G'?[.4,1.45,SZ]:[-.4,1.5,SZ]):c.look,eye:t>2.4?.2:1})),ringAt:()=>['G','r'],fx:t=>t>2.4?[{k:'heart',w:'G'},{k:'heart',w:'B'}]:[],cap:t=>t<2.4?'들어간 데까지만 끼우고':'서로 보며 웃고 넘어가요',pov:null});

// ── 내가 걷는 만큼 나아가는 버진로드 ── WK.n: 걸은 걸음, WK.of: 전체 걸음
var WK={n:0,of:10,z:5.7,v:0,p:0,w:'G'};
function wkZ(){var N=performance.now(),d=min(.1,max(0,(N-WK.p)/1000));WK.p=N;var end=WK.w==='G'?SZ:-2.1,to=lerp(5.7,end,cl(WK.n/WK.of)),dz=(to-WK.z)*(still?1:1-M.exp(-d*2.1));WK.z+=dz;WK.v=d>0?cl(abs(dz)/d/.9):0;return WK.z}
S.me={dur:1e6,hall:1,live:1,cam:()=>({c:[0,1,WK.z],d:3.6,yaw:PI-.5,p:.14}),
 f:t=>{var z=wkZ(),g=WK.w==='G',end=WK.n>=WK.of&&abs(z-(g?SZ:-2.1))<.25;return g?[{w:'G',x:0,z:z,yaw:end?0:PI,v:end?0:WK.v,gone:5.7-z,cyc:1.06,look:null},mc({talk:WK.n<1?.3:0})]:[{w:'B',x:0,z:z,yaw:PI,v:end?0:WK.v,gone:5.7-z,cyc:.78,hl:'bq',hr:'bq',bq:'r'},{w:'G',x:0,z:-3.35,yaw:0,look:[0,1.35,z],hl:end?'give':'side',eye:end?.25:1},mc()]},
 fx:t=>WK.n>=WK.of?(WK.w==='G'?[{k:'clap'},{k:'petal'}]:[{k:'petal'},{k:'heart',w:'G'}]):[],
 pov:t=>({w:WK.w,to:WK.w==='G'?(WK.n>=WK.of&&abs(WK.z-SZ)<.25?[0,1,2]:[0,1.35,WK.z-4]):[0,1.28,min(-3.35,WK.z-2)]})};
// ── 하객 앞에서 서약 읽기 ──
var VW={end:0,w:'G'};
S.vowMe={dur:24,hall:1,live:1,cam:stageCam(4),f:t=>coupleLink({z:SZ,hr:'belly'},{z:SZ,hl:'bq'}).concat([mc()]),fx:()=>VW.end?[{k:'clap'},{k:'petal'}]:[],pov:t=>({w:VW.w,to:[1.5*sin(t*PI/12),1.02,-.2]})};

/* ═════ 어떤 연습에 어떤 장면을 ═════ */
var DO={
 walk:[['lookG','walkG','bow3'],['lookB','walkB','nodB'],['arm','sides','march']],
 shake:['breath',['up','hold3','down'],['toes','hold5','relax']],
 vow:[['paper','slash','read'],['cry','cryOut','read'],['point','seeMC','repeat']],
 mistake:[['stop','smileP','seeS'],['laugh','laughT','settle']],
 parents:[['pStand','pBow','pHug'],['tears','wipe','nextP']],
 bow:[['feet','hands','bowG'],['feetB','chestH','bowB'],['faceEach','bowBf','bowBoth'],['pBow','pHug','lcr']],
 father:[['dadArm','dadWalk','dadNod'],['gBowDad','give','toStage']],
 guest:[['name','eye2','nextG'],['table','tableEye','photoT']],
 order:[null,'wait','doorW','gin','vow','parents','out'],
 guide:['candle','gin','bin','guestBow','stand','ring','vow','declare','speech','song','parents','allBow','out','photo'],
 oops:['qDress','qBow','qClap','qRing','cryOut','song','seeS','qWait']
},RHM={'개식사':'open','화촉 점화':'candle','신랑 입장':'gin','신부 입장':'bin','부케 전달':'bqGive','단상으로 · 하객 인사':'toStage','화동 · 화견 입장':'kid','예물 교환':'ring','혼인서약':'vow','성혼선언':'declare','축사':'speech','축가':'song','케이크 커팅':'cake','부모님 감사영상':'video','부모님께 인사':'parents','하객 여러분께 인사':'allBow','덕담 · 하객 기립':'declare','행진':'out','폐식 · 기념 촬영':'photo'};

/* ═════ 한 장면 그리기 ═════ */
var cur=null,cast={},t0=0,last=0,W=0,H=0,raf=0,pov=false,drag=0,camS=null,DPR=1,slowN=0,still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var ph={on:0,k:0,t:0,d:4,v:()=>{var e=cl((performance.now()-ph.t)/1000/ph.d);return ph.k===0?sm(0,1,e):ph.k===1?1:1-sm(0,1,e)}};
var wasLive=false,hint=null,view,capE,povB,EY=[0,0,9];
function build(){
 box3=document.createElement('div');box3.className='s3';box3.innerHTML='<div class="s3v"><canvas aria-hidden="true"></canvas><canvas role="img" aria-label="연습 동작을 보여주는 움직이는 3D 그림"></canvas><button class="s3p" type="button" hidden></button><span class="s3h">↔ 밀면 돌아가요</span></div><div class="s3c" hidden></div>';view=box3.children[0];
 cv3=view.children[0];cv2=view.children[1];capE=box3.children[1];povB=view.children[2];hint=view.children[3];g=cv2.getContext('2d');
 gl=cv3.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)throw 0;setup();
 cv3.addEventListener('webglcontextlost',e=>e.preventDefault());cv3.addEventListener('webglcontextrestored',()=>{try{setup()}catch(e){broken=true}});
 povB.onclick=()=>{pov=!pov;camS=null;povL();if(still)frame(performance.now(),1)};
 var dx=0,dn=false;cv2.addEventListener('pointerdown',e=>{dn=true;dx=e.clientX});window.addEventListener('pointermove',e=>{if(!dn)return;drag=cl(drag+(dx-e.clientX)*.009,-2.2,2.2);if(abs(drag)>.25&&hint){hint.remove();hint=null}dx=e.clientX;if(still)frame(performance.now(),1)});['pointerup','pointercancel'].forEach(n=>window.addEventListener(n,()=>{dn=false}));
 if(window.ResizeObserver)new ResizeObserver(size).observe(view)}
function povL(){var P=cur&&cur.sc.pov&&cur.sc.pov(0),n=P?(role==='both'?(P.w==='G'?'신랑 눈으로':'신부 눈으로'):(P.w==='G')===(role==='g')?'내 눈으로':P.w==='G'?'신랑 눈으로':'신부 눈으로'):'';povB.textContent=pov?'‹ 밖에서 보기':n+' 보기';povB.className='s3p'+(pov?' on':'')}
function size(){var r=view.getBoundingClientRect();if(!r.width)return;W=r.width;DPR=FM.on&&FM.w?FM.w*(slowN>1&&FM.cb?.7:1)/W:min(slowN>2?1.25:2,window.devicePixelRatio||1);H=r.height;[cv3,cv2].forEach(c=>{c.width=M.round(W*DPR);c.height=M.round(H*DPR)});if(still&&cur)frame(performance.now(),1)}
function toPx(vp,p){var q=projP(vp,p);return[(q[0]*.5+.5)*W,(.5-q[1]*.5)*H,q[2]]}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
var TC='#b5674a',FN='Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
function label(t,x,y,fs,bgc,fc){g.font='700 '+fs+'px '+FN;var w=g.measureText(t).width+fs*1.3,h=fs*1.9;x=cl(x,w/2+6,W-w/2-6);y=cl(y,h/2+4,H-h/2-4);g.save();g.shadowColor='rgba(90,45,20,.22)';g.shadowBlur=8;g.shadowOffsetY=2;g.fillStyle=bgc;rr(x-w/2,y-h/2,w,h,h/2);g.fill();g.restore();g.fillStyle=fc;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+fs*.05)}
function heart(x,y,h,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+h*.75);g.bezierCurveTo(x-h*1.5,y-h*.2,x-h*.6,y-h*1.1,x,y-h*.35);g.bezierCurveTo(x+h*.6,y-h*1.1,x+h*1.5,y-h*.2,x,y+h*.75);g.fill()}
function arrow(x,y,dx,dy,l,c,w){g.save();g.translate(x,y);g.rotate(atan2(dy,dx));g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-l/2,0);g.lineTo(l/2,0);g.moveTo(l/2-w*2,-w*2);g.lineTo(l/2,0);g.lineTo(l/2-w*2,w*2);g.stroke();g.restore()}
function overlay(fx,vp,t,pv){var u=cl(H/250,.8,1.5);fx.forEach(f=>{if(!f)return;var c=f.w&&cast[f.w];if(f.w&&!c)return;if(pv&&f.w===pv)return;var k=f.k,p,q,a,i;
 if(k==='gaze'){if(pv||dot(nor(sub(f.to,c.eyeP)),nor(sub(EY,c.eyeP)))>.8)return;p=toPx(vp,c.eyeP);q=toPx(vp,f.to);if(p[2]<0||q[2]<0)return;var col=f.bad?'#8d8078':TC;g.save();g.strokeStyle='#fff';g.lineWidth=6*u;g.lineCap='round';g.globalAlpha=.75;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.globalAlpha=1;g.strokeStyle=col;g.lineWidth=3*u;g.setLineDash([.1,8*u]);g.lineDashOffset=-t*22;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.restore();a=(7+1.4*sin(t*5))*u;g.fillStyle='#fff';g.beginPath();g.arc(q[0],q[1],a+3,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(q[0],q[1],a,0,7);g.fill();if(f.bad){g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();g.moveTo(q[0]-3,q[1]-3);g.lineTo(q[0]+3,q[1]+3);g.moveTo(q[0]+3,q[1]-3);g.lineTo(q[0]-3,q[1]+3);g.stroke()}}
 else if(k==='arr'){if(f.a<=0)return;[-1,1].forEach(s=>{p=toPx(vp,at(c.che,[s*.3,1.08,0]));g.globalAlpha=f.a;arrow(p[0],p[1]-f.d*(6+5*sin(t*6))*u,0,-f.d,30*u,'#fff',9*u);arrow(p[0],p[1]-f.d*(6+5*sin(t*6))*u,0,-f.d,30*u,TC,5*u);g.globalAlpha=1})}
 else if(k==='press'){if(f.a<=0)return;[-1,1].forEach(s=>{p=toPx(vp,[s*.1,.17,.16]);g.globalAlpha=f.a;arrow(p[0],p[1]-14*u+3*sin(t*9)*u,0,1,30*u,'#fff',9*u);arrow(p[0],p[1]-14*u+3*sin(t*9)*u,0,1,30*u,TC,5*u);g.globalAlpha=1})}
 else if(k==='ripple'){p=toPx(vp,[0,0,.1]);for(i=0;i<2;i++){a=(f.a+i*.35)%1;g.globalAlpha=(1-a)*.7*(f.a>0?1:0);g.strokeStyle=TC;g.lineWidth=3*u;g.beginPath();g.ellipse(p[0],p[1],(30+90*a)*u,(12+34*a)*u,0,0,7);g.stroke()}g.globalAlpha=1}
 else if(k==='inw'){[-1,1].forEach(s=>{p=toPx(vp,[s*.27,.03,.1]);g.globalAlpha=f.a;arrow(p[0],p[1],-s,0,28*u,'#fff',9*u);arrow(p[0],p[1],-s,0,28*u,TC,5*u);g.globalAlpha=1})}
 else if(k==='okk')label('✓ 좋아요',W/2,H-24*u,14*u,'#6f8c68','#fff');
 else if(k==='num')label(f.t,W/2,H-26*u,20*u,TC,'#fff');
 else if(k==='cnt'){if(f.t)label(f.t,W/2,H-24*u,16*u,TC,'#fff')}
 else if(k==='beat'){var y=H-24*u,bx=cur.sc.pov?W*.3:W/2;[0,1].forEach(i=>label(['하나','둘'][i],bx+(i?34:-34)*u,y,14*u,f.n===i?TC:'rgba(255,255,255,.85)',f.n===i?'#fff':'#a08a7c'))}
 else if(k==='arc'){if(f.a<.12)return;p=toPx(vp,at(c.B?c.B.subarray(0,16):IDM,[0,.74,0]));q=toPx(vp,c.top);var r=hypot(p[0]-q[0],p[1]-q[1])*1.06,e=atan2(q[1]-p[1],q[0]-p[0]),d=wrap(e+PI/2);g.globalAlpha=min(1,f.a*1.4);g.strokeStyle='#fff';g.lineWidth=7*u;g.lineCap='round';g.beginPath();g.arc(p[0],p[1],r,-PI/2,-PI/2+d,d<0);g.stroke();g.strokeStyle=TC;g.lineWidth=3.6*u;g.setLineDash([.1,8*u]);g.beginPath();g.arc(p[0],p[1],r,-PI/2,-PI/2+d,d<0);g.stroke();g.setLineDash([]);g.globalAlpha=1}
 else if(k==='dot'){p=toPx(vp,add(c.arm[f.s].W,[0,.02,0]));for(i=0;i<2;i++){a=(t*.8+i*.5)%1;g.globalAlpha=1-a;g.strokeStyle=TC;g.lineWidth=3*u;g.beginPath();g.arc(p[0],p[1],(9+20*a)*u,0,7);g.stroke()}g.globalAlpha=1}
 else if(k==='pap'){p=toPx(vp,at(c.che,[0,.95,.34]));g.globalAlpha=.5+.5*sin(t*5);g.strokeStyle=TC;g.lineWidth=3*u;rr(p[0]-26*u,p[1]-22*u,52*u,44*u,8*u);g.stroke();g.globalAlpha=1}
 else if(k==='in'||k==='out'){p=toPx(vp,at(c.hea,[0,k==='in'?1.31:1.25,.25]));q=toPx(vp,at(c.hea,[0,k==='in'?1.31:1.23,.62]));d=[q[0]-p[0],q[1]-p[1]];var L=hypot(d[0],d[1]);if(L<16){d=[pv?0:14,8];L=16}var n=[d[0]/L,d[1]/L];for(i=0;i<3;i++){a=(t*(k==='in'?.9:.6)+i/3)%1;if(k==='in')a=1-a;var len=34*u,xx=p[0]+n[0]*(6+a*len),yy=p[1]+n[1]*(6+a*len)+(i-1)*5*u*a;g.globalAlpha=(k==='in'?a:1-a)*.95;g.fillStyle=k==='in'?'#9fc3cf':'#ffffff';g.strokeStyle=k==='in'?'#6fa3b3':'#d9b7a3';g.lineWidth=1.4;g.beginPath();g.arc(xx,yy,(3+a*6)*u,0,7);g.fill();g.stroke()}g.globalAlpha=1}
 else if(k==='tear'){[-1,1].forEach((s,j)=>{a=(t*.7+j*.45)%1;p=toPx(vp,at(c.hea,[s*.085,1.29-a*.11,.212]));g.globalAlpha=1-a*a;g.fillStyle='#7fc0dc';g.beginPath();g.arc(p[0],p[1],3.4*u,0,7);g.fill();g.beginPath();g.moveTo(p[0]-2.7*u,p[1]-1.6*u);g.lineTo(p[0],p[1]-7.5*u);g.lineTo(p[0]+2.7*u,p[1]-1.6*u);g.fill();g.globalAlpha=1})}
 else if(k==='heart'||k==='say'||k==='note'||k==='txt'||k==='ha'){p=toPx(vp,c.top);if(p[2]<0)return;y=max(24*u,p[1]-14*u);
  if(k==='txt')return label(f.t,p[0],y,13.5*u,'#fff','#8a4a35');if(k==='ha')return label('하하',p[0]+sin(t*8+c.x)*2,y,13*u,'#fff',TC);
  var sz=15*u;g.save();g.shadowColor='rgba(90,45,20,.22)';g.shadowBlur=7;g.shadowOffsetY=2;g.fillStyle='#fff';g.beginPath();g.ellipse(p[0],y,sz*1.15,sz*.82,0,0,7);g.fill();g.beginPath();g.moveTo(p[0]-4*u,y+sz*.6);g.lineTo(p[0],y+sz*1.15);g.lineTo(p[0]+5*u,y+sz*.6);g.fill();g.restore();
  if(k==='say')[-1,0,1].forEach(i=>{g.fillStyle=TC;g.beginPath();g.arc(p[0]+i*sz*.5,y-max(0,sin(t*6-i*.9))*sz*.2,sz*.15,0,7);g.fill()});else if(k==='note'){g.fillStyle=TC;g.font='700 '+sz*1.3+'px '+FN;g.textAlign='center';g.textBaseline='middle';g.fillText('♪',p[0],y+sin(t*4)*2)}else heart(p[0],y,sz*.52*(1+.08*sin(t*5)),'#e0705c')}
 else if(k==='clap'){for(i=0;i<7;i++){a=(t*.45+rnd(i))%1;x=(i%2?.03+rnd(i+3)*.2:.77+rnd(i+3)*.2)*W;g.globalAlpha=sin(a*PI)*.95;g.font=(17*u)+'px '+FN;g.textAlign='center';g.fillText('👏',x,H*(.95-a*.35))}g.globalAlpha=1}
 else if(k==='petal'){for(i=0;i<22;i++){a=(t*(.12+rnd(i)*.1)+rnd(i+9))%1;var x=(rnd(i+40)+.05*sin(t*1.4+i))*W;g.save();g.translate(x,a*H*1.1-8);g.rotate(t*1.5+i);g.globalAlpha=.9*sin(a*PI);g.fillStyle=['#f3b8a6','#ffffff','#eba793','#fbe3d6'][i%4];g.beginPath();g.ellipse(0,0,5.4*u,3.2*u,0,0,7);g.fill();g.restore()}}
 else if(k==='flash'){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,0,W,H)}
 else if(k==='cue')label(f.t,W/2,24*u,14*u,'#fff','#8a4a35');
 else if(k==='pause')label('음악이 멈췄어요',W/2,H-24*u,13*u,'#fff','#8a4a35');
 else if(k==='lines'){var pw=min(W*.72,250*u),phh=min(H*.56,140*u),X=W/2-pw/2,Y=H-phh-10;g.save();g.shadowColor='rgba(90,45,20,.25)';g.shadowBlur=14;g.fillStyle='#fffdf8';rr(X,Y,pw,phh,14);g.fill();g.restore();var tx=[['오늘 여러분 앞에서','약속합니다.'],['힘든 날에도','당신 편에 서겠습니다.'],['언제까지나','사랑하겠습니다.']];tx.forEach((l,i)=>{var y=Y+phh*(.24+i*.27),fs=min(14.5*u,pw/15.5);g.font='500 '+fs+'px "Gowun Batang",serif';g.textAlign='left';g.textBaseline='middle';g.fillStyle='#4a3329';g.fillText(l[0],X+16,y);var w=g.measureText(l[0]).width;if(f.a>.15+i*.22){g.fillStyle=TC;g.font='800 '+fs*1.5+'px '+FN;g.fillText('/',X+19+w,y)}g.font='500 '+fs+'px "Gowun Batang",serif';g.fillStyle='#4a3329';g.fillText(l[1],X+31+w,y)})}
 })}
function chars(pr,vp,lp,eye,skip,list){gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u('VP'),false,vp);gl.uniformMatrix4fv(pr.u('LP'),false,lp);if(eye){gl.uniform3fv(pr.u('eye'),eye);gl.uniform3fv(pr.u('bg'),BG);gl.uniform1f(pr.u('al'),1);gl.uniform3fv(pr.u('K2'),K2)}
 list.forEach(p=>{if(p.w===skip)return;gl.uniformMatrix4fv(pr.u('B'),false,p.B);gl.uniform3fv(pr.u('L'),p.L);if(eye)gl.uniform3fv(pr.u('C'),WHO[p.w].cl);[bodyG(WHO[p.w].b||WHO[p.w].k),hairG(WHO[p.w].h)].concat(WHO[p.w].gs?[glassG()]:[]).forEach(m=>{gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)})})}
function props(pr,vp,lp,eye,L,al){gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u('VP'),false,vp);gl.uniformMatrix4fv(pr.u('LP'),false,lp);if(eye){gl.uniform3fv(pr.u('eye'),eye);gl.uniform3fv(pr.u('bg'),BG);gl.uniform1f(pr.u('al'),al||1);gl.uniform3fv(pr.u('K2'),K2)}
 L.forEach(a=>{var m=propG(a[0]);gl.uniformMatrix4fv(pr.u('Mo'),false,a[1]);gl.bindVertexArray(m.a);if(m.r&&cutF){var s0=-1,n0=0,go=()=>{if(s0>=0)gl.drawElements(gl.TRIANGLES,n0,gl.UNSIGNED_INT,s0*4);s0=-1};m.r.forEach(q=>{if(cutF(q))return go();if(s0<0){s0=q.s;n0=0}n0+=q.n});go()}else gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)})}
var cutF=null,LS=1,K2=null;
function frame(now,force){
 var sc=cur.sc,e=max(0,(now-t0)/1000),dt=min(.06,max(0,(now-last)/1000));last=now;if(still)e=sc.dur*.55;else if(e>=sc.dur){t0=now-((now-t0)%(sc.dur*1000));e=(now-t0)/1000;var jp=sc.hall||sc.jump;if(jp)Object.keys(cast).forEach(k=>{cast[k].s={}});camS=jp?null:camS;if(jp&&cv3.animate&&!still)[cv3,cv2].forEach(c=>c.animate([{opacity:.0},{opacity:1}],{duration:260}))}
 var t=now/1000,L=sc.f(e),seen={},list=[];
 L.forEach((o,i)=>{var p=cast[o.w]||(cast[o.w]={w:o.w,i:i+1,s:{}});if(still)p.s={};seen[o.w]=1;pose(p,o,still?1.3:t,dt);if(still)pose(p,o,1.3,0);list.push(p)});
 // 서로 손을 잡는 자세는 상대 자리가 정해진 뒤 한 번 더 맞춘다
 L.forEach((o,i)=>{if((o.gl&&o.gl.w)||(o.gr&&o.gr.w))pose(list[i],o,still?1.3:t,0)});
 Object.keys(cast).forEach(k=>{if(!seen[k])delete cast[k]});
 var A=[];if(sc.hall){A.push(['shell',IDM],['hall',IDM],['seats',IDM]);if(!sc.par)A.push(['parents',IDM])}(typeof sc.props==='function'?sc.props(e):sc.props||[]).forEach(a=>A.push(a));
 if(sc.hall){var fire=sc.fire?sc.fire(e):true;if(fire)[-1,1].forEach(s=>A.push(['flame',mul(TR(s*1.95,ST+.95,-5.25),SC(1,1+.12*sin(t*9+s),1))]))}
 list.forEach(p=>{var o=p.o;if(o.bq)A.push(['bouquet',mul(p.hand[o.bq==='l'?0:1],about([0,0,0],RX(-.35)))]);if(o.mic)A.push(['mic',p.hand[1]]);if(o.hanky)A.push(['hanky',p.hand[0]]);if(o.knife)A.push(['knife',mul(TR.apply(null,p.arm.l.W),RY(.1))]);
  if(o.paper){var a=p.arm.l.W,b=p.arm.r.W,c=[(a[0]+b[0])/2,(a[1]+b[1])/2+.05,(a[2]+b[2])/2],f=at(p.che,[0,.95,1]),h=at(p.che,[0,.95,0]);A.push(['paper',mul(TR(c[0],c[1],c[2]),mul(RY(atan2(f[0]-h[0],f[2]-h[2])),RX(.5)))])}});
 if(sc.ringAt){var r=sc.ringAt(e),hw=cast[r[0]].arm[r[1]].W;A.push(['ring',mul(TR(hw[0]+(r[0]==='G'?.07:-.07),hw[1]+.05,hw[2]),mul(RY(PI/2+.5),SC(1.25,1.25,1.25)))])}
 var P=pov&&sc.pov?sc.pov(e):null,cam=sc.cam(e),vp,ey,tg,fv=.52,asp=W/H,skip=null;
 if(P&&cast[P.w]){var pp=cast[P.w];ey=add(pp.head,[0,.03,0]);tg=P.to;if(!camS||camS.k!==1)camS={k:1,t:tg.slice()};var kk=still?1:1-M.exp(-dt*4);camS.t=camS.t.map((v,i)=>v+(tg[i]-v)*kk);var dd=sub(camS.t,ey),yy=atan2(dd[0],dd[2])-drag*.6,hh=hypot(dd[0],dd[2]);tg=[ey[0]+sin(yy)*hh,camS.t[1],ey[2]+cos(yy)*hh];fv=.92;skip=P.w}
 else{var wi=FM.on?FM.wi:max(1,1.5/asp),y0=cam.yaw+(still?0:sin(t*.25)*.05)+drag;var q=[cam.c[0],cam.c[1],cam.c[2],cam.d*wi];if(!camS||camS.k!==0||force)camS={k:0,q:q.slice(),y:y0,p:cam.p};var k2=still?1:1-M.exp(-dt*3.2),k3=1-M.exp(-dt*9);camS.q=camS.q.map((v,i)=>v+(q[i]-v)*(i===2?k3:k2));camS.y+=wrap(y0-camS.y)*(1-M.exp(-dt*5));camS.p+=(cam.p-camS.p)*k2;tg=camS.q.slice(0,3);var d0=camS.q[3];ey=[tg[0]+sin(camS.y)*cos(camS.p)*d0,tg[1]+sin(camS.p)*d0,tg[2]+cos(camS.y)*cos(camS.p)*d0]}
 // 카메라와 인물 사이를 막는 하객·꽃은 잠시 치운다
 cutF=null;if(P)cutF=q=>hypot(q.x-ey[0],q.z-ey[2])<.5;else if(sc.hall){var fx=tg[0]-ey[0],fz=tg[2]-ey[2],fl=hypot(fx,fz);fx/=fl;fz/=fl;cutF=q=>{var a=(q.x-ey[0])*fx+(q.z-ey[2])*fz,b=abs((q.x-ey[0])*fz-(q.z-ey[2])*fx);return a<fl-(sc.keep||.75)&&b<(sc.wide||1.5)}}
 if(cutF)A=A.filter(a=>a[0]!=='flame'||!cutF({x:a[1][12],z:a[1][14]}));
 var ls=P?(P.to[2]<cast[P.w].z?-1:1):cos(cam.yaw)>=-.05?1:-1;LS=camS.l=camS.l===undefined?ls:camS.l+(ls-camS.l)*(still?1:1-M.exp(-dt*3));if(P)LS=-LS;var LK=nor([-.5*(LS<0?-1:1),1,.72*LS]);K2=LK;
 vp=mul(persp(fv,asp,.12,60),lookM(ey,tg));
 var fc=P?[tg[0],.5,lerp(ey[2],tg[2],.6)]:[tg[0],.6,tg[2]],R=sc.hall?(P?4.6:3.6):sc.sr||2.2,lp=mul(ortho(R,.1,26),lookM(add(fc,LK,13),fc));
 g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);if(!gl.isContextLost()){
 gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SMs,SMs);gl.clear(gl.DEPTH_BUFFER_BIT);chars(prSC,lp,lp,null,null,list);props(prSP,lp,lp,null,A.filter(a=>a[0]!=='flame'&&a[0]!=='shell'));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv3.width,cv3.height);gl.clearColor(BG[0],BG[1],BG[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);
 gl.useProgram(prG.p);gl.uniformMatrix4fv(prG.u('VP'),false,vp);gl.uniformMatrix4fv(prG.u('LP'),false,lp);gl.uniform3fv(prG.u('eye'),ey);gl.uniform3fv(prG.u('bg'),BG);gl.uniform1f(prG.u('room'),sc.hall?0:1);var F=new Float32Array(24);list.slice(0,8).forEach((p,i)=>{F[i*3]=p.x;F[i*3+1]=p.z;F[i*3+2]=p.y>.01?0:1});gl.uniform3fv(prG.u('F'),F);gl.bindVertexArray(gVA);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 if(!P&&ey[2]<-5.2&&tg[2]>ey[2])A=A.filter(a=>a[0]!=='shell');
 props(prP,vp,lp,ey,P?A.filter(a=>!near(a,ey,P)):A);chars(prC,vp,lp,ey,skip,list);
 if(sc.gh){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);props(prP,vp,lp,ey,sc.gh(e),.42);gl.disable(gl.BLEND)}
 // 면사포
 var V=list.filter(p=>WHO[p.w].veil&&p.w!==skip);if(V.length){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(prC.p);gl.uniform1f(prC.u('al'),.42);V.forEach(p=>{gl.uniformMatrix4fv(prC.u('B'),false,p.B);gl.uniform3fv(prC.u('L'),p.L);gl.uniform3fv(prC.u('C'),WHO.B.cl);var m=veilG();gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)});gl.depthMask(true);gl.disable(gl.BLEND)}
 }
 EY=ey;overlay((sc.fx?sc.fx(e):[]).filter(f=>f&&(!FM.on||FM.fx.indexOf(f.k)>=0)),vp,still?1.3:t,skip);
 var c=sc.cap?sc.cap(e):'';if(P)c=c||'';if(c!==cur.c){cur.c=c;capE.textContent=c||'\u00a0'}}
// 내 눈으로 볼 때 내 손에 든 것이 화면을 가리지 않게 한다 (서약문은 남긴다)
function near(a,ey,P){if(MAKE[a[0]])return false;var m=a[1],d=hypot(m[12]-ey[0],m[13]-ey[1],m[14]-ey[2]);return d<.55&&!(P.pap&&a[0]==='paper')}
var avg=16;
function loop(now){raf=0;if(!cur||!box3.isConnected){cur=null;ph.on=0;return}
 if(!document.hidden&&W&&!window.__w3dfreeze){var r=box3.getBoundingClientRect();if(r.bottom>0&&r.top<(window.innerHeight||9999)){if(loop.z){loop.z=0;size()}try{frame(now);if(FM.on&&FM.cb)FM.cb(cv3,cv2)}catch(e){window.W3E=e;S[cur.k]=null;cur=null;box3.dispatchEvent(new CustomEvent('w3dfail',{bubbles:true}));return}avg=avg*.95+(now-(loop.p||now-16))*.05;if(avg>45&&slowN<3&&now-(loop.q||0)>1500){slowN++;loop.q=now;loop.z=1}}loop.p=now}
 raf=requestAnimationFrame(loop)}
var okv=null,FM={on:0,wi:1,fx:['petal','heart','clap','note'],cb:null};
window.H3={hall:(on,nw)=>{HM.on={};on.forEach(k=>{HM.on[k]=1});HM.nw=nw||''},has:k=>!!S[k]&&W3D.ok(),mount:(el,k,o)=>W3D.show(el,k,{role:o}),breathe:(k,d)=>W3D.phase(k>2?null:k,d),cover:(id,o)=>W3D.cover(id,o),walk:(w,n,of)=>{WK.w=w==='b'?'B':'G';WK.n=n;WK.of=of||10;if(!n){WK.z=5.7;WK.p=performance.now();camS=null}if(still&&cur)frame(performance.now(),1)},vow:(w,end)=>{VW.w=w==='b'?'B':'G';VW.end=end?1:0}};
window.W3D={
 ok:function(){if(broken)return false;if(okv!==null)return okv;try{var c=document.createElement('canvas');okv=!!c.getContext('webgl2')&&typeof Symbol!=='undefined'}catch(e){okv=false}return okv},
 has:function(k){return !!S[k]},
 key:function(id,i,c){var a=DO[id];if(!a)return null;a=a[i];if(!a)return null;return typeof a==='string'?a:a[c||0]||null},
 rh:function(t){return RHM[t]||null},
 cover:function(id,r){return{order:'bin',walk:r==='b'?'bin':'gin',shake:'doorW',vow:'vow',oops:'qDress',mistake:'smileP',parents:'pHug',bow:'allBow',father:'dadWalk',guest:'eye2',guide:'toStage',forget:'wait',cond:'doorW',after:'table',RH:'out'}[id]||null},
 show:function(el,k,o){if(!this.ok()||!S[k]||!el)return false;try{if(!box3)build();role=(o&&o.role)||'both';if(role!=='g'&&role!=='b')role='both';if(box3.parentNode!==el){el.innerHTML='';el.appendChild(box3)}
   ph.on=0;cur={k:k,sc:S[k],c:null};cast={};t0=last=performance.now();drag=0;camS=null;var hasP=!!S[k].pov,lv=!!S[k].live;if(!hasP||wasLive)pov=false;if(lv)pov=true;wasLive=lv;povB.hidden=!hasP||lv;view.classList.toggle('lv',lv);povL();capE.hidden=!S[k].cap;size();frame(t0,1);if(!raf&&!still)raf=requestAnimationFrame(loop);if(hint&&!hint.q){hint.q=1;setTimeout(()=>{if(hint){hint.remove();hint=null}},4500)}return true}catch(e){window.W3E=e;if(!prP)broken=true;else S[k]=null;if(window.__w3dbg)throw e;return false}},
 phase:function(k,d){if(!cur)return;if(k===null){ph.on=0;return}ph.on=1;ph.k=k;ph.t=performance.now();ph.d=d},
 at:function(sec,pv){if(!cur)return;pov=!!pv;povL();camS=null;var n=performance.now();for(var i=0;i<16;i++){last=n-60;t0=n-sec*1000;frame(n)}}, // 점검용
 look:function(o){setLook(o);if(still&&cur)frame(performance.now(),1)},
 // 영상 만들기: 켜면 매 장면을 cb(3D 화면, 덧그림)로 넘긴다. 끌 때는 film(null)
 film:function(cb,px){if(cb&&!FM.on){FM.st=still;still=false}else if(!cb&&FM.on)still=FM.st;FM.on=cb?1:0;FM.cb=cb||null;FM.w=cb?px||720:0},
 shot:function(el,k,sec,wi){FM.wi=wi||1.6;var ok=this.show(el,k,{role:'both'});if(ok){this.at(sec||0);povB.hidden=true;capE.hidden=true;if(hint){hint.remove();hint=null}}return ok},
 // 사진 한 장: 장면 k의 sec초를 w×h 그림으로
 snap:function(k,sec,w,h,wi){if(!this.ok()||!S[k])return null;var d=document.createElement('div'),o=null,q=[FM.on,FM.wi,FM.w,still,FM.cb,role];d.className='h3';d.style.cssText='position:fixed;left:0;top:0;z-index:-1;opacity:0;pointer-events:none;width:360px';document.body.appendChild(d);
  try{still=false;FM.on=1;FM.wi=wi||1.2;FM.w=w;FM.cb=null;if(this.show(d,k,{role:'both'})){view.style.height=(360*h/w)+'px';view.style.minHeight='0';size();this.at(sec);o=document.createElement('canvas');o.width=w;o.height=h;var x=o.getContext('2d');x.drawImage(cv3,0,0,w,h);x.drawImage(cv2,0,0,w,h)}}catch(e){o=null}
  FM.on=q[0];FM.wi=q[1];FM.w=q[2];still=q[3];FM.cb=q[4];role=q[5];if(view){view.style.height='';view.style.minHeight=''}cur=null;if(box3&&box3.parentNode===d)d.removeChild(box3);document.body.removeChild(d);return o},
 keys:function(){return Object.keys(S)},scenes:S
};
})();
