const ui={settings:false,row:0,fullError:false,lockState:'idle',entering:false,displayPointer:null,coinPointer:null,unlocked:false}
const prefs={music:true,showFPS:false,starsOn:true,petalsOn:true,snowLevel:0,mute:false,ctx:null}
const stats={fps:0,frameCount:0,sample:performance.now()}
let gentle=matchMedia("(prefers-reduced-motion: reduce)").matches

export {gentle,prefs,stats,ui}
