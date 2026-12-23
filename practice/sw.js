var C='hmyc-v1';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;
 e.respondWith(fetch(r).then(function(res){var c=res.clone();caches.open(C).then(function(x){return x.put(r,c)}).catch(function(){});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||Response.error()})}))});
