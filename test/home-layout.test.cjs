const {test}=require('node:test')
const assert=require('node:assert/strict')
const {homeLayout}=require('../src/presentation/home-layout.js')

test('home touch targets follow the buttons and respect the coin',()=>{
 for(const [width,hud] of [[760,1],[1422,1],[1731,1.31],[2400,2.1]]){
  const row=homeLayout(width,800,632,hud)
  for(const name of ['friends','village','goals','exit']){
   assert.equal(row.actionAt(row[name],row.y,true),name)
  }
  assert.equal(row.actionAt(row.exit,row.y,false),undefined)
  assert.equal(row.actionAt(width/2,row.y,true),undefined)
  assert.equal(row.actionAt(width-row.header.world*hud,126*hud,false),'world')
  assert.equal(row.actionAt(width-row.header.scores*hud,57*hud,false),'scores')
  assert.equal(row.actionAt(row.header.outfit*hud,126*hud,false),'outfit')
 }
})
