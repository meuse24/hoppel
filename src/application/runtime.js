// The browser and headless tests supply the same synchronous ports.
let runtime,feedback
function connectGame(environment,effects){
 runtime=environment
 feedback=effects
}

export {connectGame,feedback,runtime}
