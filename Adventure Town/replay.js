// Exercise the actual embedded module, image decoding, key handlers and render loop.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas')
const canvas=createCanvas(1536,864)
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
capture('start')
hold(44,'KeyD')
hold(35,'KeyF')
capture('meet')
hold(35,'KeyF')
hold(35,'KeyF')
hold(45,'KeyG')
hold(1,'KeyT')
hold(70,'KeyD')
capture('rock')
for(let i=0;i<3;i++){hold(1,'KeyF');hold(13,'KeyD')}
hold(40,'KeyS')
hold(65,'KeyD')
hold(40,'KeyW')
hold(160,'KeyD')
assert.equal(game.room,'summit')
capture('next')
hold(1,'KeyF')
hold(45,'KeyF')
capture('leap')
hold(45,'KeyG')
hold(1,'KeyT')
hold(82,'KeyD')
hold(1,'KeyF')
hold(24,'KeyD')
capture('jump')
hold(12,'Space','KeyD')
capture('spring')
hold(25,'KeyD')
hold(13,'KeyD')
hold(51,'Space','KeyD')
assert.equal(game.mode,'won')
capture('won')
