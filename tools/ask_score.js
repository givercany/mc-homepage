#!/usr/bin/env node
/* 걱정 묻기 채점표: 고객이 적을 만한 말에 맞는 답이 나오는지 세어요.
   node tools/ask_score.js [합격선] [문제 파일]     예: node tools/ask_score.js 90
   맞음  = 맞는 답이 바로 맨 위에 나옴
   고름  = 바로 답하지는 못했지만 "혹시 이 걱정인가요?" 3개 안에 맞는 질문이 있음
   틀림  = 엉뚱한 답을 바로 보여줌 (가장 나쁨)   없음 = 서원에게 묻기로 이어짐
   점수  = 맞음 + 고름. 문제는 tools/ask_test.json 의 test: [고객 말, 맞는 답(ask 의 q)들, 묶음]
   특별한 답: "SOS" 109 안내, "VIO" 1366 안내, "NONE" 답을 지어내지 않음 */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),w={};
new Function('window',rd('practice/learn.js'))(w);const LN=w.LEARN,s=rd('practice/solve.js');
const A=new Function('LN',s.slice(s.indexOf('function askKey'),s.indexOf('function askGo('))+'\nreturn{find:askFind,near:askNear,SOS:SOS,VIO:VIO}')(LN);
const ask=v=>A.SOS.test(v)?{hit:['SOS'],near:[]}:A.VIO.test(v)?{hit:['VIO'],near:[]}:{hit:A.find(v).map(x=>x.q),near:A.near(v).map(x=>x.q)};
module.exports={ask,LN};
if(require.main===module){
 const T=JSON.parse(fs.readFileSync(process.argv[3]||path.join(__dirname,'ask_test.json'),'utf8')).test,qs=new Set(LN.ask.map(x=>x.q)),G={},L=[],lost=[];
 for(const[v,ok,k]of T){for(const o of ok)if(!qs.has(o)&&!['SOS','VIO','NONE'].includes(o))lost.push(o+' ← '+v);
  const r=ask(v),none=ok[0]==='NONE',m=r.hit.length?ok.includes(r.hit[0])?0:2:none||r.near.some(x=>ok.includes(x))?1:3,g=G[k]=G[k]||[0,0,0,0];
  g[none&&!r.hit.length?0:m]++;if(m>1||process.env.ALL&&m)L.push(`${['','고름','틀림','없음'][m]} [${k}] ${v} → ${(r.hit.length?r.hit:r.near).join(' / ')||'-'}  (맞는 답: ${ok.join(' / ')})`)}
 if(lost.length)console.log('목록에 없는 답을 가리켜요:\n'+lost.join('\n')+'\n');if(L.length)console.log(L.join('\n')+'\n');
 const S=[0,0,0,0],P=(k,g)=>{const n=g.reduce((a,b)=>a+b,0);console.log(`${k}: 점수 ${Math.round((g[0]+g[1])/n*100)}% · 맞음 ${g[0]}, 고름 ${g[1]}, 틀림 ${g[2]}, 없음 ${g[3]} (문제 ${n}개)`);return(g[0]+g[1])/n*100};
 for(const k in G){P(k,G[k]);G[k].forEach((x,i)=>S[i]+=x)}const c=P('모두',S);if(lost.length||c<+(process.argv[2]||0))process.exit(1)}
