const key='hoppelBuddies1'
function loadBook(){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function saveBook(book){
 try{localStorage.setItem(key,JSON.stringify(book));return true}catch{return false}
}
export {loadBook,saveBook}
