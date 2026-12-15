const http=require('http'),fs=require('fs')
const {scripts}=require('./game-scripts.cjs')
const {assets,sourcePath}=require('./assets.cjs')
const types={'index.html':'text/html; charset=utf-8'}
const mime={webp:'image/webp',mp3:'audio/mpeg',ttf:'font/ttf',png:'image/png',webmanifest:'application/manifest+json'}
for(const script of scripts)types[script]='text/javascript'
for(const name of assets)types[sourcePath(name)]=mime[name.split('.').pop()]

module.exports=function serve(port,lifetime){
 http.createServer((req,res)=>{
  const file=req.url.split('?')[0].slice(1)||'index.html'
  if(!Object.hasOwn(types,file)){res.writeHead(404);res.end();return}
  const size=fs.statSync(file).size,start=Number(req.headers.range?.match(/^bytes=(\d+)/)?.[1]||0)
  const headers={'Content-Type':types[file],'Content-Length':size-start,'Accept-Ranges':'bytes'}
  if(req.headers.range)headers['Content-Range']='bytes '+start+'-'+(size-1)+'/'+size
  res.writeHead(req.headers.range?206:200,headers)
  fs.createReadStream(file,{start}).pipe(res)
 }).listen(port,'127.0.0.1')
 setTimeout(()=>process.exit(),lifetime)
}
