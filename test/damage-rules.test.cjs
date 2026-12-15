const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const rules=vm.runInNewContext(fs.readFileSync('src/damage-rules.js','utf8')+'\n;damageRules')

test('only a descending contact from above can stomp, even during protection',()=>{
 const {contact}=rules
 assert.equal(contact('bird',100,118,-1,1,true).type,'stomp')
 assert.equal(contact('bird',100,117,-1,1,true).type,'ignore')
 assert.equal(contact('bird',100,118,0,0,true).type,'block')
 assert.equal(contact('spike',0,50,-1,0,false).type,'hit')
})

test('rescue picks a safe bank even when already below the next platform',()=>{
 const lands=[[0,100],[240,650],[800,1400]]
 for(const [x,target] of [[120,324],[310,374],[600,884]]){
  const ride=Object.freeze(rules.startRide(2,-131,x,lands))
  assert.equal(ride.to,target)
  const normal=rules.advanceRide(ride,.475,632,false,2)
  const gentle=rules.advanceRide(ride,.475,632,true,2)
  assert.equal(normal.transition,'fly')
  assert.ok(gentle.z<normal.z)
  assert.equal(gentle.x,normal.x)
  const end=rules.advanceRide(ride,.95,632,false,2)
  assert.equal(end.transition,'land')
  assert.equal(end.x,target)
  assert.equal(end.z,0)
  assert.equal(end.protection,1.05)
  assert.equal(end.chargeHeart,true)
 }
})

test('farewell exits above the viewport and only charges an outstanding heart',()=>{
 for(const life of [0,1]){
  const ride=Object.freeze(rules.startRide(life,0,200,[]))
  assert.equal(rules.advanceRide(ride,1.79,632,false,life).transition,'fly')
  const end=rules.advanceRide(ride,1.8,900,false,life)
  assert.equal(end.transition,'end')
  assert.equal(end.z,980)
  assert.equal(end.chargeHeart,life===1)
 }
})
