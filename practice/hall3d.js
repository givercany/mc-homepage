// 결혼식 연습실 3D 시범 그림. 인물 그리기 방식은 서원의 '이음' 움직이는 그림에서 가져왔어요.
window.H3=(function(){try{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const c3=document.createElement('canvas'),cv=document.createElement('canvas'),box3=document.createElement('div');
box3.className='h3in';box3.append(c3,cv);const g=cv.getContext('2d'),gl=c3.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
if(!gl)return null;
let EX={};
/* ═════ 2. 계산 도구 ═════ */
const {sin,cos,PI,abs,min,max,hypot,floor,sqrt,atan2}=Math,lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>min(b,max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const TR=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),SC=(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]);
const RX=a=>new Float32Array([1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1]),RY=a=>new Float32Array([cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1]),RZ=a=>new Float32Array([cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1]);
const about=(p,m)=>mul(mul(TR(...p),m),TR(-p[0],-p[1],-p[2])),at=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
const wrap=a=>atan2(sin(a),cos(a)),rnd=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)},hex=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2))};

/* ═════ 3. 인물 모양 ═════ 뼈: 0 골반 1 가슴 2 머리 3·4 손 5·6 발 7 눈 8 벌린 입 9 웃는 입 / 색: 0 살 1 옷 2 바지 3 머리 4 신발 5 흰자 6 눈 7 입 */
const HIP=.62,WAIST=.74,NECK=1.1,HC=[0,1.335,0],HR=.235;
const mesh=()=>({v:[],i:[]});
// 곡면 하나: f(u,v)→점. 법선은 이웃 점으로 구한다
function surf(M,nu,nv,f,bone,col){const b0=M.v.length/11,e=.004;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*PI*2,v=cl(j/nv,.002,.998),p=f(u,v),n=nor(cross(sub(f(u,v+e),f(u,v-e)),sub(f(u+e,v),f(u-e,v)))),b=typeof bone==='function'?bone(p):[bone,bone,0];M.v.push(...p,...n,...b,0,col)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b0+j*(nu+1)+i;M.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
const dir=(u,v)=>[sin(u)*sin(v*PI),cos(v*PI),cos(u)*sin(v*PI)];
const egg=(M,c,r,bone,col,nu=14,nv=10,R=null)=>surf(M,nu,nv,(u,v)=>{const d=dir(u,v),q=[d[0]*r[0],d[1]*r[1],d[2]*r[2]];return add(c,R?at(R,q):q)},bone,col);
const skull=(d,k=1)=>{const lo=max(0,-d[1]),w=1-.13*lo*lo;return [HC[0]+d[0]*HR*.98*w*k,HC[1]+d[1]*HR*1.02*k,HC[2]+d[2]*HR*.96*(1-.05*lo)*k]};
// 옆모습 곡선을 돌려 만든 몸통
const lathe=(M,pts,bone,col)=>surf(M,28,26,(u,v)=>{const s=v*(pts.length-1),i=min(pts.length-2,floor(s)),k=s-i,P=j=>pts[cl(j,0,pts.length-1)],h=q=>{const a=P(i-1)[q],b=P(i)[q],c=P(i+1)[q],d=P(i+2)[q];return .5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k)};return [sin(u)*max(.001,h(1)),h(0),cos(u)*max(.001,h(2))+(h(3)||0)]},bone,col);
// 팔다리: 위치는 그릴 때 세 점(어깨·팔꿈치·손목)으로 정한다
function limb(M,id,r0,r1,r2,col){const b0=M.v.length/11,nu=14,rows=[];for(let a=0;a<=4;a++){const q=a/4*PI/2;rows.push([0,r0*sin(q)+.0005,-cos(q),-r0*cos(q)])}for(let j=1;j<=18;j++){const t=j/18;rows.push([t,t<.5?lerp(r0,r1,t*2):lerp(r1,r2,t*2-1),.06,0])}for(let a=1;a<=4;a++){const q=a/4*PI/2;rows.push([1,r2*cos(q)+.0005,sin(q),r2*sin(q)])}
 rows.forEach(r=>{for(let i=0;i<=nu;i++){const u=i/nu*PI*2;M.v.push(r[0],cos(u),sin(u),r[1],r[2],r[3],id,0,0,1,col)}});for(let j=0;j<rows.length-1;j++)for(let i=0;i<nu;i++){const a=b0+j*(nu+1)+i;M.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
function body(){
 const M=mesh(),spine=p=>[0,1,sm(.64,.86,p[1])];
 // 옷: 아랫단이 살짝 둥글게 말린다
 lathe(M,[[1.125,.001,.001,0],[1.12,.05,.048,-.004],[1.095,.088,.074,-.004],[1.055,.145,.1,-.002],[.99,.176,.118,0],[.9,.172,.124,.004],[.8,.168,.126,.006],[.7,.178,.134,.006],[.625,.184,.14,.004],[.592,.176,.133,.003],[.6,.13,.1,0],[.62,.001,.001,0]],spine,1);
 surf(M,24,8,(u,v)=>{const a=v*PI*2,R=.07+.021*cos(a);return [sin(u)*R*1.04,1.117+.021*sin(a)+cos(u)*-.008,cos(u)*R]},1,1); // 목깃
 egg(M,[0,.6,0],[.152,.1,.118],0,2,20,12);
 egg(M,[0,1.13,0],[.056,.085,.056],1,0);
 surf(M,34,26,(u,v)=>skull(dir(u,v)),2,0);
 [-1,1].forEach(s=>{egg(M,[s*.229,1.315,-.012],[.026,.043,.03],2,0,12,8);
  const q=a=>skull(nor([sin(a[0])*cos(a[1]),sin(a[1]),cos(a[0])*cos(a[1])])),e=q([s*.36,-.03]);
  egg(M,add(e,[0,0,-.003]),[.021,.031,.013],7,6,12,10,RY(s*.36));egg(M,add(e,[-.006,.011,.0095]),[.0062,.0075,.004],7,5,8,6);
  egg(M,add(q([s*.37,.27]),[0,0,-.002]),[.034,.0068,.009],2,3,10,6,mul(RY(s*.37),RZ(-s*.05)));
  limb(M,s<0?0:1,.053,.045,.036,1);limb(M,s<0?2:3,.074,.062,.052,2);
  const h=s<0?3:4;egg(M,[0,.052,0],[.031,.054,.042],h,0,12,10);egg(M,[s*.004,.036,.036],[.015,.033,.016],h,0,8,8,RX(.55));surf(M,14,6,(u,v)=>{const a=v*PI*2,R=.034+.01*cos(a);return [sin(u)*R,.004+.012*sin(a),cos(u)*R]},h,1);
  const f=s<0?5:6;surf(M,18,12,(u,v)=>{const d=dir(u,v);return [d[0]*.058*(1+.12*d[2]),max(-.002,.04+d[1]*(.05-.012*d[2])),.036+d[2]*.108]},f,4);surf(M,18,6,(u,v)=>{const d=dir(u,v);return [d[0]*.063*(1+.12*d[2]),cl(.012+d[1]*.03,0,.02),.036+d[2]*.114]},f,5)});
 egg(M,add(skull(nor([0,-.12,1])),[0,0,.001]),[.018,.016,.017],2,0,10,8);
 const m=skull(nor([0,-.4,1]));egg(M,add(m,[0,0,-.004]),[.036,.027,.012],8,7,14,10,RX(.38));
 { // 웃는 입: 휘어진 가는 관
  surf(M,8,14,(u,v)=>{const a=(v-.5)*2,c=skull(nor([a*.25,-.42+.15*a*a,1])),r=.0078*sqrt(max(.02,1-a*a*a*a));return add(c,[sin(u)*r*.3,cos(u)*r,sin(u)*r])},9,7)}
 return M}
// 머리 모양 네 가지: 머리선(line)과 부피(bulk)만 다르다
const HAIRS=[
 {f:.44,s:.12,b:-.5,k:u=>.09+.03*cos(u-.6),w:u=>.07*sin(u*2+.6)},
 {f:.36,s:-.6,b:-.72,e:[1.12,1.5],k:(u,y)=>.075+.035*sm(1.1,1.7,abs(u))*sm(.5,-.3,y),w:u=>.05*sin(u*3+.4)},
 {f:.5,s:.1,b:-.42,k:()=>.075,w:u=>.09*sin(u+.4),x:M=>{egg(M,[0,1.49,-.215],[.052,.05,.05],2,3);surf(M,16,14,(u,v)=>{const d=dir(u,v),y=d[1];return [d[0]*.062*(1+.25*y),1.36+y*.17,-.285-.03*(1-y)+d[2]*.055]},2,3)}},
 {f:.42,s:.08,b:-.48,k:(u,y)=>.115+.016*sin(u*5)*sin(y*7),w:u=>.05*sin(u*7)}];
const hair=(H,seed)=>{const M=mesh();surf(M,64,40,(u,v)=>{const d=dir(u,v),a=abs(wrap(u)),w=wrap(u),s=sm(...(H.e||[.62,1.15]),a),b=sm(1.7,2.5,a),L=lerp(lerp(H.f+H.w(w)*(1-s),H.s,s),H.b,b),k=sm(L-.07,L+.1,d[1]),top=.02*max(0,d[1]);return skull(d,lerp(.88,1+H.k(w,d[1])+top,k))},2,3);H.x&&H.x(M);return M};

/* ═════ 4. 그리기 ═════ */
const VS=S=>`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 b;layout(location=3)in float c;
uniform mat4 B[10],VP,LP;uniform vec3 L[16];out vec3 vN,vW,vR,vS;flat out int vC;
void main(){vec3 w,m;if(b.w>.5){int i=int(b.x)*4;vec3 S=L[i],E=L[i+1],W=L[i+2],Q=L[i+3],a=mix(S,E,.55),d=mix(E,W,.45),T;float t=p.x;
 if(t<.3){T=E-S;w=mix(S,a,t/.3);}else if(t>.7){T=W-E;w=mix(d,W,(t-.7)/.3);}else{float k=(t-.3)/.4;w=mix(mix(a,E,k),mix(E,d,k),k);T=mix(E-a,d-E,k);}
 T=normalize(T);vec3 U=normalize(Q-T*dot(Q,T)),V=cross(T,U),r=U*p.y+V*p.z;w+=r*n.x+T*n.z;m=normalize(r*sqrt(max(0.,1.-n.y*n.y))+T*n.y);vR=vec3(0);}
 else{mat4 M=B[int(b.x)]*(1.-b.z)+B[int(b.y)]*b.z;w=(M*vec4(p,1)).xyz;m=normalize(mat3(M)*n);vR=p;}
 vN=m;vW=w;vC=int(c);vec4 s=LP*vec4(w+m*.012,1);vS=s.xyz*.5+.5;gl_Position=VP*vec4(w,1);}`;
const SH=`uniform highp sampler2DShadow D;float shade(vec3 s,float r){float a=0.;for(int i=0;i<12;i++){float q=float(i)*2.4,k=sqrt((float(i)+.5)/12.)*r;a+=texture(D,vec3(s.xy+vec2(cos(q),sin(q))*k,s.z-.0016));}return a/12.;}`;
const FS=`#version 300 es
precision highp float;in vec3 vN,vW,vR,vS;flat in int vC;uniform vec3 C[10],eye;out vec4 o;const vec3 K=normalize(vec3(-.5,.95,.7));${SH}
void main(){vec3 n=normalize(vN),v=normalize(eye-vW),b=C[vC];if(!gl_FrontFacing&&dot(n,v)<0.)n=n;
 if(vC==0&&vR.y>1.15){float a=length((vR-vec3(sign(vR.x)*.118,1.272,.185))*vec3(1.,1.25,1.));b=mix(b,vec3(.93,.33,.29),.42*exp(-a*a/.0016));}
 float d=dot(n,K),s=shade(vS,.0022),w=clamp((d+.28)/1.28,0.,1.),l=w*mix(.12,1.,s);
 vec3 amb=mix(vec3(.58,.49,.47),vec3(.80,.75,.73),n.y*.5+.5);float ao=smoothstep(-.1,.55,vW.y)*.25+.75;
 vec3 q=b*(amb*ao+vec3(1.02,.97,.9)*l*.72);if(vC==0)q+=b*vec3(.2,.05,.02)*(1.-abs(d))*.5;
 float f=pow(1.-max(dot(n,v),0.),3.);q+=f*vec3(.75,.62,.52)*.14;vec3 h=normalize(K+v);float sp=pow(max(dot(n,h),0.),vC==6?90.:vC==3?34.:22.);q+=sp*s*(vC==6?.7:vC==3?.06:vC==0?.045:.03);
 o=vec4(pow(q,vec3(.4545)),1);}`;
const GV=`#version 300 es
precision highp float;layout(location=0)in vec3 p;uniform mat4 VP,LP;out vec3 w,s;void main(){w=p;s=(LP*vec4(p,1)).xyz*.5+.5;gl_Position=VP*vec4(p,1);}`;
const GF=`#version 300 es
precision highp float;in vec3 w,s;uniform vec3 R[6],F[12];uniform float ra;out vec4 o;${SH}
void main(){vec3 c=vec3(.985,.945,.905);float m=0.,e=0.;for(int i=0;i<6;i++){if(R[i].z<=0.)continue;float d=length(w.xz-R[i].xy)-R[i].z,a=fwidth(d);m=max(m,1.-smoothstep(-a,a,d));e=max(e,1.-smoothstep(a*1.,a*3.,abs(d+.035)));}
 c=mix(c,mix(vec3(1.,.985,.965),vec3(.86,.55,.42),e),m*ra);float k=0.;for(int i=0;i<12;i++){vec2 d=w.xz-F[i].xy;k+=F[i].z*exp(-dot(d,d)/.028);}
 float h=all(lessThan(abs(s.xy-.5),vec2(.5)))?shade(s,.0045):1.;c*=mix(vec3(.87,.80,.755),vec3(1),h);c*=1.-.24*min(1.,k);o=vec4(c,1);}`;
let pr1,prS,prG,VA=[],shT,shF,gVA;
const prog=(v,f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([k,s])=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);const u={};return {p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}};
const upload=M=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M.v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(M.i),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24],[3,1,40]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o)});return {a,n:M.i.length}};
const SM=1536;
function setup(){
 pr1=prog(VS(),FS);prS=prog(VS(),`#version 300 es
precision mediump float;void main(){}`);prG=prog(GV,GF);
 VA=[body(),...HAIRS.map(hair)].map(upload);for(const k in PARTS)EX[k]=upload(PARTS[k]());gVA=gl.createVertexArray();gl.bindVertexArray(gVA);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());const G=40;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-G,0,-G,G,0,-G,-G,0,G,G,0,G]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));
 shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST)}
const look=(e,c)=>{const z=nor(sub(e,c)),x=nor(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const proj=(m,p)=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return [(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w]};

const SL=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function ik(S,Wt,a,b,pole){let d=sub(Wt,S),l=hypot(...d),m=(a+b)*.998;const u=nor(d);if(l>m){l=m;Wt=add(S,u,m)}l=max(l,.06);const q=(a*a-b*b+l*l)/(2*l),h=sqrt(max(0,a*a-q*q)),pp=nor(add(pole,u,-dot(pole,u)));return {E:add(add(S,u,q),pp,h),W:Wt,n:nor(cross(u,pp))}}

/* ── 결혼식 옷 · 소품 ── 색: 0 살 1 옷 2 바지 3 머리 4 신발 5 흰색 6 검정 7 입 8 포인트 9 금색·초록 */
const bx=(M,c,s,bone,col,R)=>{[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(n=>{const u=n[0]?[0,1,0]:[1,0,0],w=cross(n,u),b=M.v.length/11;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>{let v=[0,1,2].map(i=>(n[i]+u[i]*p+w[i]*q)*s[i]/2),m=n;if(R){v=at(R,v);m=at(R,n)}M.v.push(...add(c,v),...m,bone,bone,0,0,col)});M.i.push(b,b+1,b+2,b,b+2,b+3)})};
const tube=(M,f,r,col,nu=10,nv=40)=>surf(M,nu,nv,(u,v)=>{const c=f(v),d=nor(sub(f(min(1,v+.01)),f(max(0,v-.01)))),s=nor(cross(d,[0,0,1])),n=[0,0,1];return add(add(c,s,cos(u)*r),n,sin(u)*r)},0,col);
const flower=(M,c,r,bone,n=7,cs=[8,7.5,5])=>{for(let i=0;i<n;i++){const a=i*2.4,h=(i/n-.5)*1.3,q=sqrt(max(0,1-h*h));egg(M,add(c,[cos(a)*q*r,h*r,sin(a)*q*r]),[r*.62,r*.6,r*.62],bone,[8,5,8,9][i%4]===9?5:[8,5,8][i%3],8,6)}};
const skirt=(pts,col)=>()=>{const M=mesh();lathe(M,pts,0,col);return M};
const GOWN=[[.87,.001,.001,0],[.865,.12,.08,0],[.82,.181,.136,.005],[.72,.196,.152,.004],[.52,.27,.235,-.01],[.27,.36,.34,-.04],[.03,.43,.45,-.09],[.015,.41,.43,-.09],[.03,.001,.001,-.05]];
const HAN=[[.97,.001,.001,0],[.965,.13,.09,0],[.93,.183,.136,.003],[.8,.225,.185,0],[.5,.31,.28,0],[.2,.34,.32,0],[.03,.33,.31,0],[.02,.3,.3,0],[.03,.001,.001,0]];
const PARTS={
 gown:skirt(GOWN,1),hanbok:skirt(HAN,8),
 suit(){const M=mesh();egg(M,[0,1.025,.086],[.05,.098,.034],1,5,14,10);[-1,1].forEach(s=>egg(M,[s*.024,1.088,.092],[.025,.017,.012],1,8,10,6));egg(M,[0,1.088,.097],[.009,.011,.01],1,8,8,6);[.86,.79].forEach(y=>egg(M,[0,y,.13],[.009,.009,.006],1,6,8,6));return M},
 pin(){const M=mesh();flower(M,[.092,1.01,.112],.016,1,5);return M},
 pin2(){const M=mesh();[[0,0],[.02,.012],[-.016,.014],[.004,-.02]].forEach(q=>egg(M,[.092+q[0],1.0+q[1],.113],[.015,.015,.012],1,9,8,6));return M},
 veil(){const M=mesh();surf(M,30,16,(u,v)=>{const a=PI+1.25*sin(u),r=lerp(.243,.3,v)+.004*cos(u)+.012*sin(a*9)*v,y=lerp(1.5,.72,v),k=v<.12?sqrt(max(.02,v/.12)):1;return [sin(a)*r*k,y+(1-k)*.05,cos(a)*r*k-.02-.06*v]},2,5);flower(M,[0,1.535,-.12],.03,2,6);return M},
 bqR(){const M=mesh();flower(M,[0,.075,.05],.075,4,14);egg(M,[0,-.02,.03],[.018,.07,.018],4,9,8,6);return M},
 bqL(){const M=mesh();flower(M,[0,.075,.05],.075,3,14);egg(M,[0,-.02,.03],[.018,.07,.018],3,9,8,6);return M},
 mic(){const M=mesh();egg(M,[0,.08,.02],[.014,.085,.014],4,6,8,8);egg(M,[0,.17,.02],[.03,.034,.03],4,6,12,8);return M},
 paper(){const M=mesh();const R=RX(-.95);bx(M,[0,.985,.315],[.23,.006,.165],1,5,RX(.62));for(let i=0;i<4;i++)bx(M,add([0,.99,.318],[0,(1.5-i)*.018,(i-1.5)*.03-.004]),[i===3?.09:.16,.004,.007],1,8,RX(.62));return M},
 hank(){const M=mesh();egg(M,[0,.09,.02],[.045,.045,.012],3,5,10,8);return M},
 ring(){const M=mesh();surf(M,14,6,(u,v)=>{const a=v*PI*2,R=.02+.006*cos(a);return [sin(u)*R,.1+.006*sin(a),cos(u)*R]},3,9);return M},
 glass(){const M=mesh();egg(M,[0,1.3,.2],[.03,.03,.03],2,5);return M},
 hall(){const M=mesh();bx(M,[0,.07,-2.4],[3.7,.14,2.1],0,1);bx(M,[0,.035,-1.27],[3.2,.07,.2],0,1);bx(M,[0,.006,2.65],[1.02,.012,8.1],0,5);
  const arch=(z,R,h,y0)=>v=>{const L=h*2+PI*R,s=v*L;if(s<h)return[-R,y0+s,z];if(s>L-h)return[R,y0+(L-s),z];const a=(s-h)/R;return[-cos(a)*R,y0+h+sin(a)*R,z]};
  const A=arch(-3.2,1.0,1.15,.14),D=arch(6.7,.75,1.2,0);tube(M,A,.045,9);tube(M,D,.05,2);
  for(let i=0;i<30;i++){const p=A(.12+.76*i/29);egg(M,add(p,[(rnd(i)-.5)*.12,(rnd(i+40)-.5)*.12,.03+(rnd(i+80)-.5)*.1]),[.085,.08,.085].map(v=>v*(.75+rnd(i+9)*.5)),0,[8,5,3,8,5][i%5],8,6)}
  [-1,1].forEach(s=>{tube(M,v=>[s*1.35,.14+v*.75,-2.75],.02,9,8,3);egg(M,[s*1.35,.97,-2.75],[.035,.1,.035],0,5,10,8);egg(M,[s*1.35,1.12,-2.75],[.018,.045,.018],0,9,8,6);
  });return M},
 seats(){const M=mesh();[-1,1].forEach(s=>{
   [.15,2.0,3.85,5.7].forEach(z=>{tube(M,v=>[s*.68,v*.55,z],.016,4,8,3);flower(M,[s*.68,.62,z],.095,0,9)});
   [[-.55,2],[.85,2],[2.7,2],[4.55,2]].forEach(([z,n])=>{for(let k=0;k<n;k++){const x=s*(1.22+k*.58);bx(M,[x,.36,z+.02],[.4,.05,.38],0,2);bx(M,[x,.62,z+.21],[.4,.5,.045],0,2);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>bx(M,[x+a*.17,.17,z+.02+b*.16],[.03,.34,.03],0,9))}})});return M},
 cake(){const M=mesh();const cy=(y,h,r,c)=>lathe(M,[[y,.001,.001,0],[y,r*.99,r*.99,0],[y+.01,r,r,0],[y+h-.01,r,r,0],[y+h,r*.98,r*.98,0],[y+h,.001,.001,0]],0,c);cy(.14,.62,.3,1);cy(.76,.17,.24,5);cy(.93,.15,.17,5);cy(1.08,.13,.1,5);flower(M,[0,1.25,0],.045,0,7);const m2=M;for(let i=0;i<m2.v.length;i+=11){m2.v[i+2]-=1.55}return M},
 screen(){const M=mesh();bx(M,[0,1.75,-3.05],[2.3,1.35,.06],0,6);bx(M,[0,1.75,-3.01],[2.16,1.21,.02],0,5);const h=(x,y,s)=>{egg(M,[x,y,-2.99],[.12*s,.14*s,.02],0,7);egg(M,[x,y-.3*s,-2.99],[.2*s,.17*s,.02],0,8)};h(-.42,1.95,1);h(.42,1.95,1);h(0,1.75,.8);return M},
 table(){const M=mesh();lathe(M,[[.02,.001,.001,0],[.02,.5,.5,0],[.7,.55,.55,0],[.74,.55,.55,0],[.745,.001,.001,0]],0,5);flower(M,[0,.84,0],.07,0,9);[0,1,2,3].forEach(i=>{const a=i*PI/2+.6;lathe(M,[[0,.001,.001,0],[0,.1,.1,0],[.012,.11,.11,0],[.013,.001,.001,0]],0,1);const n=M.v.length,k=29*27*11;for(let j=n-k;j<n;j+=11){M.v[j]+=sin(a)*.36;M.v[j+1]+=.75;M.v[j+2]+=cos(a)*.36}});return M}
};
const PAL=a=>new Float32Array(a.flatMap(hex)),HPAL=PAL(['#ffffff','#e3b196','#f3dfd0','#f8d3c6','#8fa67f','#fffdf9','#3a2b24','#e9a48f','#ee9f8b','#d9a441']);
const BQP=PAL(['#ffdcc2','#fffaf6','#ffdcc2','#5b3a28','#ffffff','#fffdfb','#1d1a20','#c0504a','#f09a88','#8fa67f']);
const DEF={
 g:{h:1,ex:['suit','pin'],c:['#ffd2b0','#34303a','#34303a','#2b2320','#1f1c22','#ffffff','#1d1a20','#a8433f','#1f1c22','#8fa67f']},
 b:{h:3,ex:['gown','veil'],c:['#ffdcc2','#fffaf6','#ffdcc2','#5b3a28','#ffffff','#fffdfb','#1d1a20','#c0504a','#f09a88','#8fa67f'],s:.955},
 mc:{h:1,ex:['suit','pin2','mic'],c:['#f7c9a4','#565b63','#565b63','#2b2320','#2a2024','#ffffff','#1d1a20','#a8433f','#1d1a20','#f0c94a']},
 fb:{h:4,ex:['suit'],c:['#f0bd93','#5d6473','#5d6473','#5a5552','#2b2a30','#ffffff','#1d1a20','#a8433f','#c98a5a','#d9a441']},
 mb:{h:3,ex:['hanbok'],c:['#ffd6b8','#fbe9ec','#fff','#3a2b26','#fff','#ffffff','#1d1a20','#b8504a','#f0a3b0','#d9a441'].map(x=>x==='#fff'?'#ffffff':x),s:.93},
 fg:{h:1,ex:['suit'],c:['#eeb990','#474c5a','#474c5a','#6a6360','#2b2a30','#ffffff','#1d1a20','#a8433f','#5f7fae','#d9a441']},
 mg:{h:3,ex:['hanbok'],c:['#ffd2b2','#eaf2fa','#ffffff','#2f2622','#ffffff','#ffffff','#1d1a20','#b8504a','#8fb4dc','#d9a441'],s:.93},
 s1:{h:2,ex:['mic'],c:['#ffd2b0','#7f9f8a','#3b4a63','#33251f','#f2f4f7','#ffffff','#1d1a20','#a8433f','#d9a441','#d9a441']},
 kid:{h:3,ex:['gown'],c:['#ffdcc2','#ffe3dc','#ffdcc2','#6a452d','#ffffff','#ffffff','#1d1a20','#c0504a','#f09a88','#d9a441'],s:.62}};
const GC=['#d99a7c','#7f9f8a','#c9b27a','#8aa0c0','#b58aa8','#e0ae8f','#6f8f9f','#c57f6a'];
for(let i=0;i<8;i++)DEF['u'+i]={h:1+i%4,ex:[],c:[SKN(i),GC[i],['#3b4a63','#5b6475','#6a5a50'][i%3],['#33251f','#2a2529','#6a452d','#463229'][(i*3)%4],'#f2f4f7','#ffffff','#1d1a20','#a8433f','#d9a441','#d9a441'],s:.95+.04*(i%2)};
function SKN(i){return ['#ffd2b0','#f7c39c','#ffdabd','#eeb48c'][i%4]}

/* ── 손 자리(가슴 기준) ── thigh 는 골반 기준 */
const HAND={side:[.235,.63,.03],clasp:[.035,.78,.2],thigh:[.12,.55,.13,1],belly:[.04,.84,.18],arm:[.17,.88,.2],bq:[.05,.86,.22],heart:[.02,1.0,.145],open:[.27,.92,.27],mid:[.13,.9,.27],paper:[.105,.955,.27],mic:[.05,1.1,.21],up:[.24,1.08,.24],give:[.12,.95,.36],hug:[.17,1.03,.38],wave:[.36,1.25,.2],low:[.2,.74,.2],dress:[.2,.66,.2],clap:[.045,.97,.25],face:[.05,1.2,.42],point:[.02,1.0,.27]};
const CYC=.66,PO=-1.34,yAt=z=>z<PO-.14?.14:z<PO+.1?.07:0,yS=z=>.14*sm(PO+.14,PO-.24,z);
let A=[],SCN=null,T0=0,LAST=0,W=0,H=0,raf=0,host=null,seen=true,name='',cam=null;
function pose(p,o,t,dt){
 const s=p.s,K=r=>s.on?1-Math.exp(-dt*r):1,f=(n,v,r)=>s[n]=s[n]===undefined?v:s[n]+(v-s[n])*K(r),y0=o.y===undefined?yS(o.z):o.y;
 const eye=[o.x,y0+1.3*p.sc,o.z];let hy=o.hy||0,hp=o.hp===undefined?.02+.02*sin(t*.9+p.ph):o.hp;
 if(o.gz){const d=sub(o.gz,eye);hy=cl(wrap(atan2(d[0],d[2])-o.yaw),-1.15,1.15);hp=cl(-atan2(d[1],hypot(d[0],d[2])),-.42,.75)-(o.bend||0)*.2}
 f('yaw0',0,1);s.yaw=s.yaw===undefined?o.yaw:s.yaw+wrap(o.yaw-s.yaw)*K(6);f('bend',o.bend||.015,9);f('hp',hp,7);f('hy',hy,6);f('hz',o.hz||0,5);f('talk',o.talk?abs(sin(t*8.3+p.ph))*(.45+.55*abs(sin(t*3.1))):0,24);f('ft',o.ft||0,7);f('shr',o.shr||0,o.shr?7:13);f('eye',o.eye===undefined?1:o.eye,14);f('sit',o.sit||0,20);
 const L=(n,k)=>{const h=HAND[k||'side'];s[n]=s[n]?SL(s[n],h.slice(0,3),K(7)):h.slice(0,3);f(n+'p',h[3]||0,7)};L('hl',o.hl);L('hr',o.hr);['wl','wr'].forEach(n=>{f(n+'k',o[n]?1:0,7);if(o[n])s[n]=o[n]});
 const v=o.v||0,bl=(t*.27+p.ph)%1,blink=bl>.965?abs(bl-.9825)/.0175:1,q0=p.sc;s.on=1;
 const sway=(1-v)*(1-s.ft)*sin(t*.62+p.ph)*.6,ph=(o.gone||0)/CYC*2*PI,br=sin(t*1.7+p.ph)+(o.br||0)*3,AM=(1-Math.pow(1-v,2)),root=mul(TR(o.x,y0,o.z),mul(RY(s.yaw),SC(q0,q0,q0)));
 const pb=s.bend*.38,cb=s.bend*.62;
 const pel=mul(root,mul(TR(sway*.018,-.004-AM*.02+AM*.016*cos(2*ph)-s.bend*.012-s.sit*.215,-s.bend*.1),about([0,HIP,0],mul(mul(RY(AM*.1*sin(ph)),RX(pb)),RZ(-sway*.03+AM*.03*sin(ph)))))),
  che=mul(pel,about([0,WAIST,0],mul(mul(RY((o.tw||0)-AM*.16*sin(ph)),RX(cb+br*.008)),RZ(sway*.035)))),
  hea=mul(che,mul(TR(0,-s.shr*.012,0),about([0,NECK,0],mul(mul(RY(s.hy+AM*.06*sin(ph)),RX(s.hp-s.bend*.1)),RZ(s.hz)))));
 const B=[pel,che,hea],Lm=[],hands=[],feet=[];
 [-1,1].forEach((sd,k)=>{const n=k?'hr':'hl',wn=k?'wr':'wl',h=s[n].slice();let q=[h[0]*sd,h[1]+br*.004+s.shr*.05,h[2]];const nm=k?o.hr:o.hl,free=!nm||nm==='side';if(v>0&&free)q=add(q,[-sd*.02*AM,.03*AM*abs(sin(ph)),sin(ph)*AM*sd*.17]);if(nm==='wave')q[0]+=.06*sin(t*9.5);if(nm==='clap')q[0]+=sd*.055*abs(sin(t*9+p.ph));if(nm==='point')q[0]+=.07*sin(t*1.6);
  let w=at(che,q);if(s[n+'p']>.01)w=SL(w,at(pel,q),s[n+'p']);if(s[wn+'k']>.01&&s[wn])w=SL(w,s[wn],s[wn+'k']);
  const S=at(che,[sd*.158,1.02+br*.005+s.shr*.075,0]),up=h[1]>1.15,I=ik(S,w,.235*q0,.215*q0,sub(at(root,up?[sd*.8,-.7,.1]:[sd*.6,-.45,-.7]),at(root,[0,0,0])));Lm.push(S,I.E,I.W,I.n);
  const y=nor(sub(I.W,I.E)),x=I.n,z=cross(x,y),c=q0*1.12;hands.push(new Float32Array([x[0]*c,x[1]*c,x[2]*c,0,y[0]*c,y[1]*c,y[2]*c,0,z[0]*c,z[1]*c,z[2]*c,0,...I.W,1]))});
 [-1,1].forEach((sd,k)=>{let fz=0,ly=0,tilt=0;if(v>0){const u=((ph/(2*PI)+(k?.5:0))%1+1)%1,a=CYC/4;if(u<.5){fz=lerp(a,-a,u*2);tilt=u>.38?(u-.38)*3:u<.08?-(.08-u)*4:0}else{const w=u*2-1;fz=lerp(-a,a,w*w*(3-2*w));ly=sin(w*PI)*.085;tilt=lerp(.42,-.32,w)}fz*=AM;tilt*=AM;ly*=AM}
  if(o.toe)tilt+=.0;fz+=s.sit*.3;const F=mul(root,mul(TR(sd*lerp(.088,.062,s.ft),ly,fz-.02),mul(RY(sd*.2*(1-AM*.7)*(1-s.ft)),about([0,0,tilt>0?.12:-.05],RX(tilt))))),An=at(F,[0,.075,-.012]),S=at(pel,[sd*.078,.585,0]),kn=sub(at(root,[sd*.1,s.sit,1]),at(root,[0,0,0])),I=ik(S,An,.26*q0,.254*q0,kn);Lm.push(S,I.E,I.W,I.n);feet.push(F)});
 const eY=HC[1]-.007,mo=[0,HC[1]-.087,.2],tk=s.talk;
 B.push(...hands,...feet,mul(hea,about([0,eY,0],SC(1,max(.1,min(s.eye,blink)),1))),mul(hea,about(mo,tk>.12?SC(.75+.25*tk,.25+.75*tk,1):SC(.01,.01,.01))),mul(hea,about(mo,tk>.12?SC(.01,.01,.01):o.sm===0?SC(.55,.5,1):SC(1,1,1))));
 B.forEach((m,i)=>p.B.set(m,i*16));p.L.set(Lm.flat());p.top=at(hea,[0,1.62,0]);p.eyeW=at(hea,[0,1.33,.22]);p.mo=at(hea,[0,1.24,.24]);p.ck=[at(hea,[-.085,1.28,.215]),at(hea,[.085,1.28,.215])];p.fx=o.x;p.fz=o.z;p.fy=y0;p.o=o}

/* ── 장면 도구 ── */
const N0=PI,pl=(t,a,u=1.2,h=.5,d=1.2)=>sm(a,a+u,t)*(1-sm(a+u+h,a+u+h+d,t)),on=(t,a,b)=>t>=a&&t<b;
// 길 따라 걷기: pts=[[x,z,멈춰 있는 시간],...]
function route(t,p,pts,v=.8){let a=[p[0],p[1]],gone=0,yaw=null,i=0;let tt=t-(p[2]||0);const d0=[pts[0][0]-a[0],pts[0][1]-a[1]];yaw=atan2(d0[0],d0[1]);if(tt<0)return{x:a[0],z:a[1],yaw,v:0,gone:0,i:0,w:-1};
 for(;i<pts.length;i++){const q=pts[i],L=hypot(q[0]-a[0],q[1]-a[1]),D=L/v+.45;if(L>.01)yaw=atan2(q[0]-a[0],q[1]-a[1]);if(tt<D){const k=tt/D,e=.45/D,s=k<e?k*k/(2*e*(1-e)):k>1-e?1-(1-k)*(1-k)/(2*e*(1-e)):(k-e/2)/(1-e);return{x:lerp(a[0],q[0],s),z:lerp(a[1],q[1],s),yaw,v:k<e?k/e:k>1-e?(1-k)/e:1,gone:gone+s*L,i,w:-1}}tt-=D;gone+=L;a=q;if(tt<(q[2]||0)||i===pts.length-1)return{x:a[0],z:a[1],yaw,v:0,gone,i:i+1,w:tt};tt-=q[2]||0}}
const bowG=(t,a,k=1)=>{const b=pl(t,a+.5);return{bend:b*1.02*k,ft:on(t,a,a+3.9)?1:0,hl:'thigh',hr:'thigh',gz:b>.25?null:undefined}},bowB=(t,a,bq='bq')=>{const b=pl(t,a+.5);return{bend:b*.74,ft:on(t,a,a+3.9)?1:0,hl:'heart',hr:bq}};
const X=.29,CZ=-2.05; // 단상에 선 신랑(왼쪽)·신부(오른쪽)
// 팔짱: 신랑 팔을 굽히고 신부 손을 얹는다
const linkArm=(o,b)=>{const f=cos(o.yaw)>0;const h=f?'hr':'hl';o[h]='arm';const c=cos(o.yaw),y=yS(o.z);b[f?'wl':'wr']=[o.x+.2,y+.94,o.z+c*.15];b[f?'hr':'hl']='bq';b.bq=f?'R':'L';return[o,b]};
const pair=(st,x=X)=>{const a={...st,x:st.x-x},b={...st,x:st.x+x,gone:(st.gone||0)};return linkArm(a,b)};
const G=(xs=8)=>[[-1.22,.85],[1.22,.85],[-1.8,.85],[1.8,.85],[-1.22,2.7],[1.22,2.7],[-1.8,2.7],[1.8,2.7]].slice(0,xs).map((p,i)=>['u'+i,(t,X)=>({x:p[0],z:p[1],yaw:N0,sit:1,y:0,hl:X.clap?'clap':'low',hr:X.clap?'clap':'low',gz:X.look||[0,1.4,CZ],talk:0})]);
const PR=(gzf)=>[['fg',-1.8],['mg',-1.22],['mb',1.22],['fb',1.8]].map(([k,x])=>[k,(t,Q)=>({x,z:-.55,yaw:N0,sit:1,y:0,hl:'clasp',hr:'clasp',gz:Q.look||[0,1.4,CZ]})]);
const MC=(say,from=.3,to=2.4,gz)=>['mc',t=>({x:-1.5,z:-1.75,yaw:.75,hr:'mic',hl:'side',gz:gz||[0,1.2,CZ+1],talk:on(t,from,to)?1:0,b:on(t,from,to+.7)&&say?['say',say]:null})];
const cAt=(c,d,y,p)=>()=>({c,d,y,p});
const face=(x,z,yaw=0,o={})=>({x,z,yaw,...o});
const gb=(t,g2={},b2={})=>[{...face(-X,CZ),hr:'side',...g2},{...face(X,CZ),hr:'bq',hl:'side',bq:'R',...b2}];
const st2=(fg,fb)=>[['g',fg],['b',fb]];
const lk=(z,o={})=>({c:[0,.85,z],d:3.7,y:N0-.55,p:.16,...o});
const Z=(a,b,k)=>({c:SL(a.c,b.c,k),d:lerp(a.d,b.d,k),y:lerp(a.y,b.y,k),p:lerp(a.p,b.p,k)});
const OVER={c:[0,.3,1.6],d:14.5,y:.55,p:.62};
const wide=(sc,z=2.2)=>({...sc,T:sc.T+z,cam:t=>Z(OVER,sc.cam(max(0,t-z)),sm(z-.9,z+.5,t)),cast:sc.cast.map(([k,f])=>[k,(t,q)=>f(max(0,t-z),q)]),ring:t=>t<z?1:0,q:sc.q&&(t=>sc.q(max(0,t-z))),seats:sc.cast.some(c=>c[0]==='u0')});
const armB=(t)=>1;
const S={};
/* 걷기 */
const gR=t=>route(t,[0,6.1,.5],[[0,4.7,4.2],[0,.6,4.2],[0,CZ,9]],1.05),bR=t=>route(t,[0,6.1,.4],[[0,3.9,4.4],[0,-.5,9]],.62);
S.gEye={T:7,cam:t=>lk(route(t,[0,5.6,1.2],[[0,1.2,0]],.62).z),cast:[['g',t=>({...route(t,[0,5.6,1.2],[[0,1.2,0]],.62),gz:[0,2.1,-3.2],gv:1})]]};
S.gWalk={T:9,cam:t=>lk(route(t,[0,5.8,.3],[[0,.2,0]],.62).z,{y:N0-1.05,d:4}),cast:[['g',t=>({...route(t,[0,5.8,.3],[[0,.2,0]],.62),gz:[0,2.0,-3.2],b:['cnt',floor(t/.55)%2?'둘':'하나']})]]};
S.gIn={T:22.5,cam:t=>{const r=gR(t);return Z(lk(r.z,{d:4,y:N0-.12}),{c:[0,.95,CZ],d:4,y:.12,p:.17},sm(15,16.8,t))},cast:[['g',t=>{const r=gR(t),o={...r,gz:[0,1.9,-3.2]};if(r.w>=0){if(r.i<3)Object.assign(o,bowG(r.w,.1),{b:on(r.w,.1,3.6)?['say',r.i===1?'인사 1':'인사 2']:null});else{o.yaw=0;Object.assign(o,bowG(r.w,1.1),{b:on(r.w,1.1,4.6)?['say','인사 3']:null})}if(o.bend>.1)o.gz=null;else if(r.i===3)o.gz=[0,1,3]}return o}],MC('신랑 입장!',0,1),...G(6)],q:t=>({clap:1})};
S.bEye={T:8,cam:t=>({c:[0,.95,route(t,[0,4.6,1.2],[[0,.6,0]],.5).z-1],d:4.6,y:.62,p:.2}),cast:[['g',t=>face(0,CZ,0,{hl:'side',gz:[0,1.3,3]})],['b',t=>({...route(t,[0,4.6,1.2],[[0,.6,0]],.5),hl:'bq',hr:'bq',bq:'R',gz:[0,1.45,CZ],gv:1})]]};
S.bWalk={T:10,cam:t=>lk(route(t,[0,5.6,.3],[[0,1.2,0]],.45).z,{y:N0-.75,d:4}),cast:[['b',t=>({...route(t,[0,5.6,.3],[[0,1.2,0]],.45),hl:'bq',hr:'bq',bq:'R',gz:[0,1.45,CZ],b:['cnt',floor(t/.73)%2?'둘':'하나']})]]};
S.bBow={T:12.5,cam:t=>lk(bR(t).z,{d:3.7,y:N0-.12}),cast:[['b',t=>{const r=bR(t),o={...r,hl:'bq',hr:'bq',bq:'R',gz:[0,1.45,CZ]};if(r.i===1&&r.w>=0){Object.assign(o,bowB(r.w,.2));o.b=on(r.w,0,.7)?['say','멈추고']:on(r.w,.7,3.6)?['say','목례']:null;if(o.bend>.08)o.gz=null}return o}],...G(4)],q:()=>({clap:1})};
const mz=(t,v=.7)=>route(t,[0,CZ+.75,.6],[[0,4.6,0]],v);
S.mArm={T:6,cam:cAt([0,.95,CZ],2.9,.35,.13),cast:st2(t=>{const o=gb(t)[0];if(t>1)o.hr='arm';o.gz=[X,1.3,CZ];return o},t=>{const o=gb(t)[1];if(t>1.7)o.wl=[-X+.2,.14+.94,CZ+.15];o.gz=[-X,1.35,CZ];return o})};
const mar=(o={})=>[['g',t=>{const p=pair(mz(t,o.v))[0],k=sin(t*1.15);p.gz=[k>0?-1.5:1.5,1,p.z+1.6];p.gv=o.gv;return p}],['b',t=>{const p=pair(mz(t,o.v))[1],k=sin(t*1.15);p.gz=[k>0?1.5:-1.5,1,p.z+1.6];return p}]];
S.mSmile={T:9,cam:t=>({c:[0,1,mz(t,.6).z],d:3.5,y:.1,p:.13}),cast:[...mar({v:.6}),...G(8)],q:()=>({clap:1})};
S.mWalk={T:9.5,cam:t=>({c:[0,.85,mz(t,.6).z],d:3.9,y:.8,p:.16}),cast:mar({v:.6})};
S.march={T:9.5,cam:t=>({c:[0,.95,mz(t,.75).z],d:4,y:.1,p:.17}),cast:[...mar({v:.75}),MC('신랑, 신부 행진!',0,1),...G(8)],q:()=>({clap:1})};
/* 인사 */
const near=(d,y,p,h=.8,x=0)=>cAt([x,h,2.6],d,y,p),bw=(f)=>[['g',f]];
S.gFeet={T:4,cam:near(1.25,.45,.42,.12),cast:bw(t=>face(0,2.6,0,{ft:t>1.1?1:0,hl:'thigh',hr:'thigh'}))};
S.gHands={T:4,cam:near(1.9,.5,.12,.72),cast:bw(t=>face(0,2.6,0,{ft:1,hl:t>1?'thigh':'side',hr:t>1?'thigh':'side'}))};
S.gBow={T:5,cam:near(3.3,.95,.1),cast:bw(t=>face(0,2.6,0,{...bowG(t,.2),b:on(t,.7,1.9)||on(t,2.4,3.6)?['cnt',(t<2.4?t-.7:t-2.4)<.6?'하나':'둘']:null}))};
S.bFeet={T:4,cam:near(3,.45,.12,.75),cast:[['b',t=>face(0,2.6,0,{ft:1,hl:'bq',hr:'bq',bq:'R',gz:[0,1.3,6]})]]};
S.bHeart={T:4,cam:near(1.9,.4,.1,1.02),cast:[['b',t=>face(0,2.6,0,{ft:1,hl:t>1?'heart':'bq',hr:'bq',bq:'R'})]]};
S.bBow1={T:5,cam:near(3.2,.9,.1),cast:[['b',t=>face(0,2.6,0,{...bowB(t,.2),bq:'R'})]]};
const FX=.5,fc=(t,g2={},b2={})=>[['g',t=>({...face(-FX,CZ,PI/2),hl:'side',gz:[FX,1.35,CZ],...(typeof g2==='function'?g2(t):g2)})],['b',t=>({...face(FX,CZ,-PI/2),hl:'bq',hr:'bq',bq:'R',gz:[-FX,1.4,CZ],...(typeof b2==='function'?b2(t):b2)})]],CP=(d=3.1,y=0,h=.95,p=.12)=>cAt([0,h,CZ],d,y,p);
S.face={T:5,cam:CP(3),cast:fc(0,{gv:1},{})};
S.bowB2={T:6,cam:CP(3.3),cast:fc(0,{},t=>({...bowB(t,.4),gz:t>.8&&t<3.9?null:[-FX,1.4,CZ]}))};
S.bow2={T:6,cam:CP(3.4),cast:fc(0,t=>({...bowG(t,.5,.85),gz:t>.9&&t<4?null:[FX,1.35,CZ]}),t=>({...bowB(t,.4),gz:t>.8&&t<3.9?null:[-FX,1.4,CZ]}))};
/* 부모님 앞: 신부 측(오른쪽) */
const PZ=.1,pa=(k,x,f)=>[k,t=>({x,z:-.55+.0,yaw:N0,y:0,hl:'clasp',hr:'clasp',...f(t)})],pcam=(d=4.3,y=1.32)=>cAt([1.5,.72,-.95],d,y,.52);
const pg=(f)=>[['g',t=>({x:2.05,z:-1.32,yaw:0,y:0,...f(t,0)})],['b',t=>({x:1.1,z:-1.32,yaw:0,y:0,hr:'bq',bq:'R',...f(t,1)})]];
S.pStand={T:5,cam:pcam(),cast:[...pg((t,b)=>({ft:1,hl:b?'bq':'side',gz:[b?1.1:2.05,1.3,-.55]})),pa('mb',1.1,()=>({gz:[1.1,1.3,-1.3]})),pa('fb',2.05,()=>({gz:[2.05,1.4,-1.3]}))]};
S.pBow={T:5.5,cam:pcam(),cast:[...pg((t,b)=>({...(b?bowB(t,.3):bowG(t,.3))})),pa('mb',1.1,()=>({gz:[1.1,1.1,-1.3]})),pa('fb',2.05,()=>({gz:[2.05,1.1,-1.3]}))]};
const hug=(a)=>t=>{const k=sm(a,a+1.2,t)*.2;return k};
S.pHug={T:6.5,cam:pcam(4,1.32),cast:[...pg((t,b)=>{const k=sm(.8,2,t);return{z:-1.32+k*.36,v:0,hl:t>.8?'hug':'side',hr:t>.8?'hug':'side',bq:t>.8?'':'R',hz:t>1.6?.16:0,eye:t>2.2?.12:1,bend:k*.12}}),...[['mb',1.1],['fb',2.05]].map(([k,x])=>pa(k,x,t=>({z:-.55,hl:t>1.1?'hug':'clasp',hr:t>1.1?'hug':'clasp',hz:t>1.6?.16:0,eye:t>2.2?.12:1,bend:sm(.8,2,t)*.12})))]};
S.cry={T:6,cam:CP(2.1,.15,1.18,.06),cast:st2(t=>gb(t,{gz:[X,1.3,CZ],hz:.05})[0],t=>gb(t,{},{hl:'low',hp:.12,tear:1,eye:.55,sm:0})[1])};
S.hank={T:6,cam:CP(2.3,.1,1.12,.08),cast:[['g',t=>({...face(-X-.02,CZ,.95),hr:'side',wl:t>.9?[X-.09+.02*sin(t*4),.14+1.2,CZ+.27]:null,gz:[X,1.3,CZ],hank:1})],['b',t=>({...face(X,CZ,-.75),hl:'low',hr:'bq',bq:'R',tear:t<3.2?1:0,eye:t<3?.5:1,gz:t>3?[-X,1.4,CZ]:null,hp:.05})]]};
const brt=(o,t)=>({...o,br:sin(t*1.1),puff:sin(t*1.1)<-.1?1:0});
S.puff={T:5.8,cam:CP(2,.55,1.14,.06),cast:[['b',t=>brt({...face(0,CZ,.0),hl:'low',hr:'bq',bq:'R',eye:.6,sm:0},t)]]};
S.toP={T:7,cam:cAt([0,.75,-.8],5,.2,.6),cast:[['g',t=>({...route(t,[.95,-1.05,.7],[[-1.2,-1.05,0]],.62),y:0})],['b',t=>({...route(t,[1.5,-1.05,.7],[[-.62,-1.05,0]],.62),y:0,hl:'bq',hr:'bq',bq:'R'})],...['fg','mg','mb','fb'].map((k,i)=>pa(k,[-1.8,-1.22,1.22,1.8][i],()=>({z:-.45,sit:0})))]};
/* 하객 인사 */
S.look3={T:7,cam:cAt([0,.95,CZ],4,.12,.14),cast:st2(t=>{const x=[-3,0,3][min(2,floor(t/2.2))];return gb(t,{gz:[x,1,2],gv:x?1:0})[0]},t=>{const x=[-3,0,3][min(2,floor(t/2.2))];return gb(t,{},{gz:[x,1,2],gv:x?1:0})[1]})};
S.gAll={T:7,cam:cAt([0,.85,CZ],5.4,.1,.17),cast:[...st2(t=>({...gb(t)[0],...bowG(t,.8,.9)}),t=>({...gb(t)[1],...bowB(t,.8)})),...[['fg',-1.45],['mg',-.88],['mb',.88],['fb',1.45]].map(([k,x])=>[k,t=>({...face(x,CZ,0),hl:'clasp',hr:'clasp',ft:1,bend:pl(t,1.3)*.75})])],q:()=>({clap:1})};
S.two={T:6.5,cam:cAt([0,.85,CZ],4.1,.3,.15),cast:[...st2(t=>({...gb(t)[0],...bowG(t,1.4,.9),gz:t<1.4||t>5?[0,1,3]:null}),t=>({...gb(t)[1],...bowB(t,1.4),gz:t<1.4||t>5?[0,1,3]:null})),MC('신랑, 신부 인사!',0,1.3)]};
/* 떨림 */
const solo=(f,x=1)=>[[x?'g':'b',f]],sc=(d,h,y=.25,p=.08)=>cAt([0,h,2.6],d,y,p);
S.shUp={T:3.6,cam:sc(1.9,1.08),cast:bw(t=>face(0,2.6,0,{shr:sm(.5,1.7,t),br:sm(.5,1.7,t)}))};
S.shHold={T:3.4,cam:sc(1.9,1.08),cast:bw(t=>face(0,2.6,0,{shr:1,br:.8,b:['cnt',String(min(3,1+floor(t/1.1)))]}))};
S.shDown={T:3.8,cam:sc(1.9,1.08),cast:bw(t=>face(0,2.6,0,{shr:t<1?1:0,puff:on(t,.9,2.6)?1:0,eye:t>1&&t<2.4?.2:1}))};
S.toe={T:3,cam:near(1.15,.5,.4,.1),cast:bw(t=>face(0,2.6,0,{press:sm(.4,1.1,t)}))};
S.toeH={T:5.5,cam:near(1.15,.5,.4,.1),cast:bw(t=>face(0,2.6,0,{press:1,b:null})),};
S.toeR={T:3.4,cam:near(1.15,.5,.4,.1),cast:bw(t=>face(0,2.6,0,{press:1-sm(.5,1.4,t)}))};
/* 서약 */
const rd=(o={})=>({hl:'paper',hr:'paper',paper:1,gz:null,hp:.24,...o});
S.vHold={T:5,cam:CP(2.3,.5,1.05,.1),cast:bw(t=>face(0,CZ,0,rd({hp:t<2.6?.22:0})))};
S.vRead={T:6,cam:CP(3.1,.35,1,.12),cast:st2(t=>gb(t,rd({talk:t<3?1:0,puff:0}))[0],t=>gb(t,{},{...rd({talk:t>=3?1:0}),bq:''})[1])};
S.vStop={T:4,cam:CP(2.1,.35,1.12,.08),cast:[['b',t=>({...face(0,CZ),...rd({sm:0,tear:1,eye:.6,talk:0}),bq:''})]]};
S.vPuff={T:5.8,cam:CP(2.0,.6,1.12,.08),cast:[['b',t=>brt({...face(0,CZ),...rd({sm:0,eye:.6}),bq:''},t)]]};
S.vAgain={T:5,cam:CP(2.1,.35,1.1,.1),cast:[['b',t=>({...face(0,CZ),...rd({talk:t>.6?1:0}),bq:''})]]};
S.vFinger={T:5,cam:CP(1.9,.45,1.08,.18),cast:[['g',t=>({...face(0,CZ),...rd({hr:'point',hp:.32})})]]};
const toMC=[-1.5,1.45,-1.75];
S.vMC={T:5,cam:cAt([-.8,1,CZ+.15],3.3,.3,.13),cast:[['g',t=>gb(t,rd({hp:t>1?0:.24,gz:t>1?toMC:null,gv:t>1.3}))[0]],['b',t=>gb(t,{},{gz:[-X,1.3,CZ]})[1]],MC('',0,0,[-X,1.4,CZ])]};
S.vRep={T:6,cam:cAt([-.8,1,CZ+.15],3.3,.3,.13),cast:[['g',t=>gb(t,rd({talk:t>3?1:0,gz:t<3?toMC:null}))[0]],['b',t=>gb(t,{},{gz:[-X,1.3,CZ]})[1]],MC('다음 구절은…',.2,2.4,[-X,1.4,CZ])]};
/* 실수 */
const eR=t=>route(t,[0,3.4,.3],[[0,2.4,9]],.7);
S.eStop={T:4.5,cam:t=>lk(eR(t).z,{d:3.5,y:N0-.7}),cast:[['g',t=>({...eR(t),sm:t<2?1:0,b:t>2.2?['say','멈춰요']:null})]]};
S.eSmile={T:5,cam:CP(2.7,.1,1.05,.1),cast:st2(t=>gb(t,{gz:[X,1.3,CZ],tw:.2})[0],t=>gb(t,{},{gz:[-X,1.35,CZ],tw:-.2})[1])};
S.eMC={T:5,cam:cAt([-.75,1,CZ+.15],3.7,.25,.14),cast:[['g',t=>gb(t,{gz:t>.8?toMC:[0,1,3],gv:t>1.1})[0]],['b',t=>gb(t,{},{gz:t>1.1?toMC:[0,1,3]})[1]],MC('제가 이어갈게요',1.8,3.6,[-X,1.4,CZ])]};
const lau=(t,a)=>({bend:.05+.05*abs(sin(t*7+a)),shr:.35*abs(sin(t*7+a)),eye:.15,talk:1});
S.eLaugh={T:5,cam:CP(2.7,.1,1.05,.1),cast:st2(t=>gb(t,lau(t,0))[0],t=>gb(t,{},{...lau(t,1),hl:'low'})[1])};
S.eLaugh2={T:5,cam:CP(2.7,.1,1.05,.1),cast:st2(t=>gb(t,{...lau(t,0),gz:[X,1.3,CZ],tw:.2})[0],t=>gb(t,{},{...lau(t,1),gz:[-X,1.35,CZ],tw:-.2})[1])};
S.eGo={T:5.5,cam:CP(3.2,.2,1,.12),cast:st2(t=>gb(t,{hr:'side',...(t<1.6?lau(t,0):{gz:[0,1,3]})})[0],t=>gb(t,{},t<1.6?lau(t,1):{gz:[0,1,3]})[1])};
/* 아버님과 입장 */
const fR=t=>route(t,[0,5.9,1.6],[[0,-.35,20]],.6),fa=(t,r,o={})=>({...r,x:r.x-.3,hl:'arm',...o}),fbr=(t,r,o={})=>({...r,x:r.x+.24,wr:null,hl:'side',hr:'bq',bq:'R',...o});
const FW=(r,on)=>on?[r.x-.3+.2,yS(r.z)+.93,r.z-.16]:null;
// 앞을 볼 때(-z) 신부의 왼쪽 손(+x→-x)은 hr
const dadB=(t,r,o={})=>({...r,x:r.x+.26,hl:'bq',bq:'L',wr:FW(r,1),...o}),dad=(r,o={})=>({...r,x:r.x-.3,hl:'arm',hr:'side',...o});
S.fArm={T:4.5,cam:lkc=>({c:[0,.9,5.6],d:3.3,y:N0-.5,p:.12}),cast:[['fb',t=>({x:-.3,z:5.6,yaw:N0,hl:t>.4?'arm':'side',gz:[.26,1.3,5.6]})],['b',t=>({x:.26,z:5.6,yaw:N0,hl:'bq',bq:'L',wr:t>1?[-.1,.93,5.44]:null,gz:[-.3,1.4,5.6]})]]};
S.fWalk={T:10,cam:t=>lk(route(t,[0,5.6,.4],[[0,1,0]],.48).z,{d:3.8,y:N0-.12}),cast:[['fb',t=>dad(route(t,[0,5.6,.4],[[0,1,0]],.48),{gz:[0,1.4,-3]})],['b',t=>dadB(t,route(t,[0,5.6,.4],[[0,1,0]],.48),{gz:[0,1.45,CZ]})],...G(4)],q:()=>({clap:1})};
const fB=t=>route(t,[0,4.9,.3],[[0,3.4,4.3],[0,1.6,9]],.6);
S.fBow={T:9.5,cam:t=>lk(fB(t).z,{d:3.8,y:N0-.12}),cast:[['fb',t=>{const r=fB(t);return dad(r,{gz:null,hl:r.i===1&&r.w>=0?'side':'arm',...(r.i===1&&r.w>=0?{ft:1,bend:pl(r.w,.6)*.5}:{})})}],['b',t=>{const r=fB(t),o=dadB(t,r);if(r.i===1&&r.w>=0){Object.assign(o,{wr:null,hr:'heart',hl:'bq',ft:1,bend:pl(r.w,.6)*.74})}return o}],...G(4)],q:()=>({clap:1})};
const HZ=.35,hc=cAt([0,.95,HZ-.3],3.7,N0-.75,.16);
const hs=(gf,ff,bf)=>[['g',gf],['fb',ff],['b',bf]];
S.hBow={T:6,cam:hc,cast:hs(t=>({x:-.2,z:HZ-1,yaw:0,y:0,...bowG(t,.5,.9),gz:t>1&&t<4.2?null:[-.3,1.4,HZ]}),t=>({x:-.3,z:HZ,yaw:N0,hl:'arm',gz:[-.2,1.2,HZ-1]}),t=>({x:.26,z:HZ,yaw:N0,hl:'bq',bq:'L',wr:[-.1,.93,HZ-.16],gz:[-.2,1.3,HZ-1]}))};
S.hGive={T:6.5,cam:hc,cast:hs(t=>({x:-.05,z:HZ-.85,yaw:0,y:0,wr:t>1.6?[.12,.86,HZ-.45]:null,hr:'give',gz:[.26,1.3,HZ]}),t=>({x:-.34,z:HZ,yaw:N0+.15,wl:t<3.6?[.1,.84,HZ-.35-.1*sm(1,2,t)]:null,hl:'side',gz:t<3.6?[.1,.9,HZ-.4]:[.26,1.3,HZ]}),t=>({x:.26,z:HZ,yaw:N0,hl:'bq',bq:'L',wr:[.12,.9,HZ-.35-.1*sm(1,2,t)],gz:t<3?[-.34,1.4,HZ]:[-.05,1.4,HZ-.85]}))};
const upR=(t,dx)=>route(t,[dx,-.5,.4],[[dx,CZ,20]],.7);
S.hUp={T:10,cam:t=>({c:[0,.9,lerp(-.6,CZ,sm(.4,3,t))],d:4.2,y:.45,p:.18}),cast:st2(t=>{const r=upR(t,-X),o={...r,wl:r.w<.0?[0,yS(r.z)+.78,r.z-.03]:null};if(r.w>.2){o.yaw=0;Object.assign(o,bowG(r.w,1.4,.9))}return o},t=>{const r=upR(t,X),o={...r,hl:'bq',bq:'L',wr:r.w<0?[0,yS(r.z)+.8,r.z-.03]:null};if(r.w>.2){o.yaw=0;Object.assign(o,bowB(r.w,1.4),{hl:'heart',hr:'bq',bq:'R'})}return o})};
/* 하객 */
const gs=(k,x,z,yaw,o)=>[k,t=>({x,z,yaw,y:0,...o(t)})],GC2=cAt([0,.95,2.6],3.6,.12,.14);
S.uName={T:5,cam:GC2,cast:[gs('g',-.75,2.6,1.2,t=>({hr:'side',gz:[.35,1.35,2.75],talk:on(t,.4,2.4),b:on(t,.4,3)?['say','지은아, 와줘서 고마워!']:null})),gs('b',-.2,2.35,.95,t=>({hl:'bq',hr:'bq',bq:'R',gz:[.35,1.35,2.75]})),gs('u4',.45,2.75,-1.3,t=>({hl:'clasp',hr:t>2?'wave':'clasp',gz:[-.5,1.35,2.5]}))]};
S.uEye={T:4.6,cam:cAt([0,1.12,2.6],2.7,.1,.08),cast:[gs('g',-.42,2.6,PI/2,t=>({gz:[.42,1.33,2.6],gv:1,b:['cnt',t%2.3<1.1?'하나':'둘']})),gs('u4',.42,2.6,-PI/2,t=>({hl:'clasp',hr:'clasp',gz:[-.42,1.35,2.6]}))]};
S.uNext={T:7,cam:cAt([0,.95,2.6],4.3,.12,.2),cast:[['g',t=>({...route(t,[-.95,3.05,1.2],[[.25,3.05,9]],.6),y:0,yaw:t<1.2?N0:t>3.6?N0:PI/2,gz:t<1.2?[-.95,1.35,2.2]:t>3.6?[.25,1.35,2.2]:null})],gs('u4',-.95,2.2,0,()=>({hr:'wave',gz:[0,1.35,3.05]})),gs('u5',.25,2.2,0,()=>({hl:'clasp',hr:'clasp',gz:[.1,1.35,3.05]})),gs('u6',1.2,2.2,0,()=>({hl:'clasp',hr:'clasp',gz:[.3,1.35,3.05]}))]};
const TB=(f)=>[gs('g',-.28,-1.05,0,t=>f(t,0)),gs('b',.28,-1.05,0,t=>({hr:'bq',bq:'R',...f(t,1)})),...[[-.95,-.2,1.75],[-.6,.72,2.55],[.6,.72,-2.55],[.95,-.2,-1.75]].map(([x,z,y],i)=>gs('u'+(i+3),x,z,y,t=>({sit:1,hl:'low',hr:'low',gz:[0,1.35,-1.05]})))],TC=cAt([0,.75,-.2],4.8,.5,.42);
S.uTable={T:5.5,cam:TC,props:['table'],nohall:1,cast:TB((t,b)=>({...(b?bowB(t,1.2):bowG(t,1.2,.6)),talk:t<1.2,b:!b&&t<1.6?['say','맛있게 드세요!']:null}))};
S.uTable2={T:7,cam:TC,props:['table'],nohall:1,cast:TB((t,b)=>({hl:'side',gz:[[-.95,1,-.2],[-.6,1,.72],[.6,1,.72],[.95,1,-.2]][min(3,floor(t/1.7))],gv:b?0:1}))};
S.uPhoto={T:4.5,cam:cAt([0,.95,2.6],3.6,.02,.1),cast:[gs('g',-.27,2.5,0,t=>({hr:'side',gz:[0,1.3,6]})),gs('b',.27,2.5,0,t=>({hl:'bq',hr:'bq',bq:'R',gz:[0,1.3,6]})),gs('u4',-.85,2.55,.15,()=>({hl:'wave',gz:[0,1.3,6]})),gs('u5',.85,2.55,-.15,()=>({hr:'wave',gz:[0,1.3,6]}))],flash:1};
/* 식순 */
const wait=[['g',t=>face(-.35,6.2,N0,{gz:[0,1.5,-3]})],['b',t=>face(.35,6.2,N0,{hl:'bq',hr:'bq',bq:'R',gz:[0,1.5,-3]})]];
S.open={T:7,cam:t=>Z(OVER,{c:[-1.2,1,-1.6],d:3.6,y:.5,p:.14},sm(1.6,3,t)),cast:[MC('결혼식을 시작하겠습니다!',2.4,5.4,[0,1,3]),...G(8),...wait],q:()=>({look:[-1.5,1.3,-1.75],clap:0})};
const cR=(t,x)=>route(t,[x*.35,2.6,.3],[[x*.35,-.9,.1],[x*1.02,CZ-.1,20]],1.0);
S.candle={T:13,cam:t=>({c:[0,.85,lerp(1.4,CZ-.1,sm(1,5,t))],d:4.6,y:.12,p:.2}),cast:[['mg',t=>{const r=cR(t,-1);return{...r,yaw:r.w>=0?(r.w<3?N0:PI/2):r.yaw,hl:'clasp',hr:r.w>.4&&r.w<2.6?'give':'clasp',bend:r.w>3.6?pl(r.w,3.6)*.7:0}}],['mb',t=>{const r=cR(t,1);return{...r,yaw:r.w>=0?(r.w<3?N0:-PI/2):r.yaw,hr:'clasp',hl:r.w>.4&&r.w<2.6?'give':'clasp',bend:r.w>3.6?pl(r.w,3.6)*.7:0}}],MC('양가 어머님, 입장하겠습니다!',0,2,[0,1,2]),...G(4)],q:()=>({clap:1})};
S.waitDoor={T:5.8,cam:cAt([0,.95,5.9],3.4,N0-.35,.12),cast:[['g',t=>brt(face(-.33,5.9,N0,{hl:'side'}),t)],['b',t=>brt(face(.33,5.9,N0,{hl:'bq',hr:'bq',bq:'R'}),t+.0)]]};
S.arrive={T:5.5,cam:cAt([0,.95,7.2],3.1,.25,.12),cast:[['g',t=>face(-.36,7.2,.95,{gz:[.36,1.3,7.2],wr:[.02,.8,7.36],talk:on(t,.6,2.4),b:on(t,.6,3)?['say','오늘 정말 예쁘다']:null})],['b',t=>face(.36,7.2,-.95,{hr:'bq',bq:'R',gz:[-.36,1.4,7.2],wl:[.04,.82,7.36]})]]};
S.bouquet={T:9,cam:cAt([0,.95,HZ-.5],4,N0-.75,.17),cast:hs(t=>({...route(t,[-.0,HZ-2,.2],[[0,HZ-.85,20]],.8),yaw:0,hl:'mid',hr:'mid',bq:t<3.4?'R':'',...(t>4?bowG(t,4,.9):{}),gz:t<4?[.26,1.3,HZ]:null}),t=>({x:-.34,z:HZ,yaw:N0,hl:'side',gz:[0,1.3,HZ-.9]}),t=>({x:.3,z:HZ,yaw:N0,hl:t>2.6?'give':'side',hr:t>2.6?'mid':'side',bq:t<3.4?'':'L',gz:[0,1.35,HZ-.85]}))};
S.kid={T:8,cam:t=>({c:[0,.8,lerp(2.4,CZ+.4,sm(0,5,t))],d:4.2,y:.12,p:.22}),cast:[...st2(t=>({...gb(t)[0],gz:[0,.8,1],bend:t>4.6?.35:.02,hr:t>4.8?'give':'side'}),t=>({...gb(t)[1],gz:[0,.8,1],bend:t>4.6?.2:.02})),['kid',t=>({...route(t,[0,4,.2],[[0,-.85,20]],1.15),y:0,hl:'mid',hr:'mid',bq:'R'})],...G(6)],q:t=>({clap:1,look:[0,.7,1]})};
S.rings={T:7,cam:CP(2.75,.05,1.02,.16),cast:fc(0,t=>({x:-.37,hl:'side',wl:[.03,.14+.82,CZ+.06],wr:[.05-.06*sm(1.5,3,t),.14+.89,CZ-.02],ring:1,gz:t<3.8?[.05,.98,CZ]:[.37,1.33,CZ]}),t=>({x:.4,hl:'side',bq:'',hr:'side',wl:null,wr:[.03,.14+.84,CZ],gz:t<3.8?[0,.98,CZ]:[-.37,1.4,CZ]}))};
S.hands={T:5,cam:CP(3,.1,.95,.12),cast:st2(t=>{const o=gb(t,{gz:[0,1.1,4]})[0];if(t>.7)o.hl='belly';if(t>1.4)o.hr='arm';return o},t=>gb(t,{},{wl:t>2?[-X+.2,.14+.94,CZ+.15]:null,gz:[0,1.1,4]})[1])};
let BV=0,BT=0,BD=1,BP=0;S.breath={T:600,cam:sc(2,1.06),cast:bw(t=>{BV+=(BT-BV)*(still?1:min(1,1/60*3.2/BD));return face(0,2.6,0,{br:BV*1.6,shr:BV*.32,puff:BP,eye:BP?.35:1,hl:'belly',hr:'low'})})};
S.decl={T:7,cam:cAt([-.4,.95,CZ+.1],4.4,.18,.16),cast:[...st2(t=>{const o=gb(t,{gz:t<4.6?[0,1,3]:[X,1.3,CZ],gv:0})[0];o.hr='arm';o.hl='belly';return o},t=>gb(t,{},{wl:[-X+.2,.14+.94,CZ+.15],gz:t<4.6?[0,1,3]:[-X,1.4,CZ]})[1]),MC('부부가 되었음을 선언합니다!',.4,3.4,[0,1,3])]};
const SP=[1.55,-1.7],spk=(k,o)=>[k,t=>({x:SP[0],z:SP[1],yaw:-.55,hr:'mic',hl:'side',talk:1,gz:[X,1.3,CZ],...o(t)})],lis=(o={})=>st2(t=>({...gb(t,{tw:.25,gz:[SP[0],1.4,SP[1]],gv:1,...o})[0],hl:'belly'}),t=>({...gb(t,{},{yaw:.55,gz:[SP[0],1.4,SP[1]],...o})[1]}));
S.speech={T:6,cam:cAt([.55,.95,CZ+.1],4,.2,.15),cast:[...lis(),spk('u3',t=>({hl:'open',ex:'mic',b:['talk',1]}))]};
S.song={T:6,cam:cAt([.55,.95,CZ+.1],4,.2,.15),cast:[...lis(),spk('s1',t=>({hl:'open',hz:.12*sin(t*2.2),note:1}))]};
S.cake={T:6.5,cam:cAt([0,.95,CZ+.2],3.6,.12,.15),props:['cake'],cast:st2(t=>({...face(-.3,CZ-.12,.35),wr:[.02,1.28-.12*sm(2.4,3.4,t),CZ+.28],gz:t<4?[0,1.1,CZ+.4]:[0,1.3,4],b:on(t,.8,2.6)?['say',['하나','둘','셋!'][min(2,floor((t-.8)/.6))]]:null}),t=>({...face(.3,CZ-.12,-.35),wl:[.05,1.26-.12*sm(2.4,3.4,t),CZ+.28],hr:'low',bq:'',gz:t<4?[0,1.1,CZ+.4]:[0,1.3,4]}))};
S.video={T:6,cam:cAt([0,1.15,-1.9],5.2,.35,.12),props:['screen'],cast:[['g',t=>face(-1.05,-1.6,N0-.75,{hr:'side',gz:[0,1.75,-3],gv:1})],['b',t=>face(1.05,-1.6,N0+.75,{hl:'bq',hr:'bq',bq:'R',gz:[0,1.75,-3]})]]};
S.bless={T:6.5,cam:t=>({c:[0,.9,CZ+.6],d:lerp(6.4,5,sm(0,6,t)),y:.15,p:.22}),cast:[...st2(t=>{const o=gb(t,{gz:[0,1,3]})[0];o.hr='arm';o.hl='belly';return o},t=>gb(t,{},{wl:[-X+.2,.14+.94,CZ+.15],gz:[0,1,3]})[1]),MC('자리에서 일어나 함께해 주세요',.3,3,[0,1,3]),...[0,1,2,3].map(i=>['u'+i,t=>({x:[-1.22,1.22,-1.8,1.8][i],z:.75,yaw:N0,y:0,sit:1-sm(2.2,3.2,t),hl:t>3.4?'clap':'low',hr:t>3.4?'clap':'low',gz:[0,1.4,CZ]})])]};
S.photo={T:5,cam:cAt([0,.95,CZ],5.2,.02,.12),cast:[...st2(t=>{const o=gb(t,{gz:[0,1.2,5]})[0];o.hr='arm';return o},t=>gb(t,{},{wl:[-X+.2,.14+.94,CZ+.15],gz:[0,1.2,5]})[1]),...[['fg',-1.45],['mg',-.88],['mb',.88],['fb',1.45]].map(([k,x])=>[k,t=>({...face(x,CZ,0),hl:'clasp',hr:'clasp',gz:[0,1.2,5]})])],flash:1};
/* 돌발 */
const dR=t=>route(t,[0,4.4,.3],[[0,3.2,4.2],[0,1.2,9]],.6);
S.dress={T:10,cam:t=>lk(dR(t).z,{d:3.6,y:N0-.6}),cast:[['b',t=>{const r=dR(t),s=r.i===1&&r.w>=0;return{...r,hl:s&&on(r.w,1.4,3.6)?'dress':'bq',hr:s&&on(r.w,1.4,3.6)?'dress':'bq',bq:s&&on(r.w,1.4,3.6)?'':'R',bend:s?pl(r.w,1.4,.5,1,.5)*.35:0,gz:s?(r.w<1.4?[0,1.3,-3]:null):[0,1.45,CZ],hp:.35,b:s?['say',r.w<1.4?'멈추고 웃어요':r.w<3.6?'정리하고':'다시 걸어요']:null}}]]};
S.recv={T:5.5,cam:cAt([0,.95,1.3],4,N0-.13,.17),cast:[['g',t=>({x:-X,z:1.6,yaw:N0,hl:'arm',gz:[-1.5,1,.9]})],['b',t=>({x:X,z:1.6,yaw:N0,hl:'bq',bq:'L',wr:[-X+.2,.94,1.45],gz:[1.5,1,.9]})],...G(8)],q:()=>({clap:1,look:[0,1.3,1.6]})};
S.waitS={T:5,cam:lkc=>({c:[0,.95,3.2],d:3.6,y:N0-.45,p:.14}),cast:[['g',t=>({x:-X,z:3.2,yaw:N0,hl:'arm',gz:[0,1.4,-3]})],['b',t=>({x:X,z:3.2,yaw:N0,hl:'bq',bq:'L',wr:[-X+.2,.94,3.05],gz:[0,1.4,-3]})]]};
/* 하루 흐름: 식장 전체를 먼저 보여주고 다가간다 */
S.o1=wide(S.arrive);S.o2=wide(S.waitDoor);S.o3=wide(S.gIn);S.o4=wide(S.vRead);S.o5=wide(S.pBow);S.o6=wide(S.march);

/* ── 그리기 ── */
const ID=TR(0,0,0),IB=new Float32Array(160);for(let i=0;i<10;i++)IB.set(ID,i*16);const IL=new Float32Array(48);
const NEU=new Set(['shUp','shHold','shDown','vHold','vStop','vPuff','vAgain','vFinger','breath','puff','eStop']);
function start(n,role){SCN=S[n];if(SCN.seats===undefined)SCN.seats=SCN.cast.some(c=>c[0]==='u0');name=n;A=SCN.cast.map(([k0,f0],i)=>{let k=k0,f=f0;if(NEU.has(n)&&(role==='g'||role==='b')&&role!==k0){k=role;f=(t,q)=>{const o=f0(t,q);if(k==='g'){if(o.bq)o.bq='';['hl','hr'].forEach(h=>{if(o[h]==='bq')o[h]='side'})}return o}}const d=DEF[k];return{k,f,d,sc:d.s||1,ph:rnd(i+3)*6.28,s:{},B:new Float32Array(160),L:new Float32Array(48),col:d.cl||(d.cl=PAL(d.c))}});T0=performance.now();LAST=T0}
function meshOf(m,pr){gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
function world(pr,vp,lp){gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u('VP'),false,vp);gl.uniformMatrix4fv(pr.u('LP'),false,lp);const C=c=>pr===pr1&&gl.uniform3fv(pr.u('C'),c);
 A.forEach(p=>{gl.uniformMatrix4fv(pr.u('B'),false,p.B);gl.uniform3fv(pr.u('L'),p.L);C(p.col);meshOf(VA[0]);meshOf(VA[p.d.h]);p.d.ex.forEach(k=>meshOf(EX[k]));const o=p.o;if(o.bq){C(BQP);meshOf(o.bq==='R'?EX.bqR:EX.bqL);C(p.col)}if(o.paper)meshOf(EX.paper);if(o.hank)meshOf(EX.hank);if(o.ring)meshOf(EX.ring);if(o.ex)meshOf(EX[o.ex])});
 gl.uniformMatrix4fv(pr.u('B'),false,IB);gl.uniform3fv(pr.u('L'),IL);C(HPAL);if(!SCN.nohall)meshOf(EX.hall);if(SCN.seats||SCN.ringOn)meshOf(EX.seats);(SCN.props||[]).forEach(k=>meshOf(EX[k]))}
const TERRA='#b5674a';
function pill(x,y,txt,big){g.font='700 '+(big?17:14)+'px Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';const w=g.measureText(txt).width+(big?24:22),h=big?32:29;x=cl(x,w/2+6,W-w/2-6);y=max(h+4,y);g.save();g.shadowColor='rgba(90,45,25,.22)';g.shadowBlur=9;g.shadowOffsetY=3;g.fillStyle='#fff';g.beginPath();g.roundRect(x-w/2,y-h,w,h,h/2);g.fill();g.beginPath();g.moveTo(x-6,y-1);g.lineTo(x,y+7);g.lineTo(x+6,y-1);g.fill();g.restore();g.fillStyle='#8a4a35';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y-h/2+1)}
function over(vp,time,e){const pj=p=>{const q=proj(vp,p);return[(q[0]*.5+.5)*W,(.5-q[1]*.5)*H,q[2]]};
 A.forEach(p=>{const o=p.o;
  if(o.gv&&o.gz){const a=p.eyeW,d=nor(sub(o.gz,a)),L=min(1.15,hypot(...sub(o.gz,a))*.8);g.strokeStyle=TERRA;g.fillStyle=TERRA;for(let i=0;i<7;i++){const k=((i/7+time*.35)%1),q=pj(add(a,d,.12+k*L));g.globalAlpha=sin(k*PI);g.beginPath();g.arc(q[0],q[1],3.2,0,7);g.fill()}g.globalAlpha=1;const q=pj(add(a,d,.2+L)),r=pj(add(a,d,.05+L)),an=atan2(q[1]-r[1],q[0]-r[0]);g.save();g.translate(q[0],q[1]);g.rotate(an);g.beginPath();g.moveTo(8,0);g.lineTo(-5,-6.5);g.lineTo(-5,6.5);g.fill();g.restore()}
  if(o.tear)p.ck.forEach((c,i)=>{const k=(time*.6+i*.5)%1,q=pj(add(c,[0,-k*.1,0]));g.globalAlpha=1-k*k;g.fillStyle='#6fb7e8';g.beginPath();g.arc(q[0],q[1]+2,3.6,0,7);g.moveTo(q[0]-3,q[1]+1);g.lineTo(q[0],q[1]-6);g.lineTo(q[0]+3,q[1]+1);g.fill();g.globalAlpha=1});
  if(o.puff){const m=p.mo,f=nor(sub(m,p.top));for(let i=0;i<3;i++){const k=(time*.7+i/3)%1,q=pj(add(m,[sin(p.s.yaw)*(.05+k*.3),-k*.05,cos(p.s.yaw)*(.05+k*.3)])),r=4+k*9;g.globalAlpha=(1-k)*.8;g.strokeStyle='#fff';g.fillStyle='rgba(181,103,74,.28)';g.beginPath();g.arc(q[0]+(1-0)*k*10,q[1],r,0,7);g.fill()}g.globalAlpha=1}
  if(o.note)for(let i=0;i<3;i++){const k=(time*.4+i/3)%1,q=pj(add(p.mo,[-.15-k*.5,.1+k*.35+.04*sin(k*9),.1]));g.globalAlpha=sin(k*PI);g.fillStyle=TERRA;g.font='700 20px sans-serif';g.textAlign='center';g.fillText(i%2?'♪':'♫',q[0],q[1])}g.globalAlpha=1;
  if(o.press!==undefined){[-1,1].forEach(s=>{const q=pj([o.x+s*.095,.05,o.z+.12]);for(let i=0;i<3;i++){const k=(time*.8+i/3)%1;g.globalAlpha=(1-k)*o.press;g.strokeStyle=TERRA;g.lineWidth=3;g.beginPath();g.ellipse(q[0],q[1]+12,14+k*24,6+k*10,0,0,7);g.stroke()}if(o.press>.3){g.globalAlpha=o.press;g.fillStyle=TERRA;const y=q[1]-52+4*sin(time*5);g.beginPath();g.moveTo(q[0]-8,y);g.lineTo(q[0]+8,y);g.lineTo(q[0],y+11);g.fill();g.fillRect(q[0]-3,y-13,6,14)}});g.globalAlpha=1}
  if(o.b){const q=pj(p.top);if(o.b[0]==='say')pill(q[0],q[1]-8,o.b[1]);else if(o.b[0]==='cnt')pill(q[0],q[1]-8,o.b[1],1)}});
 if(SCN.flash){const k=(e%2.2)/2.2;if(k<.12){g.fillStyle='rgba(255,255,255,'+(1-k/.12)*.85+')';g.fillRect(0,0,W,H)}}}
function draw(now){if(!SCN||!W)return;let e=(now-T0)/1000;if(S0!==null)A.forEach(p=>p.s={});const dt=min(.05,max(0,(now-LAST)/1000));LAST=now;if(still||S0!==null)e=S0!==null?S0:SCN.T*.55;else if(e>SCN.T){T0=now;e=0;A.forEach(p=>p.s={});box3.animate&&box3.animate([{opacity:.25},{opacity:1}],{duration:380})}
 const time=still||S0!==null?e+2.1:now/1000,Q=SCN.q?SCN.q(e):{};SCN.ringOn=SCN.ring?SCN.ring(e):0;A.forEach(p=>pose(p,p.f(e,Q),time,dt));
 if(!gl.isContextLost()){const C=SCN.cam(e),f=.5,asp=W/H,zoom=asp<1.55?1.55/asp:1,d=C.d*zoom,c=C.c,ey=[c[0]+sin(C.y)*cos(C.p)*d,c[1]+sin(C.p)*d,c[2]+cos(C.y)*cos(C.p)*d],vp=mul(persp(f,asp,.2,60),look(ey,c)),sz=min(7.5,1.6+C.d*.62),lc=[c[0],.6,c[2]],lp=mul(ortho(sz,.1,30),look(add(lc,nor([-.5,.95,.7]),14),lc));
  gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);world(prS,lp,lp);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,c3.width,c3.height);gl.clearColor(.985,.945,.905,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);
  gl.useProgram(prG.p);gl.uniformMatrix4fv(prG.u('VP'),false,vp);gl.uniformMatrix4fv(prG.u('LP'),false,lp);const R=new Float32Array(18),F=new Float32Array(36),rk=SCN.ringOn;if(rk){const p=A[0],q=A[1]&&A[1].k==='b'?A[1]:p;R.set([(p.fx+q.fx)/2,(p.fz+q.fz)/2,1.15+.1*sin(time*4)],0)}A.slice(0,12).forEach((p,i)=>F.set([p.fx,p.fz,p.fy>.03?0:1],i*3));gl.uniform3fv(prG.u('R'),R);gl.uniform3fv(prG.u('F'),F);gl.uniform1f(prG.u('ra'),rk);gl.bindVertexArray(gVA);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.useProgram(pr1.p);gl.uniform3fv(pr1.u('eye'),ey);world(pr1,vp,lp);g.clearRect(0,0,W,H);
  if(rk&&A[0]){const q=proj(vp,[A[0].fx,2.1,A[0].fz]);pill((q[0]*.5+.5)*W,(.5-q[1]*.5)*H,'우리는 여기')}else over(vp,time,e)}}
let S0=null,QD=2,slow=0;
function size(){const r=box3.getBoundingClientRect(),d=min(QD,devicePixelRatio||1);if(!r.width||!r.height)return;W=box3.clientWidth;H=box3.clientHeight;[cv,c3].forEach(c=>{c.width=W*d;c.height=H*d});g.setTransform(d,0,0,d,0,0);if(still||S0!==null)draw(performance.now())}
function loop(t){raf=0;if(!host||!document.contains(box3)){SCN=null;return}if(seen&&!document.hidden){const g0=t-LAST;if(g0>45&&g0<400){if(++slow>40&&QD>1){QD=1;slow=0;size()}}else if(slow)slow-=.25;draw(t)}raf=requestAnimationFrame(loop)}
let ready=false;const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(box3);if(window.IntersectionObserver)new IntersectionObserver(x=>{seen=x[0].isIntersecting}).observe(box3);
c3.addEventListener('webglcontextlost',e=>e.preventDefault());c3.addEventListener('webglcontextrestored',()=>{try{[pr1,prS,prG]=[null,null,null];setup()}catch(e){}});
return{has:n=>!!S[n],keys:()=>Object.keys(S),breathe(kind,sec){BT=kind===2?0:kind===3?.25:1;BD=max(.5,sec/2.2);BP=kind===2?1:0},mount(el,n,role){if(!S[n]||!el)return false;try{if(!ready){setup();ready=true}host=el;if(box3.parentNode!==el){el.textContent='';el.appendChild(box3)}start(n,role);seen=true;size();if(still)draw(performance.now());else if(!raf)raf=requestAnimationFrame(loop);return true}catch(e){window.H3E=e;return false}},stop(){host=null;SCN=null},at(n,t){S0=t;start(n);size();draw(performance.now())},T:n=>S[n].T};

}catch(e){return null}})();
