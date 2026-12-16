// Bottom row in canvas coordinates, header offsets in scaled HUD units.
const header={best:121,scores:278,world:137,outfit:137,top:57,second:126}
function homeLayout(w,h,ground,hud){
 const scale=Math.min(hud,w/880),y=ground+(h-ground)*.33
 const goals=126*scale,friends=w/2-101*scale,village=w/2+101*scale,exit=w-96*scale
 return {
  scale,y,goals,friends,village,exit,header,
  actionAt(x,py,credit){
   if(Math.abs(py-y)<31*hud){
    if(Math.abs(x-friends)<96*scale)return 'friends'
    if(Math.abs(x-village)<96*scale)return 'village'
    if(credit&&x>exit-104*scale)return 'exit'
    if(x<goals+114*scale)return 'goals'
   }
   const right=(w-x)/hud,top=py/hud
   if(Math.abs(right-header.world)<112&&top>=header.second-31&&top<header.second+34)return 'world'
   if(top<header.top+38&&(x<(header.best+103)*hud||Math.abs(right-header.scores)<105))return 'scores'
   if(x<(header.outfit+123)*hud&&top>=header.second-31&&top<header.second+60)return 'outfit'
  }
 }
}
function logoLayout(w,h,hud,time){
 const compact=w/hud<1240&&h<960
 return {x:w/2,y:h*(compact ? .303 : .265)+Math.sin(time*2)*4,scale:Math.min(compact ? .76 : 1,w/990),badgeY:-115}
}
export {homeLayout,logoLayout}
