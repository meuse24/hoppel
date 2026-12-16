const names=['Pipsi','Mochi','Flauschi','Pingu','Lumi','Wölkchen']
const bowDistance=250,crownDistance=750
const bondLevel=m=>m>=crownDistance?2:m>=bowDistance?1:0
const searchDistance=n=>n?100:20
const hatchDistance=n=>n?100+80*n:60
function restoreBuddies(data){
 const bond=names.map((_,i)=>{
  const m=data?.bond?.[i]
  return Number.isFinite(m)&&m>=0?Math.min(m,crownDistance):null
 })
 const count=bond.filter(m=>m!==null).length
 const limit=searchDistance(count)+hatchDistance(count)
 const meters=Number.isFinite(data?.meters)&&data.meters>=0&&data.meters<limit&&count<names.length?data.meters:0
 const active=Number.isInteger(data?.active)&&bond[data.active]!=null?data.active:null
 return {bond,count,meters,active}
}

// One simulation step is less than a metre. Keep fractional overflow across eggs.
function travel(book,meters,random){
 const {active,bond,count}=book
 let event
 if(active!==null){
  const before=bondLevel(bond[active])
  bond[active]=Math.min(crownDistance,bond[active]+meters)
  if(before!==bondLevel(bond[active]))event={kind:'bond',id:active}
 }
 if(count===names.length)return event
 const search=searchDistance(count),goal=search+hatchDistance(count)
 const seeking=book.meters<search
 book.meters+=meters
 if(Math.abs(book.meters-search)<1e-8)book.meters=search
 if(book.meters+1e-8>=goal){
  const unseen=names.map((_,i)=>i).filter(i=>bond[i]===null)
  const id=unseen[Math.floor(random()*unseen.length)]
  bond[id]=0
  book.count++
  book.meters=book.count===names.length?0:Math.max(0,book.meters-goal)
  if(!count)book.active=id
  return {kind:'hatch',id}
 }
 return seeking&&book.meters>=search?{kind:'egg'}:event
}
export {names,bowDistance,crownDistance,bondLevel,searchDistance,hatchDistance,restoreBuddies,travel}
