function jsonStore(key){
 return {
  load(){
   try{return JSON.parse(localStorage.getItem(key))}catch{return null}
  },
  save(value){
   try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
  }
 }
}
const buddyStore=jsonStore('hoppelBuddies1')
const villageStore=jsonStore('hoppelVillage1')
export {buddyStore,villageStore}
