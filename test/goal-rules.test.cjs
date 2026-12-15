const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const source=name=>fs.readFileSync('src/'+name+'.js','utf8')
const domain=source('random')+'\n'+source('goal-rules')
const rules=vm.runInNewContext(domain+'\ngoalRules')
const key='20260201'
const goals=rules.goalsFor(key)

test('local dates preserve the original goal draws across leap day and New Year',()=>{
 for(const [date,expected] of [
  ['20240229','jump,land,chain'],
  ['20260201','jump,stomp,chain'],
  ['20261213','jump,land,safe'],
  ['20261231','berries,land,safe'],
  ['20270101','jump,land,chain']
 ]){
  const local=new Date(+date.slice(0,4),+date.slice(4,6)-1,+date.slice(6),0,1)
  assert.equal(rules.localDay(local),date)
  assert.equal(rules.goalsFor(date).map(([id])=>id).join(','),expected)
 }
})

test('the closest unfinished goal uses relative progress and stable ties',()=>{
 assert.equal(rules.closestGoal(goals,{jump:20,stomp:3})[0],'stomp')
 assert.equal(rules.closestGoal(goals,{jump:24,stomp:3})[0],'jump')
 assert.equal(rules.closestGoal(goals,{jump:41,stomp:5,chain:9})[0],'chain')
 assert.equal(rules.closestGoal(goals,{jump:41,stomp:5,chain:10}),null)
})

test('only cloud landings count and unrelated events leave the journal alone',()=>{
 const progress={days:{[key]:{values:{},perfect:false}},badges:{}}
 for(const type of ['damage','land','end']){
  assert.equal(rules.record(progress,key,goals,{type}),null)
 }
 const result=rules.record(progress,key,goals,{type:'land',onCloud:true})
 assert.equal(result.day.values.land,1)
 assert.equal(result.badges.land,1)
 assert.deepEqual(progress.days[key].values,{})
 assert.deepEqual(progress.badges,{})
})

test('a perfect day counts exactly once and unlocks the final scarf',()=>{
 const progress={
  days:{20260130:{perfect:true},20260131:{perfect:true},
   [key]:{values:{jump:39,stomp:5,chain:10},perfect:false}},
  badges:{safe:60,fever:1,land:30,berries:75,stomp:15,days:2}
 }
 assert.equal(rules.scarfCount(progress),7)
 for(const first of [true,false]){
  const result=rules.record(progress,key,goals,{type:'jump'})
  assert.equal(result.justCompleted,first)
  assert.equal(result.badges.days,3)
  progress.days[key]=result.day
  progress.badges=result.badges
  assert.equal(rules.scarfCount(progress),8)
 }
})

function journal(storage,now){
 const context=vm.createContext({
  localStorage:storage,mode:'play',count:0,run:{day:key,safe:60,dailySafe:59},
  Date:class extends Date{constructor(){super(now.value)}},
  reward:()=>{context.rewards++},rewards:0
 })
 vm.runInContext([domain,source('journal-store'),source('goals')].join('\n'),context)
 return code=>vm.runInContext(code,context)
}

test('midnight separates the daily timer from the ongoing safe run',()=>{
 const now={value:new Date(2026,1,1,23,59,59)}
 const read=journal({},now)
 read("journalEvent('second')")
 now.value=new Date(2026,1,2)
 read("journalEvent('second')")
 assert.equal(read('dayKey'),'20260202')
 assert.equal(read('day.values.safe'),0)
 assert.equal(read('progress.badges.safe'),60)
 assert.equal(read('progress.days[run.day].values.safe'),0)
 assert.equal(read('progress.days[20260201].values.safe'),59)
})

test('existing journal saves survive reload and only reward the first completion',()=>{
 const now={value:new Date(2026,1,1)}
 const storage={hoppelJournal:JSON.stringify({
  days:{[key]:{values:{jump:39,stomp:5,chain:10},perfect:false}},
  badges:{fever:1},scarf:1
 })}
 const read=journal(storage,now)
 read("journalEvent('jump');journalEvent('jump')")
 assert.equal(read('rewards'),1)
 const reload=journal(storage,now)
 assert.equal(reload('progress.scarf'),1)
 assert.equal(reload('day.values.jump'),41)
 reload("journalEvent('jump')")
 assert.equal(reload('rewards'),0)
 assert.equal(reload('goalRules.completedDays(progress.days)'),1)
})

test('damaged or blocked storage permits in-memory play and demo writes nothing',()=>{
 const blocked=()=>{throw Error('Storage unavailable')}
 for(const storage of [
  {hoppelJournal:'{'},new Proxy({},{get:blocked,set:blocked}),
  {hoppelJournal:'{"days":{"20260201":null},"badges":{},"scarf":300}'}
 ]){
  const read=journal(storage,{value:new Date(2026,1,1)})
  assert.equal(read('progress.scarf'),0)
  read("journalEvent('jump');mode='demo';journalEvent('jump')")
  assert.equal(read('day.values.jump'),1)
 }
})
