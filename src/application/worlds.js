import {levelStore} from '../infrastructure/level-store.js'

// World index is the level to clear. The highest reached level includes Classic.
const levelRecords=levelStore.load()
const worlds=[
 {id:'classic',gate:'assets/gate-classic.webp',name:'Classic',image:'assets/welt.webp',music:'assets/sky.mp3',color:'#c92d69'},
 {id:'christmas',gate:'assets/gate-christmas.webp',name:'Christmas',image:'assets/winter.webp',music:'assets/snow.mp3',color:'#087e71'},
 {id:'dream',gate:'assets/gate-dream.webp',name:'Dreamland',image:'assets/dream.webp',music:'assets/dream.mp3',color:'#6646bf'},
 {id:'blossom',gate:'assets/gate-blossom.webp',name:'Cherry Blossom',image:'assets/blossom.webp',music:'assets/blossom.mp3',color:'#b52f65'},
 {id:'velvet',gate:'assets/gate-velvet.webp',name:'Velvet Doom',image:'assets/velvet.webp',music:'assets/velvet-doom.mp3',color:'#791044'}
]
function worldCount(){return Math.min(levelRecords.highest,worlds.length)}
function worldGoal(){
 const n=worldCount()
 return worlds[n]?'Clear Level '+n+' for '+worlds[n].name:''
}

export {levelRecords,worldCount,worldGoal,worlds}
