// The saved format and key are shared with previous releases.
const journalStore={
 load(){
  const progress={days:{},badges:{},scarf:0}
  try{
   const saved=JSON.parse(localStorage.hoppelJournal)
   if(saved?.days&&saved.badges){
    for(const [key,day] of Object.entries(saved.days)){
     if(day?.values&&typeof day.values==='object'){
      progress.days[key]={values:day.values,perfect:!!day.perfect}
     }
    }
    if(typeof saved.badges==='object')progress.badges=saved.badges
    if(Number.isInteger(saved.scarf)&&saved.scarf>=0)progress.scarf=saved.scarf
   }
  }catch{}
  return progress
 },
 save(progress){
  try{localStorage.hoppelJournal=JSON.stringify(progress)}catch{}
 }
}

export {journalStore}
