// Browser storage for outfit progress. Keep the keys used by existing saves.
const outfitStore={
 load(){
  let total=0,outfit=0,owned=[0]
  try{
   total=Math.max(0,parseInt(localStorage.popTotal)||0)
   outfit=Math.max(0,parseInt(localStorage.popLook)||0)
   // Preserve earned colours from the old pickup-only progression.
   const saved=localStorage.popOutfits
   if(saved===undefined){
    const thresholds=[0,30,90,180,350]
    owned=thresholds.map((_,i)=>i).filter(i=>total>=thresholds[i])
   }
   else{
    const ids=JSON.parse(saved)
    if(Array.isArray(ids))owned.push(...ids)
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
