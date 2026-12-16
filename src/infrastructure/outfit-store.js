// Browser storage for outfit progress. Keep the keys used by existing saves.
function counter(text){
 const n=Number(text)
 return Number.isSafeInteger(n)&&n>=0?n:0
}
const outfitStore={
 load(){
  let total=0,outfit=0,owned=[0]
  try{
   total=counter(localStorage.popTotal)
   outfit=counter(localStorage.popLook)
   // Preserve earned colours from the old pickup-only progression.
   const saved=localStorage.popOutfits
   if(saved===undefined){
    const thresholds=[0,30,90,180,350]
    owned=thresholds.map((_,i)=>i).filter(i=>total>=thresholds[i])
   }
   else{
    const ids=JSON.parse(saved)
    if(Array.isArray(ids))for(const id of ids)if(Number.isSafeInteger(id)&&id>=0)owned.push(id)
   }
  }catch{}
  return {total,outfit,owned:new Set(owned)}
 },
 save(total,outfit,owned){
  try{
   const ids=JSON.stringify([...owned])
   if(localStorage.popOutfits!==ids)localStorage.popOutfits=ids
   localStorage.popTotal=total
   if(Number(localStorage.popLook)!==outfit)localStorage.popLook=outfit
   return true
  }catch{return false}
 }
}

export {outfitStore}
