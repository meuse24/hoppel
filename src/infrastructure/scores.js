import {score,scoreState,session} from '../application/session.js'

// High scores on this device and the shared online list.
const nameField=document.querySelector('#playerName')
let best=0
try{best=+localStorage.popBest2||0}catch{}
let scores=[],board=false,boardOpenedAt=0,playerName='',stored=true
const webScores=location.protocol==='https:'||location.protocol==='http:'
let online=null,requestId=0
function nextTable(){
 if(online!==null)scoreState.useLocal=!scoreState.useLocal
}
const validName=/^[\p{L}\p{M}\p{N} ._-]{1,10}$/u
function validOnlineScore(row){
 return typeof row?.name==='string'&&validName.test(row.name)&&row.name.trim()!==''&&
  Number.isInteger(row.points)&&row.points>0&&row.points<=9999999&&
  Number.isInteger(row.berries)&&row.berries>=0&&row.berries<=row.points/10
}
async function scoreRequest(entry){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),7000)
 try{
  const response=await fetch('./highscores.php',{
   cache:'no-store',signal:controller.signal,
   ...(entry?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry)}:{})
  })
  if(response.status===429)throw new Error('Rate limited',{cause:429})
  if(!response.ok)throw Error('Score service unavailable')
  const result=await response.json()
  if(!Array.isArray(result?.scores)||result.scores.length>10||!result.scores.every(validOnlineScore))throw Error('Invalid scores')
  if(entry&&result.rank!==null&&(!Number.isInteger(result.rank)||result.rank<1||result.rank>10))throw Error('Invalid rank')
  return result
 }finally{clearTimeout(timer)}
}
async function refreshScores(){
 if(!navigator.onLine){requestId++;online=null;return}
 if(!webScores||scoreState.submission?.sending)return
 const id=++requestId
 try{
  const data=await scoreRequest()
  if(id===requestId)online=data.scores
 }catch{if(id===requestId)online=null}
}
async function publishScore(){
 const run=scoreState.submission
 if(!run||run.sending||run.done)return
 nameField.blur()
 const name=playerName||'Player'
 if(!validName.test(name)){
  run.status='Use letters or numbers';return
 }
 run.sending=true;run.status='Saving...';session.idleTime=0
 const id=++requestId
 try{
  const result=await scoreRequest({...run.entry,name})
  if(id===requestId){online=result.scores;scoreState.useLocal=false}
  run.done=true
  if(scoreState.submission===run)session.idleTime=0
  run.status=result.rank?'Online rank '+result.rank:'Outside top 10'
 }catch(error){run.status=error.cause===429?'Try in 1 min':'Retry post'}
 finally{run.sending=false}
}
function saveScores(){
 try{
  localStorage.popScores2=JSON.stringify(scores)
  localStorage.popBest2=best
  localStorage.popName=playerName
  stored=true
 }catch{stored=false}
}
try{
 playerName=(localStorage.popName||'').slice(0,10)
 const saved=JSON.parse(localStorage.popScores2||'[]')
 if(Array.isArray(saved)){
  for(const row of saved){
   if(!Number.isSafeInteger(row?.points)||row.points<1||typeof row.name!=='string')continue
   const berries=Number.isSafeInteger(row.berries)&&row.berries>=0?row.berries:null
   scores.push({points:row.points,name:row.name.slice(0,10)||'Player',berries})
  }
 }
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
 if(webScores&&navigator.onLine&&globalThis.crypto?.getRandomValues){
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  scoreState.submission={entry:{id,points:score(),berries:session.count},status:'Post score'}
 }
 scoreState.lastRun={name:playerName||'Player',points:score(),berries:session.count}
 scores.push(scoreState.lastRun)
 sortScores()
 if(!scores.includes(scoreState.lastRun))scoreState.lastRun=null
 nameField.value=playerName
 saveScores()
}
nameField.onfocus=()=>nameField.select()
nameField.oninput=()=>{
 if(!scoreState.lastRun&&!scoreState.submission)return
 playerName=nameField.value.trim()
 if(scoreState.lastRun)scoreState.lastRun.name=playerName||'Player'
 session.idleTime=0;saveScores()
}
nameField.onblur=()=>{session.idleTime=0}
function showScores(){
 nameField.blur()
 board=!board;session.idleTime=0
 if(board){boardOpenedAt=performance.now();scoreState.useLocal=false;refreshScores()}
}

export {addScore,best,board,boardOpenedAt,nameField,nextTable,online,publishScore,refreshScores,scores,showScores,stored}
