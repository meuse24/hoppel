import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {Linter} from 'eslint'
import js from '@eslint/js'
import globals from 'globals'
import {scripts} from './game-scripts.cjs'

const read=file=>fs.readFileSync(file,'utf8')
const rules={...js.configs.recommended.rules,'no-empty':['error',{allowEmptyCatch:true}],
 'no-unreachable-loop':'error'}
const linter=new Linter()
let errors=0
function check(files,bindings,sourceType='script'){
 // Classic scripts share one scope. Preserve the file and line in diagnostics.
 let code='',start=1
 const offsets=[]
 for(const file of files){
  offsets.push({file,start})
  const source=read(file)
  code+=source+';\n'
  start+=source.split('\n').length
 }
 const messages=linter.verify(code,{languageOptions:{globals:bindings,sourceType},rules})
 for(const {line,column,message,ruleId} of messages){
  const {file,start}=offsets.findLast(o=>o.start<=line)
  console.error(file+':'+(line-start+1)+':'+column,message,ruleId||'parse')
  errors++
 }
}
check(scripts,globals.browser)
// Playwright callbacks reference the game and the two public test hooks.
const browser={...globals.browser,...globals.node,advanceTime:'readonly',render_game_to_text:'readonly'}
for(const v of linter.getSourceCode()?.scopeManager.globalScope.variables||[]){
 if(v.defs.length)browser[v.name]='writable'
}
for(const key of ['dist','z','v','jumps','life','inv','speed','hit','shield','magnet','queued'])browser[key]='writable'
check(['tools/sw-template.js'],{...globals.serviceworker,VERSION:'readonly',FILES:'readonly'})
for(const file of fs.globSync(['tools/*.cjs','test/*.cjs','test/browser/*.cjs'])){
 const usesPage=/^(test\/browser\/|tools\/(icons|og-image|route-preview)\.cjs$)/.test(file.replaceAll('\\','/'))
 const bindings=usesPage?{...browser}:globals.node
 if(usesPage){
  for(const [,key] of read(file).matchAll(/\bwindow\.(\w+)\s*=(?!=)/g))bindings[key]='writable'
 }
 check([file],bindings,'commonjs')
}
for(const file of fs.globSync(['tools/*.mjs','*.config.mjs']))check([file],globals.node,'module')
console.log('ESLint:',errors,'errors')
const local=join(process.env.LOCALAPPDATA||'','Programs','php-8.4','php.exe')
const php=process.env.PHP_BINARY||(process.platform==='win32'&&fs.existsSync(local)?local:'php')
const result=spawnSync(php,['-n','-l','highscores.php'],{stdio:'inherit'})
if(result.error)console.error('PHP CLI unavailable. Install PHP or set PHP_BINARY.',result.error.message)
if(errors||result.status!==0)process.exitCode=1
