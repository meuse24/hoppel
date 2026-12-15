// High scores on this device and the shared online list.
const nameField=document.querySelector('#playerName')
let scores=[],board=false,lastRun=null,playerName='',stored=true
const webScores=location.protocol==='https:'||location.protocol==='http:'
let online=null,useLocal=false,submission=null,requestId=0
function nextTable(){
 if(online!==null)useLocal=!useLocal
}
async function scoreRequest(entry){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),7000)
 try{
  const response=await fetch('./highscores.php',{
   cache:'no-store',signal:controller.signal,
   ...(entry?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry)}:{})
  })
  if(!response.ok)throw Error('Score service unavailable')
  const result=await response.json()
  if(!Array.isArray(result.scores))throw Error('Invalid scores')
  return result
 }finally{clearTimeout(timer)}
}
async function refreshScores(){
 if(!navigator.onLine){online=null;return}
 if(!webScores||submission?.sending)return
 const id=++requestId
 try{
  const data=await scoreRequest()
  if(id===requestId)online=data.scores
 }catch{if(id===requestId)online=null}
}
async function publishScore(){
 const run=submission
 if(!run||run.sending||run.done)return
 nameField.blur()
 const name=playerName||'Player'
 if(!/^[\p{L}\p{M}\p{N} ._-]{1,10}$/u.test(name)){
  run.status='Use letters or numbers';return
 }
 run.sending=true;run.status='Saving...';idleTime=0
 const id=++requestId
 try{
  const result=await scoreRequest({...run.entry,name})
  if(id===requestId){online=result.scores;useLocal=false}
  run.done=true
  if(submission===run)idleTime=0
  run.status=result.rank?'Online rank '+result.rank:'Outside top 10'
 }catch{run.status='Retry post'}
 finally{run.sending=false}
}
function saveScores(){
 try{
  localStorage.popScores2=JSON.stringify(scores)
  localStorage.popBest2=best
  localStorage.popName=playerName
 }catch{stored=false}
}
try{
 const saved=JSON.parse(localStorage.popScores2||'[]')
 playerName=(localStorage.popName||'').slice(0,10)
 if(Array.isArray(saved))scores=saved.filter(r=>r&&Number.isSafeInteger(r.points)&&r.points>0&&typeof r.name==='string')
}catch{}
function sortScores(){
 scores.sort((a,b)=>b.points-a.points)
 scores.length=Math.min(10,scores.length)
 best=scores[0]?.points||0
}
if(Number.isSafeInteger(best)&&best>0&&!scores.some(r=>r.points>=best)){
 scores.push({points:best,name:'Player',berries:null})
}
sortScores()
function addScore(){
 if(webScores&&navigator.onLine){
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  submission={entry:{id,points:score(),berries:count},status:'Post score'}
 }
 lastRun={name:playerName||'Player',points:score(),berries:count}
 scores.push(lastRun)
 sortScores()
 if(!scores.includes(lastRun))lastRun=null
 nameField.value=playerName
 saveScores()
}
nameField.onfocus=()=>nameField.select()
nameField.oninput=()=>{
 if(!lastRun&&!submission)return
 playerName=nameField.value.trim()
 if(lastRun)lastRun.name=playerName||'Player'
 idleTime=0;saveScores()
}
nameField.onblur=()=>{idleTime=0}
function showScores(){
 nameField.blur()
 board=!board;idleTime=0
 if(board){useLocal=false;refreshScores()}
}
