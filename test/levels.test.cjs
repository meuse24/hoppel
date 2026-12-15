const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
function rules(localStorage){
 const source=['rules','rewards','store'].map(n=>fs.readFileSync('src/level-'+n+'.js','utf8')).join('\n')
 return vm.runInNewContext(source+'\n;({levelRules,levelReward,levelStore})',{localStorage})
}
test('levels are continuous with bounded speed and repeatable endless stages',()=>{
 const {levelRules:r}=rules()
 let x=0,speed=330
 for(let i=1;i<=100;i++){
  const l=r.create(i,x)
  assert.equal(r.speed(l,x),speed)
  assert.equal(r.fraction(l,x),0)
  assert.equal(r.fraction(l,l.finish),1)
  assert.equal(l.name==='Endless',i>10)
  x=l.finish
  speed=r.speed(l,x)
  assert(speed>=l.from&&speed<=580)
 }
})
test('stars require 60 percent and a clean run, including after healing',()=>{
 const {levelReward}=rules()
 const stats={berries:42,available:70,damage:0,combo:25}
 const b=levelReward(stats,3)
 assert.equal(b.total,1120)
 assert.equal(b.stars,3)
 assert.equal(levelReward({...stats,damage:1},3).stars,2)
 assert.equal(levelReward({...stats,berries:41},3).stars,1)
 assert.equal(levelReward({...stats,damage:1},3).perfect,0)
})
test('both introductions precede the regular rotation and full teams earn the bonus',()=>{
 const {levelRules:r,levelReward}=rules()
 const stages=Array.from({length:16},(_,i)=>r.create(i+1,0))
 assert.deepEqual(stages.slice(0,4).map(l=>l.friendGoal),[0,3,5,5])
 assert.deepEqual(stages.filter(l=>l.lake).map(l=>l.number),[3,5,8,10,13,15])
 for(const [number,friends,expected] of [[1,0,0],[2,2,200],[2,3,800],[3,3,300],[3,5,1000]]){
  const b=levelReward({...stages[number-1],friends,berries:0,available:10,damage:0,combo:0},3)
  assert.equal(b.family,expected)
 }
})
test('all five friends earn the regular family bonus and stars stay independent',()=>{
 const {levelReward}=rules()
 for(const friends of [0,1,4,5]){
  const b=levelReward({berries:0,available:10,damage:1,combo:0,friends},2)
  assert.equal(b.family,friends===5?1000:100*friends)
  assert.equal(b.total,100+b.family)
  assert.equal(b.stars,1)
 }
})
test('best stars survive weaker runs, corrupt or blocked storage is safe',()=>{
 let data='malformed'
 for(const storage of [{getItem:()=>data,setItem:(_,s)=>data=s},undefined]){
  const {levelStore:s}=rules(storage)
  const records=s.load()
  s.finish(records,2,3);s.finish(records,2,1);s.finish(records,1,1)
  const next=storage?s.load():records
  assert.equal(next.highest,3)
  assert.equal(next.stars[2],3)
  assert.equal(next.total,4)
 }
})
