const fs=require('node:fs')
const {rollup}=require('rollup')
const page=fs.readFileSync('index.html','utf8')
const block='<script src="game.dev.js"></script>'
if(page.split(block).length!==2)throw Error('Expected one development entry in index.html')

// Classic output keeps file:// usable. Only development includes test controls.
async function bundle(development){
 const build=await rollup({
  input:development?'src/debug.js':'src/main.js',
  preserveEntrySignatures:false,
  treeshake:!development,
  onwarn(warning){throw Error(warning.message)}
 })
 try{
  const {output}=await build.generate({format:development?'es':'iife'})
  if(output.length!==1||output[0].exports.length)throw Error('Expected a standalone game')
  return output[0].code
 }finally{await build.close()}
}

async function writeDevelopment(){
 fs.writeFileSync('game.dev.js',await bundle(true))
}
if(require.main===module)writeDevelopment()
module.exports={page,block,bundle,writeDevelopment}
