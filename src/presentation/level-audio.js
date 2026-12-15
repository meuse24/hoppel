import {gentle,prefs} from '../infrastructure/preferences.js'
import {note} from '../infrastructure/settings.js'
import {benchmark,blossom,dream,velvet,winter} from './core.js'

// Short synthesized accents share the game's mute switch and audio context.
function familyCheer(count){
 if(benchmark||prefs.mute)return
 // One voice per child, then Mum answers and everyone jumps together.
 const voices=count===3?[523,784,1319]:[523,659,784,1047,1319]
 voices.forEach((hz,i)=>note(hz,.14,hz*1.35,.04,i*.48/(count-1)))
 note(392,.31,784,.055,.65,'triangle')
 for(const hz of [523,659,784,1047])note(hz,.52,hz,.024,1.22)
}
function worldChime(){
 if(prefs.mute||benchmark)return
 const notes=[659,988,1319,1568]
 notes.forEach((hz,i)=>note(hz,i===3?.48:.19,hz,.037,i*.08))
}
function gateSound(){
 if(benchmark||prefs.mute)return
 if(!gentle&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(24)
 note(392,.23,784,.045)
}
function levelChime(index){
 if(benchmark)return
 const f=[392,440,494,523,587,659,784,988][index]
 note(f,.17,f,.045,0,blossom?'triangle':'sine')
}
function levelJingle(){
 if(benchmark)return
 const riff=velvet?[147,147,175,220,294]:dream?[392,494,587,740,988]:
  blossom?[440,494,554,659,740]:winter?[784,988,1175,988,1568]:[523,659,784,1047,1319]
 riff.forEach((f,i)=>{
  const d=i===4?.42:.18
  note(f,d,velvet?f*.97:f,velvet?.027:.05,i*.078,velvet?'sawtooth':blossom?'triangle':'sine')
  if(velvet||winter||dream)note(f*(velvet?1.5:2),d*1.25, f*(velvet?1.5:2),.016,i*.078)
 })
}

export {familyCheer,gateSound,levelChime,levelJingle,worldChime}
