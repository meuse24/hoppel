import {player} from '../application/player.js'
import {audio,note} from '../infrastructure/settings.js'
import {pickupEffect} from './collectibles.js'
import {H,W,gold,panel,pink,scale,tiles,white} from './core.js'
import {familyCheer,gateSound,levelChime,levelJingle,worldChime} from './level-audio.js'
import {burst,resetParticles,updateParticles} from './particles.js'
import {updateParty} from './party.js'

let previewOwner
function releasePreview(){
 if(!previewOwner)return
 previewOwner.thumbnail?.close()
 previewOwner.thumbnail=previewOwner.preview=null
 previewOwner=null
}

// Synchronous feedback preserves pickup, particle and sound order within a tick.
const browserFeedback={
 buddy(kind){
  const notes=kind==='hatch'?[659,784,988,1318]:[784,988]
  notes.forEach((hz,i)=>note(hz,.2,hz,.055,i*.09))
 },
 jump(){
  burst(player.dist,player.z+6,player.jumps===2?gold:white)
  note(player.jumps===1?310:510,.21,player.jumps===1?820:1150)
 },
 gameOver(){
  [494,392,262].forEach((a,i)=>note(a,.34,a*.8,.08,i*.13))
 },
 cloudBreak(x,y){
  burst(x,y,white)
 },
 stomp(item){
  burst(item.x,item.y+26,gold)
  note(490,.17,160)
 },
 block(){
  burst(player.dist,player.z+45,'#49e5ff',18)
  note(850,.25,220)
 },
 hit(){
  burst(player.dist,player.z,pink)
  note(245,.32,55,.09,0,'triangle')
 },
 ride(){
  note(392,.38,784,.05)
  note(659,.32,988,.04,.22)
 },
 landed(){
  burst(player.dist,8,white,6)
 },
 land(height){
  burst(player.dist,height,white,5)
  note(154,.08,80,.035)
 },
 powerUp(item){
  burst(item.x,item.y,white,16)
  note(620,.26,1240)
  note(930,.22,1480,.06,.12)
 },
 pad(){
  burst(player.dist,player.z,pink)
  note(190,.32,1150)
 },
 friend(a,count){
  burst(a.x,a.y,'#ffadd8',10)
  note(680+count*80,.12,1150)
  note(1020,.14,1480,.04,.09)
 },
 kiss(){
  burst(player.dist,30,pink,16)
  note(784,.19,988)
  note(1175,.3,1568,.07,.11)
 },
 lakeExit(){
  burst(player.dist,-.65*player.z-42,'#94faff',16)
  note(1047,.25,1568,.04)
 },
 crystal(gem,count){
  note(920+55*(count%6),.17,1420,.04)
  burst(player.dist,-.65*gem.y,'#84ffff',5)
 },
 bonus(){
  burst(player.dist,player.z+64,gold,14)
  note(784,.18,784,.06,.05);note(1047,.28,1047,.07,.17)
 },
 outfit(){
  audio();note(740,.15,990)
 },
 levelStart(){
  releasePreview()
  tiles.delete('finish')
 },
 updateParty,
 resetParticles,
 updateParticles,
 prepareWorldPreview,
 gateSound,
 familyCheer,
 worldChime,
 levelChime,
 levelJingle,
 pickupEffect
}

async function prepareWorldPreview(f,world){
 releasePreview()
 previewOwner=f
 const image=new Image()
 image.decoding='async'
 image.src=world.image
 f.preview=image
 try{
  await image.decode()
  if(previewOwner!==f)return
  // Keep the animated texture close to its display size, even on high-DPI phones.
  const width=Math.ceil(508*Math.min(panel,W/574,H/735)*scale*1.1)
  const bitmap=await createImageBitmap(image,{resizeWidth:width,resizeQuality:'medium'})
  if(previewOwner!==f){bitmap.close();return}
  f.thumbnail=bitmap
  f.preview=null
 }catch{
  // Older browsers can still draw the original. Offline, the mascot stands alone.
 }
}

export {browserFeedback}
