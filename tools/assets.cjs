// The release is flat. The development page keeps its media under assets/.
const assets=[
 'gate-christmas.webp',
 'gate-velvet.webp',
 'gate-dream.webp',
 'gate-blossom.webp',
 'gate-classic.webp',
 'velvet.webp',
 'velvet-doom.mp3',
 'blossom.webp',
 'dream.webp',
 'blossom.mp3',
 'dream.mp3',
 'winter.webp',
 'welt.webp',
 'fredoka.ttf',
 'sky.mp3',
 'party.mp3',
 'snow.mp3',
 'manifest.webmanifest',
 'apple-touch-icon.png',
 'icon-192.png',
 'icon-512.png',
 'maskable.png',
 'og-christmas.jpg'
]
function sourcePath(name){
 return name==='manifest.webmanifest'?name:'assets/'+name
}
function releasePaths(text){
 return text.replace(/assets\/([a-z0-9.-]+)/g,(path,name)=>assets.includes(name)?name:path)
}
module.exports={assets,sourcePath,releasePaths}
