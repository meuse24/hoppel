import {restoreBuddies,travel,names,crownDistance} from '../domain/buddies.js'
import {buddyStore} from '../infrastructure/progress-store.js'
import {feedback,runtime} from './runtime.js'
import {session} from './session.js'

const book=restoreBuddies(buddyStore.load())
let notice=null,pending=0,saved=true
function flushBook(){
 if(!pending)return
 saved=buddyStore.save(book)
 pending=saved?0:1
}
function chooseBuddy(id){
 if(book.bond[id]==null)return
 book.active=book.active===id?null:id
 pending=1
 flushBook()
}
function resetNotice(){notice=null}
function walkBuddies(dx,seed){
 if(runtime.benchmark||session.mode!=='play'||dx<=0)return
 if(notice&&session.t-notice.start>2.6)notice=null
 if(book.count===names.length&&(book.active===null||book.bond[book.active]>=crownDistance))return
 // Keep the gameplay random sequence untouched.
 const event=travel(book,dx/40,()=>((Math.imul(seed,2654435761)>>>0)/4294967296))
 pending+=dx
 if(event){
  notice={...event,start:session.t}
  feedback.buddy(event.kind)
 }
 if(event||pending>=400)flushBook()
}
export {book,notice,saved,chooseBuddy,walkBuddies,flushBook,resetNotice}
