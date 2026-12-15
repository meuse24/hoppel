import {goalRules} from '../domain/goal-rules.js'
import {journalStore} from '../infrastructure/journal-store.js'
import {reward} from './rewards.js'
import {run,session} from './session.js'

// Connect the local clock, game events and journal storage to the goal rules.
let journal=false,dayKey='',day,goals
const progress=journalStore.load()
if(progress.scarf>=goalRules.scarfCount(progress))progress.scarf=0

function storeProgress(){journalStore.save(progress)}
function awardCount(){return goalRules.awardCount(progress.badges)}

function calendar(date=new Date()){
 const key=goalRules.localDay(date)
 if(key===dayKey)return
 dayKey=key
 day=progress.days[key]??={values:{},perfect:false}
 goals=goalRules.goalsFor(key)
}
calendar()

function syncRunDay(currentRun){
 if(currentRun.day===dayKey)return
 currentRun.day=dayKey
 currentRun.dailySafe=0
}

function journalEvent(type,obj,date){
 if(session.mode!=='play')return
 calendar(date)
 syncRunDay(run)
 const result=goalRules.record(progress,dayKey,goals,{
  type,onCloud:!!obj,chain:run.chain,count:session.count,fever:run.fever,
  safe:run.safe,dailySafe:run.dailySafe
 })
 if(!result)return
 day=progress.days[dayKey]=result.day
 progress.badges=result.badges
 if(result.justCompleted)reward('Perfect day!')
 storeProgress()
}

function changeScarf(){
 progress.scarf=(progress.scarf+1)%goalRules.scarfCount(progress)
 storeProgress()
}
function openJournal(){
 calendar();journal=!journal;session.idleTime=0
}

export {awardCount,calendar,changeScarf,day,dayKey,goals,journal,journalEvent,openJournal,progress,syncRunDay}
