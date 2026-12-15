// Development only. Keep the existing Playwright controls out of the release.
for(const key of Object.keys(player)){
 Object.defineProperty(globalThis,key,{
  configurable:true,get:()=>player[key],set:value=>{player[key]=value}
 })
}
