const {test}=require('node:test')
const assert=require('node:assert/strict')
const {journalStore}=require('../src/infrastructure/journal-store.js')
const {outfitStore}=require('../src/infrastructure/outfit-store.js')
const {levelStore}=require('../src/infrastructure/level-store.js')
const storage={getItem(key){return this[key]}}
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})

test('salvage valid counters without turning invalid days into awards',()=>{
 storage.hoppelJournal=JSON.stringify({
  days:{20261214:{values:{jump:4,land:-1,chain:'7'},perfect:'false'},20260230:{perfect:true},20261215:{perfect:true}},
  badges:{safe:33,land:{},days:1},scarf:-1
 })
 assert.deepEqual(journalStore.load(),{
  days:{20261214:{values:{jump:4},perfect:false},20261215:{values:{},perfect:true}},
  badges:{safe:33,days:1},scarf:0
 })
 storage.hoppelJournal='{'
 assert.deepEqual(journalStore.load(),{days:{},badges:{},scarf:0})
})
test('outfits preserve legacy unlocks and reject invalid counters',()=>{
 storage.popTotal='350'
 assert.equal(outfitStore.load().owned.size,5)
 Object.assign(storage,{popTotal:'350broken',popLook:'1e500',popOutfits:'[1,null,false,-1,2.4]'})
 assert.deepEqual(outfitStore.load(),{total:0,outfit:0,owned:new Set([0,1])})
})
test('recompute stars from valid level records',()=>{
 storage.hoppelLevels=JSON.stringify({highest:4,total:888,stars:{1:2,2:-1,3:3,'9007199254740993':2}})
 assert.deepEqual(levelStore.load(),{highest:4,total:5,stars:{1:2,3:3}})
})
