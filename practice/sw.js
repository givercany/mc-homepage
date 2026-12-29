// 한 번 열면 인터넷이 안 되는 식장에서도 그대로 열려요
var C='hmyc-v5',CORE=['./','scene3d.js','make.js','learn.js','solve.js','manifest.json','icon-192.png'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return Promise.all(CORE.map(function(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return x!==C&&/^hmyc-/.test(x)?caches.delete(x):null}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var own=r.url.indexOf(self.location.origin)===0;if(!/^https?:/.test(r.url))return;
 var save=function(res){if(res&&(res.ok||res.type==='opaque')){var c=res.clone();caches.open(C).then(function(x){return x.put(r,c)}).catch(function(){})}return res},old=function(){return caches.match(r).then(function(m){return m||caches.match(r,{ignoreSearch:true})})};
 // 글씨체처럼 바뀌지 않는 것은 저장한 것을 먼저, 우리 파일은 새것을 먼저(3초 넘게 느리면 저장한 것)
 if(!own){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(save)}));return}
 e.respondWith(new Promise(function(ok,no){var done=false,t=setTimeout(function(){old().then(function(m){if(m&&!done){done=true;ok(m)}})},3000);
  fetch(r).then(function(res){clearTimeout(t);save(res);if(!done){done=true;ok(res)}},function(){clearTimeout(t);old().then(function(m){if(!done){done=true;m?ok(m):ok(Response.error())}})})}))});
