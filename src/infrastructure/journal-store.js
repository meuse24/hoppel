function counters(data,keys){
 const result={}
 for(const key of keys){
  const n=data?.[key]
  if(Number.isSafeInteger(n)&&n>=0)result[key]=n
 }
 return result
}
function calendarDay(key){
 if(!/^\d{8}$/.test(key))return false
 const iso=key.slice(0,4)+'-'+key.slice(4,6)+'-'+key.slice(6)
 const date=new Date(iso)
 return Number.isFinite(date.getTime())&&date.toISOString().startsWith(iso)
}
// The saved format and key are shared with previous releases.
const journalStore={
 load(){
  const progress={days:{},badges:{},scarf:0}
  try{
   const saved=JSON.parse(localStorage.hoppelJournal)
   for(const [key,day] of Object.entries(saved?.days??{})){
    if(!calendarDay(key)||!day||typeof day!=='object')continue
    const values=counters(day.values,['berries','chain','safe','jump','stomp','land'])
    progress.days[key]={values,perfect:day.perfect===true}
   }
   progress.badges=counters(saved?.badges,['fever','safe','stomp','land','berries','days'])
   if(Number.isSafeInteger(saved?.scarf)&&saved.scarf>=0)progress.scarf=saved.scarf
  }catch{}
  return progress
 },
 save(progress){
  try{localStorage.hoppelJournal=JSON.stringify(progress)}catch{}
 }
}

export {journalStore}
