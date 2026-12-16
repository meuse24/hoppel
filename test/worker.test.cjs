const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')

function worker(caches){
 const listeners={},claims=[]
 const scope='https://example.test/game/'
 const self={registration:{scope},clients:{claim(){claims.push(true)}},
  addEventListener(type,callback){listeners[type]=callback}}
 const requests=[]
 vm.runInNewContext(fs.readFileSync('tools/sw-template.js','utf8'),{
  self,caches,URL,Request,Response,VERSION:'1',FILES:['index.html','party.mp3'],
  fetch:async request=>{requests.push(request);return new Response('online')}
 })
 return {listeners,scope,requests,claims}
}
test('cache errors fall back to the original network request and never intercept scores',async()=>{
 const {listeners,scope,requests}=worker({async match(){throw Error('cache unavailable')}})
 const request=new Request(scope+'party.mp3',{headers:{Range:'bytes=0-127'}})
 let pending
 listeners.fetch({request,respondWith(value){pending=value}})
 assert.equal(await (await pending).text(),'online')
 assert.equal(requests[0],request)
 for(const method of ['GET','POST']){
  listeners.fetch({request:new Request(scope+'highscores.php',{method}),respondWith(){assert.fail('scores cached')}})
 }
})
test('unrelated caches survive and failed cleanup does not block claiming clients',async()=>{
 const deleted=[]
 const prefix='m24-hoppelpop:https://example.test/game/:'
 const {listeners,claims}=worker({
  async keys(){return ['other',prefix+'1',prefix+'0']},
  async delete(name){deleted.push(name);throw Error('cleanup unavailable')}
 })
 let activation
 listeners.activate({waitUntil(value){activation=value}})
 await activation
 assert.deepEqual(deleted,[prefix+'0'])
 assert.equal(claims.length,1)
})
