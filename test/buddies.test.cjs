const {test}=require('node:test')
const assert=require('node:assert/strict')
const {restoreBuddies,travel,bondLevel}=require('../src/domain/buddies.js')

test('a short run carries its egg and fractional distance into the next run',()=>{
 const first=restoreBuddies()
 assert.equal(travel(first,19.9),undefined)
 assert.equal(travel(first,.2).kind,'egg')
 const next=restoreBuddies(JSON.parse(JSON.stringify(first)))
 assert.equal(travel(next,59.8),undefined)
 assert.deepEqual(travel(next,.2,()=>.5),{kind:'hatch',id:3})
 assert.equal(next.active,3)
 assert.ok(Math.abs(next.meters-.1)<1e-8)
})
test('every egg is unique, solo stays solo and a full album stops spawning eggs',()=>{
 const book=restoreBuddies(),seen=new Set()
 for(let i=0;i<3000;i++){
  const event=travel(book,1,()=>0)
  if(event?.kind==='hatch'){
   seen.add(event.id)
   if(seen.size>1)assert.equal(book.active,null)
   book.active=null
  }
 }
 assert.equal(seen.size,6)
 assert.equal(book.meters,0)
 assert.deepEqual(book.bond,[0,0,0,0,0,0])
})
test('friendship rewards apply to the selected friend and survive invalid saves',()=>{
 const book=restoreBuddies({active:0,bond:[249,55,-1,'abc'],meters:Infinity})
 assert.equal(travel(book,1).kind,'bond')
 assert.equal(bondLevel(book.bond[0]),1)
 book.bond[0]=749
 assert.equal(travel(book,1).kind,'bond')
 assert.equal(bondLevel(book.bond[0]),2)
 assert.deepEqual(book.bond,[750,55,null,null,null,null])
 assert.equal(restoreBuddies({active:2}).active,null)
})
test('only real runs save progress and selection',()=>{
 const {session}=require('../src/application/session.js')
 const {connectGame}=require('../src/application/runtime.js')
 const {book,walkBuddies,chooseBuddy}=require('../src/application/buddies.js')
 let value
 globalThis.localStorage={setItem(k,v){value=JSON.parse(v)}}
 const env={benchmark:false}
 connectGame(env,{buddy(){}})
 for(const mode of ['demo','pause','home','over']){
  session.mode=mode
  walkBuddies(800,1)
 }
 session.mode='play'
 env.benchmark=true
 walkBuddies(800,1)
 assert.equal(value,undefined)
 assert.equal(book.meters,0)
 env.benchmark=false
 for(let i=0;i<800;i++)walkBuddies(4,1)
 assert.equal(value.count,1)
 chooseBuddy(book.active)
 assert.equal(value.active,null)
})
