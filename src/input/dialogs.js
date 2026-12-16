import {journal} from '../application/goals.js'
import {ui} from '../infrastructure/preferences.js'
import {updating} from '../infrastructure/pwa.js'
import {board,nameField} from '../infrastructure/scores.js'
import {portrait} from '../presentation/core.js'
import {album,openAlbum} from '../presentation/buddies.js'
import {guide,guideKey} from '../presentation/guide.js'
import {wardrobe} from '../presentation/wardrobe.js'
import {openVillage,villageDialog} from '../presentation/village.js'

const dialogs=[
 {element:villageDialog,shortcut:'KeyV',open:openVillage},
 {element:album,shortcut:'KeyA',open:openAlbum},
 {element:wardrobe},
 {element:guide,handle:guideKey}
]
function activeDialog(){
 return dialogs.find(dialog=>dialog.element.open)
}
function handleDialogKey(event){
 const dialog=activeDialog()
 if(!dialog)return false
 if(dialog.handle)dialog.handle(event)
 else if(dialog.shortcut&&dialog.shortcut===event.code)dialog.element.close()
 return true
}
function openHomeDialog(key){
 const dialog=dialogs.find(item=>item.open&&item.shortcut===key)
 if(!dialog)return false
 dialog.open()
 return true
}
function simulationBlocked(){
 return updating||!!activeDialog()||journal||portrait()||board||ui.settings||document.activeElement===nameField
}

export {activeDialog,handleDialogKey,openHomeDialog,simulationBlocked}
