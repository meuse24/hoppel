// VERSION and FILES are generated from the final release contents.
const prefix='m24-hoppelpop:'+self.registration.scope+':'
const cacheName=prefix+VERSION
const urls=new Set(FILES.map(path=>new URL(path,self.registration.scope).href))
// A returning browser can start an update without an open game tab.
let chooseWorld
const firstWorld=new Promise(resolve=>{chooseWorld=resolve})
async function installGame(cache){
 const pending=new Set(FILES)
 async function store(paths){
  const requests=[]
  for(const path of paths){
   if(pending.delete(path))requests.push(new Request(new URL(path,self.registration.scope),{
    cache:self.registration.active?'no-cache':'default',priority:'low'
   }))
  }
  if(requests.length)await cache.addAll(requests)
 }
 // Keep activation atomic. The previous version stays available if any batch fails.
 const preferred=Promise.race([firstWorld,new Promise(resolve=>setTimeout(()=>resolve([]),750))])
 await store(FILES.filter(path=>/^(index\.html|game\.js\?|fredoka\.ttf|manifest\.webmanifest)/.test(path)))
 await store(await preferred)
 const rest=[...pending].sort((a,b)=>Number(a.endsWith('.mp3'))-Number(b.endsWith('.mp3')))
 for(let i=0;i<rest.length;i+=2)await store(rest.slice(i,i+2))
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const existing=await caches.has(cacheName)
  try{
   await installGame(await caches.open(cacheName))
  }catch(error){
   // A later batch can fail after earlier batches have already been stored.
   if(!existing)await caches.delete(cacheName)
   throw error
  }
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  // Storage eviction or a cleanup failure must not undo a successful install.
  for(const name of await caches.keys().catch(()=>[])){
   if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name).catch(()=>false)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('message',event=>{
 if(event.data?.type==='first-world'&&Array.isArray(event.data.files))chooseWorld(event.data.files.slice(0,3))
 if(event.data==='apply-update')event.waitUntil(self.skipWaiting())
})
async function serve(request,key){
 let cached
 try{cached=await caches.match(key,{cacheName})}catch{return fetch(request)}
 if(!cached)return fetch(request)
 const range=request.headers.get('range')
 if(!range)return cached
 const parts=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!parts||(!parts[1]&&!parts[2]))return cached
 const blob=await cached.blob(),size=blob.size
 const first=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]))
 const last=parts[1]&&parts[2]?Math.min(size-1,Number(parts[2])):size-1
 if(first>last||first>=size||size===0)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(blob.slice(first,last+1),{status:206,headers:{
  'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(last-first+1),
  'Content-Range':'bytes '+first+'-'+last+'/'+size
 }})
}
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 if(req.mode==='navigate'){
  url.search=''
  if(url.href===self.registration.scope)url.pathname+='index.html'
 }
 if(urls.has(url.href))event.respondWith(serve(req,url.href))
})
