import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {Linter} from 'eslint'
import js from '@eslint/js'
import globals from 'globals'
import {bundle} from './game-scripts.cjs'

const read=file=>fs.readFileSync(file,'utf8')
const rules={...js.configs.recommended.rules,'no-empty':['error',{allowEmptyCatch:true}],
 'no-unreachable-loop':'error'}
const linter=new Linter()
let errors=0
function check(files,bindings,sourceType='script'){
 const [file]=files,code=read(file)
 const messages=linter.verify(code,{languageOptions:{globals:bindings,sourceType},rules})
 for(const {line,column,message,ruleId} of messages){
  console.error(file+':'+(line)+':'+column,message,ruleId||'parse')
  errors++
 }
}
for(const file of fs.globSync('src/**/*.js'))check([file],globals.browser,'module')
// Playwright callbacks reference the game and the two public test hooks.
const browser={...globals.browser,...globals.node,advanceTime:'readonly',render_game_to_text:'readonly'}
linter.verify(await bundle(true),{languageOptions:{sourceType:'script'}})
for(const v of linter.getSourceCode().scopeManager.globalScope.variables){
 if(v.defs.length)browser[v.name]='writable'
}
const aliases='dist z v jumps life inv speed hit shield magnet queued mode t points count items lands deadAt credit idleTime toastTime settings row fullError lockState entering displayPointer coinPointer unlocked music showFPS starsOn petalsOn snowLevel mute ctx fps frameCount sample lastRun submission useLocal hudKey scoreImage scoreValue lastSkyX'
for(const key of aliases.split(' '))browser[key]='writable'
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
