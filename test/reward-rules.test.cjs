const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

// Execute the same classic script as the game, without DOM or game globals.
const rules=vm.runInNewContext(fs.readFileSync('src/reward-rules.js','utf8')+'\nrewardRules')
const start=Object.freeze({
 combo:rules.emptyCombo,longest:0,count:0,life:3,total:0,earnProgress:true
})
function collect(overrides={}){
 return rules.collectBerry(Object.freeze({...start,...overrides}))
}

test('multiplier steps and score through the first fever',()=>{
 let state=start,points=0
 for(let i=1;i<=30;i++){
  const result=collect(state)
  const expected=i<5?1:i<10?2:i<20?3:i<30?5:8
  assert.equal(result.combo.mult,expected)
  assert.equal(result.multiplierChanged,[5,10,20,30].includes(i))
  assert.equal(result.berryPoints,expected*10)
  assert.equal(result.longest,i)
  assert.equal(result.count,i)
  assert.equal(result.total,i)
  points+=result.berryPoints+(result.bonus?.points??0)
  state={...state,...result}
 }
 assert.equal(points,1120)
 assert.equal(state.combo.remaining,10)
 assert.equal(state.combo.fever,true)
})

test('normal berries refresh the timer, fever berries preserve it',()=>{
 for(const fever of [false,true]){
  const combo=Object.freeze({chain:fever?30:6,mult:fever?8:2,remaining:.4,fever})
  const next=collect({combo,longest:50})
  assert.equal(next.combo.remaining,fever?.4:2.5)
  assert.equal(next.longest,50)
  assert.equal(next.multiplierChanged,false)
  assert.equal(combo.remaining,.4)
 }
})

test('both timers expire on the exact simulation step at 120 Hz',()=>{
 for(const seconds of [2.5,10]){
  let remaining=seconds
  for(let i=1;i<seconds*120;i++)remaining=rules.remainingAfter(remaining,1/120)
  assert.ok(remaining>0)
  assert.equal(rules.remainingAfter(remaining,1/120),0)
 }
})

test('run bonuses and lifetime unlocks can coincide',()=>{
 const result=collect({count:49,total:99,life:2})
 assert.equal(result.unlockedOutfit,1)
 assert.equal(result.bonus.hearts,1)
 assert.equal(result.bonus.points,0)
 const full=collect({count:49,total:349})
 assert.equal(full.unlockedOutfit,-1)
 assert.equal(full.bonus.hearts,0)
 assert.equal(full.bonus.points,100)
 assert.equal(collect({count:25,total:30}).bonus,null)
})

test('only three fixed milestones heal and full hearts convert to points',()=>{
 for(let berry=1;berry<=500;berry++){
  for(const life of [1,2,3]){
   const {bonus}=collect({count:berry-1,life})
   if(berry%25!==0){assert.equal(bonus,null);continue}
   const heals=life<3&&[50,125,225].includes(berry)
   assert.equal(bonus.hearts,heals?1:0)
   assert.equal(bonus.points,heals?0:100)
  }
 }
})

test('only Mint unlocks from pickup totals, exactly at 100',()=>{
 for(let total=0;total<400;total++)assert.equal(collect({total}).unlockedOutfit,total===99?1:-1)
})

test('demo and benchmark score berries without persistent rewards',()=>{
 const result=collect({count:24,total:99,life:1,earnProgress:false})
 assert.equal(result.count,25)
 assert.equal(result.berryPoints,10)
 assert.equal(result.combo.chain,1)
 assert.equal(result.total,99)
 assert.equal(result.bonus,null)
 assert.equal(result.unlockedOutfit,-1)
})
