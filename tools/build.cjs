const fs=require('node:fs'),crypto=require('node:crypto')
const js=require('terser'),html=require('html-minifier-terser')
const {assets,sourcePath,releasePaths}=require('./assets.cjs')
const {version:appVersion}=require('../package.json')
async function build(){
 const {page:template,block,bundle,writeDevelopment}=require('./game-scripts.cjs')
 await writeDevelopment()
 const source=await bundle(false)
 const {code}=await js.minify(releasePaths(source),{toplevel:true,compress:{passes:2},format:{comments:false}})
 const id=crypto.createHash('sha256').update(code).digest('hex').slice(0,12)
 const script='./game.js?v='+id
 const markup=releasePaths(template)
  .replace('<link rel="manifest"','<link rel="preload" as="script" href="'+script+'" fetchpriority="high">\n<link rel="manifest"')
  .replace('<h2>Credits</h2>','<h2>Credits · '+appVersion+'</h2>')
  .replace('</head>','<meta name="application-version" content="'+appVersion+'"></head>')
  .replace('</head>','<meta name="release" content="'+id+'"></head>')
  .replace(block,'<script src="'+script+'"></script>')
 const page=await html.minify(markup,{collapseWhitespace:true,removeComments:true,minifyCSS:true,removeRedundantAttributes:true})
 // Link previews (WhatsApp, Open Graph) need absolute URLs in their meta tags.
 const linkPreview=/<meta (?:property|name)=["']?(?:og|twitter):[^>]*>/g
 for(const text of [code,page.replace(linkPreview,'')]){
  if(/(?:https?:|file:)\/\/|[a-z]:\\|(?:src=|url\()["']?\//i.test(text))throw Error('Absolute resource reference')
 }
 fs.mkdirSync('dist',{recursive:true})
 writeCardPage(page)
 fs.writeFileSync('dist/game.js',code)
 fs.writeFileSync('dist/index.html',page)
 for(const asset of assets){
  const from=sourcePath(asset),to='dist/'+asset
  if(asset==='manifest.webmanifest')fs.writeFileSync(to,releasePaths(fs.readFileSync(from,'utf8')))
  else fs.copyFileSync(from,to)
 }
 fs.copyFileSync('assets/OFL.txt','dist/OFL.txt')
 fs.copyFileSync('highscores.php','dist/highscores.php')
 const hash=crypto.createHash('sha256')
 for(const file of ['index.html','game.js',...assets,'../tools/sw-template.js'])hash.update(fs.readFileSync('dist/'+file))
 const version=hash.digest('hex').slice(0,16)
 const files=['index.html','game.js?v='+id,...assets]
 const worker='const VERSION='+JSON.stringify(version)+',FILES='+JSON.stringify(files)+';'+fs.readFileSync('tools/sw-template.js','utf8')
 fs.writeFileSync('dist/sw.js',(await js.minify(worker)).code)
 console.log('Release',id,'JS',Buffer.byteLength(code),'HTML',Buffer.byteLength(page))
}
// Link previews read only static meta tags. The Christmas card link (?card) gets its
// own copy of the page with greetings in the preview, served by .htaccess.
const cardPreview={
 'og:title':'Frohe Weihnachten! 🎄',
 'og:description':'Weihnachtsgrüße von Günther, Daniela und Georg!',
 'og:url':'https://meuse24.info/apps/hoppel/?card',
 'description':'Weihnachtsgrüße von Günther, Daniela und Georg mit einer Weihnachtskarte und dem Spiel m24 Hoppelpop.'
}
function writeCardPage(page){
 let card=page
 for(const [key,value] of Object.entries(cardPreview)){
  const tag=new RegExp('(<meta (?:property|name)="?'+key+'"? content=)("[^"]*"|[^ >]+)')
  if(!tag.test(card))throw Error('Missing meta tag '+key)
  card=card.replace(tag,(all,start)=>start+'"'+value+'"')
 }
 fs.writeFileSync('dist/card.html',card)
 fs.writeFileSync('dist/.htaccess',[
  '# The Christmas card link gets its own link preview. The game is the same page.',
  'RewriteEngine On',
  'RewriteCond %{QUERY_STRING} (^|&)card(=|&|$)',
  'RewriteRule ^(index\\.html)?$ card.html [L]',
  ''
 ].join('\n'))
}
build().catch(e=>{console.error(e.message);process.exitCode=1})
