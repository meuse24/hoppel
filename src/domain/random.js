function generator(seed){
 let state=seed>>>0
 return ()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
}

export {generator}
