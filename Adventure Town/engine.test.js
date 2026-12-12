import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,step,ready,stone,platforms} from './engine.js'

function run(g,count,input={}){
  for(let i=0;i<count;i++) step(g,input)
}
const right={dx:1}, act={act:true}, orb={orb:true}, form={form:true}
function befriend(g){
  step(g,act)
  assert.equal(g.mode,'meet')
  step(g,act)
  run(g,40)
  if(g.room==='orchard'){
    assert.ok(!ready(g))
    step(g,act)
    run(g,30)
  }
  step(g,orb)
  assert.equal(g.mode,'orb')
  run(g,38)
  step(g,form)
}
function trail(){
  const g=begin('summit')
  run(g,85,right)
  befriend(g)
  run(g,82,right)
  step(g,act)
  return g
}
test('complete route using only P1 controls',()=>{
  const g=begin()
  run(g,44,right)
  befriend(g)
  run(g,70,right)
  for(let i=0;i<3;i++){
    step(g,act)
    run(g,13,right)
  }
  assert.deepEqual(stone(g),[1344,540])
  run(g,40,{dy:1})
  run(g,65,right)
  run(g,40,{dy:-1})
  while(g.room==='orchard' && g.tick<700) step(g,right)
  assert.equal(g.room,'summit')
  run(g,85,right)
  befriend(g)
  assert.equal(g.players[0].last,'bun')
  run(g,82,right)
  step(g,act)
  assert.equal(g.mode,'jump')
  run(g,24,right)
  step(g,{jump:true,dx:1})
  run(g,36,right)
  assert.equal(g.players[0].on,1)
  run(g,13,right)
  step(g,{jump:true,dx:1})
  run(g,50,right)
  assert.equal(g.mode,'won')
})
test('late orb misses and another berry resets the window',()=>{
  const g=begin('summit')
  run(g,85,right)
  step(g,act)
  step(g,act)
  run(g,126)
  step(g,orb)
  assert.equal(g.mode,'meet')
  step(g,act)
  run(g,35)
  assert.ok(ready(g))
  step(g,{back:true})
  assert.equal(g.fed,0)
})
test('cannot bypass switch by walking to boundary or pushing as explorer',()=>{
  const g=begin()
  run(g,44,right)
  befriend(g)
  step(g,form)
  run(g,100,right)
  step(g,act)
  assert.equal(g.pushes,0)
  run(g,40,{dy:1})
  run(g,200,right)
  run(g,40,{dy:-1})
  assert.equal(g.players[0].x,1890)
  assert.equal(g.room,'orchard')
})
test('only a fresh P2 press rejoins and partner cannot trigger encounters',()=>{
  const g=begin()
  run(g,90,right)
  const [p,q]=g.players
  step(g,{},right)
  assert.ok(q.bubble)
  step(g,{},{press:true,act:true})
  assert.ok(!q.bubble)
  assert.equal(q.x,p.x)
  step(g,{},{act:true})
  assert.equal(g.mode,'town')
})
test('moving surface carries rider, failed jumps restart without losing form',()=>{
  const g=trail()
  const p=g.players[0]
  Object.assign(p,{x:415,y:292,on:1})
  run(g,60)
  assert.equal(p.x,platforms(g)[1][0])
  run(g,30,right)
  run(g,55)
  assert.equal(p.on,0)
  assert.ok(p.changed)
})
test('ordinary jump cannot reach first gap',()=>{
  const g=trail()
  step(g,form)
  run(g,25,right)
  step(g,{jump:true})
  run(g,30,right)
  assert.notEqual(g.players[0].on,1)
  run(g,60)
  assert.equal(g.players[0].on,0)
})
