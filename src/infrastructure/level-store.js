const levelStore=(()=>{
 const key='hoppelLevels'
 function load(){
  const records={highest:1,stars:{}}
  try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(Number.isSafeInteger(saved?.highest)&&saved.highest>0)records.highest=saved.highest
   for(const [id,n] of Object.entries(saved?.stars??{})){
    if(Number.isSafeInteger(Number(id))&&/^[1-9]\d*$/.test(id)&&[1,2,3].includes(n))records.stars[id]=n
   }
  }catch{}
  records.total=Object.values(records.stars).reduce((sum,n)=>sum+n,0)
  return records
 }
 function finish(records,number,stars){
  records.highest=Math.max(records.highest,number+1)
  const previous=records.stars[number]||0
  records.stars[number]=Math.max(previous,stars)
  records.total+=records.stars[number]-previous
  try{localStorage.setItem(key,JSON.stringify(records))}catch{}
 }
 return {load,finish}
})()

export {levelStore}
