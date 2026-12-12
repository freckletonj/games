import {begin,step} from './engine.js'
import {render} from './view.js'

const game=begin()
game.mode="choose"
const held=new Set(), pressed=new Set(), released=new Set()
window.onkeydown=e=>{
  if(e.repeat) return
  held.add(e.code)
  pressed.add(e.code)
}
window.onkeyup=e=>{held.delete(e.code);released.add(e.code)}
window.onblur=()=>{ held.clear(); pressed.clear(); released.clear() }
function controls(left,right,up,down,jump,form,act,orb,back){
  return {
    pick:pressed.has(right)-pressed.has(left),
    run:held.has(left==="KeyA"?"ShiftLeft":"Slash"),
    choose:pressed.has("KeyC"),turn:held.has("KeyE")-held.has("KeyQ"),
    dx:held.has(right)-held.has(left),dy:held.has(down)-held.has(up),
    jump:pressed.has(jump),released:released.has(jump) && !held.has(jump),form:pressed.has(form),act:pressed.has(act),
    orb:pressed.has(orb),back:pressed.has(back),
    press:[left,right,up,down,jump,form].some(k=>pressed.has(k))
  }
}
let last=performance.now(),acc=0
function loop(now){
  acc+=Math.min(now-last,100)*.06
  last=now
  while(acc>=1){
    step(game,controls('KeyA','KeyD','KeyW','KeyS','Space','KeyT','KeyF','KeyG','Escape'),
      controls('ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','ShiftRight'))
    pressed.clear(); released.clear()
    acc--
  }
  render(game)
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
