const key='hoppelVillage1'
const villageStore={
 load(){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
 },
 save(village){
  try{localStorage.setItem(key,JSON.stringify(village));return true}catch{return false}
 }
}
export {villageStore}
