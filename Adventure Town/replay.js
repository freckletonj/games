// Exercise the actual embedded module, image decoding, key handlers and render loop.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas')
const canvas=createCanvas(960,540)
const html=readFileSync('dist/'+(process.argv[2]||'adventure-town')+'.html','utf8')
const source=html.split('<script type="module">')[1].split('</script>')[0]
const window={}
let frame
const AsyncFunction=(async()=>{}).constructor
const play=new AsyncFunction('Image','document','window','requestAnimationFrame','performance',source+'\nreturn game')
const game=await play(Image,{querySelector:()=>canvas,createElement:()=>createCanvas(1,1)},window,f=>frame=f,{now:()=>0})
let time=0
function hold(ticks,...codes){
  for(const code of codes) window.onkeydown({code})
  while(ticks>0){
    const n=Math.min(ticks,5)
    frame(time+=16.667*n)
    ticks-=n
  }
  for(const code of codes) window.onkeyup({code})
}
function capture(name){
  writeFileSync('dist/'+name+'.png',canvas.toBuffer('image/png'))
}
hold(1)
capture('choose')
hold(1,'Space')
capture('start')
hold(32,'KeyD')
hold(5,'KeyF')
capture('turn')
hold(35)
capture('meet')
hold(48,'KeyF')
hold(16,'KeyA')
hold(12,'KeyG')
capture('cast')
hold(30)
hold(1,'KeyT')
hold(172,'KeyD')
capture('rock')
hold(50,'KeyD')
hold(20,'KeyW')
hold(46,'KeyD')
hold(20,'KeyS')
hold(52,'KeyD')
assert.equal(game.bridge,1)
capture('bridge')
hold(83,'KeyD')
capture('next')
hold(40,'KeyF')
hold(68,'KeyF')
capture('leap')
hold(12,'KeyG')
capture('cast')
hold(30)
hold(1,'KeyT')
hold(104,'KeyD')
capture('approach')
hold(60,'KeyF')
capture('jump')
hold(19,'Space','KeyD')
capture('spring')
hold(12,'KeyD')
hold(14,'KeyD')
hold(31,'Space','KeyD')
hold(14,'KeyD')
hold(32,'Space','KeyD')
hold(6,'KeyD')
capture('won')
assert.ok(game.won)

// Fresh game. Approach, pop the bubble, then let P2 offer the berry and cast.
const duo=await play(Image,{querySelector:()=>canvas,createElement:()=>createCanvas(1,1)},window,f=>frame=f,{now:()=>time})
hold(1,'KeyD','ArrowRight')
hold(1,'Space')
hold(32,'KeyD')
hold(35,'KeyF')
assert.ok(duo.players[1].bubble)
hold(15,'Enter')
assert.equal(duo.fed,0)
hold(48,'Enter')
hold(16,'KeyA')
hold(12,'Enter')
assert.equal(duo.caster,1)
capture('sisters')
hold(30)
assert.ok(duo.caught[0])

// Visit all interiors via the real action controls from their outside thresholds.
const {houses}=await import('./map.js')
hold(1,'KeyC')
hold(1,'KeyD')
hold(1,'Space')
for(const [index,house] of houses.entries()){
  Object.assign(duo.players[0],house.door)
  hold(2,'KeyF')
  assert.equal(duo.room,index)
  assert.equal(duo.mode,'inside')
  hold(20,'KeyW')
  capture('room'+index)
  hold(1,'Escape')
  assert.equal(duo.mode,'town')
}
Object.assign(duo.players[0],{x:0,y:0})
hold(26,'KeyE')
hold(8,'ShiftLeft','KeyD')
capture('orbit')
hold(10,'ShiftLeft','KeyD','Space')
capture('leaping')
