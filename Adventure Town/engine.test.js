import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,step,ready,land,solid,platforms,distance,roomFloor,doorway} from './engine.js'
import {friends,track,trail,river,houses} from './map.js'

const east={dx:1},west={dx:-1},act={act:true},orb={orb:true},form={form:true}
function run(g,n,input={}){
  for(let i=0;i<n;i++)step(g,input)
}
function cub(){
  const g=begin()
  run(g,32,east)
  step(g,act)
  step(g,act)
  run(g,46)
  run(g,16,west)
  step(g,orb)
  run(g,36)
  return g
}
function bridge(){
  const g=cub()
  step(g,form)
  run(g,250,east)
  run(g,20,{dy:-1})
  run(g,46,east)
  run(g,20,{dy:1})
  return g
}
test('entering and leaving an encounter keeps ground coordinates from every approach',()=>{
  for(const [x,y] of [[100,0],[210,135],[210,-135],[341,0]]){
    const g=begin(),p=g.players[0]
    Object.assign(p,{x,y})
    step(g,act)
    assert.equal(g.mode,'meet')
    assert.deepEqual([p.x,p.y],[x,y])
    step(g,{back:true})
    assert.deepEqual([p.x,p.y],[x,y])
  }
})
test('Bramble needs space, including when approached from the east',()=>{
  const g=begin(),p=g.players[0]
  p.x=324
  step(g,act)
  step(g,act)
  run(g,90)
  step(g,orb)
  assert.equal(g.mode,'meet')
  run(g,16,east)
  assert.ok(ready(g))
  step(g,orb)
  run(g,36)
  assert.equal(p.last,0)
})
test('Pip has a repeatable capture window and replaces the previous power',()=>{
  const g=bridge()
  run(g,135,east)
  step(g,act)
  step(g,act)
  run(g,115)
  step(g,orb)
  assert.equal(g.mode,'meet')
  step(g,act)
  run(g,42)
  step(g,orb)
  run(g,36)
  assert.equal(g.players[0].last,1)
})
test('wet channel blocks walkers until the whole bridge spans it',()=>{
  for(const progress of [0,.5,.99,1]){
    for(let x=river[0];x<=river[1];x+=4){
      if(x===1050 || progress===1) assert.equal(land(x,0,progress),progress===1)
    }
    assert.equal(land(1050,70,progress),false)
  }
})
test('pushing needs the form and sustained movement, no button teleport',()=>{
  const g=cub()
  run(g,150,east)
  step(g,act)
  assert.equal(g.stone,track.start)
  step(g,form)
  step(g,east)
  assert.ok(g.stone>track.start && g.stone<track.start+4)
  run(g,150,east)
  assert.equal(g.stone,track.end)
  assert.equal(g.bridge,1)
})
test('crossing and backtracking retain the same player, solved puzzle and form',()=>{
  const g=bridge(),p=g.players[0]
  for(const dir of [east,west]){
    for(let i=0;i<130;i++){
      const x=p.x
      step(g,dir)
      assert.equal(p.x-x,dir.dx*4)
    }
  }
  assert.equal(p,g.players[0])
  assert.equal(g.bridge,1)
  assert.ok(p.changed && g.caught[0])
})
test('partner cannot start an encounter and rejoins on a fresh press',()=>{
  const g=begin()
  run(g,40,east)
  step(g,{},act)
  assert.equal(g.mode,'town')
  run(g,120,{dy:1})
  const [p,q]=g.players
  step(g,{},east)
  assert.ok(q.bubble)
  step(g,{},{press:true})
  assert.ok(!q.bubble && Math.abs(distance(p,q)-64)<.001)
})
test('collision footprints include the corners of each cottage',()=>{
  assert.ok(solid(-266,-188))
  assert.ok(!solid(-166,-188))
})
function climb(){
  const g=begin()
  Object.assign(g.players[0],trail,{last:1,changed:true})
  step(g,act)
  return g
}
test('missed jumps keep the ground playable in side view',()=>{
  const g=climb()
  step(g,{jump:true})
  run(g,50)
  assert.equal(g.mode,'jump')
  assert.equal(g.players[0].z,0)
  run(g,30,west)
  assert.equal(g.mode,'town')
})
test('riders move with the shelf and P2 can pop in mid-jump',()=>{
  const g=climb(),[p,q]=g.players
  const [x,z]=platforms(g.tick)[1]
  Object.assign(p,{x,z,on:1})
  run(g,44)
  assert.equal(p.x,platforms(g.tick)[1][0])
  step(g,{jump:true},{press:true})
  assert.equal(p.z,q.z)
  assert.equal(p.vz,q.vz)
  assert.ok(!q.bubble)
})

test('the full retreat is clear at every approach angle',()=>{
  const f=friends[0]
  for(let i=0;i<360;i++){
    const angle=i*Math.PI/180
    for(let r=55;r<=186+f.retreat;r++){
      const x=f.x+Math.cos(angle)*r,y=f.y+Math.sin(angle)*r
      assert.ok(!solid(x,y) && land(x,y,0))
    }
  }
})

test('P2 can help but repeated Enter cannot reset the meal or bypass trust',()=>{
  const g=begin()
  run(g,32,east)
  step(g,act)
  step(g,{},{press:true})
  step(g,{},{jump:true,press:true})
  const meal=g.meal
  assert.equal(g.feeder,1)
  for(let i=0;i<65;i++) step(g,{},{jump:true,press:true})
  assert.equal(g.mode,'meet')
  assert.equal(g.meal,meal)
  run(g,16,west)
  step(g,{},{jump:true,press:true})
  assert.equal(g.caster,1)
  run(g,36)
  assert.deepEqual(g.players.map(p=>p.last),[0,0])
})

test('tap clears shelf height and holding jump gives a taller spring',()=>{
  function peak(released){
    const g=climb()
    step(g,{jump:true,released})
    let z=0
    for(let i=0;i<44;i++){
      z=Math.max(z,g.players[0].z)
      step(g)
    }
    return z
  }
  assert.ok(peak(true)>platforms(0)[1][1])
  assert.ok(peak(false)>peak(true)+25)
})
test('a buffered press before landing launches exactly once',()=>{
  const g=climb(),p=g.players[0]
  Object.assign(p,{z:12,vz:-5,on:null,grace:0})
  step(g,{jump:true})
  run(g,3)
  assert.ok(p.vz>0 && p.on===null)
  run(g,48)
  assert.equal(p.z,0)
})
test('rejoining near the shoreline stays on dry land',()=>{
  const g=begin(),[p,q]=g.players
  p.x=-482
  q.bubble=true
  step(g,{},{press:true})
  assert.ok(land(q.x,q.y,0))
  assert.ok(!q.bubble)
})

test('selection belongs to each player and reopening preserves the game',()=>{
  const g=cub()
  const x=g.players[0].x
  step(g,{choose:true})
  step(g,{pick:-1},{pick:1})
  assert.deepEqual(g.outfits,[2,2])
  step(g,{pick:1})
  step(g,{jump:true})
  assert.deepEqual(g.outfits,[0,2])
  assert.equal(g.players[0].x,x)
  assert.ok(g.caught[0])
  assert.equal(g.mode,'town')
})
test('both players can sprint, jump, steer in air and land in town',()=>{
  const g=begin()
  for(const p of g.players)p.y=0
  const start=g.players.map(p=>p.x)
  const sprint={dx:1,run:true,jump:true}
  step(g,sprint,sprint)
  for(let i=0;i<10;i++)step(g,{...east,run:true},{...east,run:true})
  g.players.forEach((p,i)=>{
    assert.ok(p.z>40 && p.x-start[i]>60)
  })
  run(g,40)
  assert.ok(g.players.every(p=>p.z===0 && p.vz===0))
})
test('both creatures can be revisited after capture and cancelling restores form',()=>{
  const g=cub(),p=g.players[0]
  for(const [i,f] of friends.entries()){
    g.caught[i]=true
    Object.assign(p,{x:f.x-92,y:f.y,changed:true})
    step(g,act)
    assert.equal(g.mode,'meet')
    assert.equal(g.focus,i)
    step(g,{back:true})
    assert.equal(g.mode,'town')
    assert.ok(p.changed && g.caught[i])
    step(g,act)
    step(g,act)
    run(g,45)
    if(!i)run(g,16,west)
    step(g,orb)
    run(g,36)
    assert.equal(g.mode,'town')
    assert.equal(p.last,i)
  }
})
test('completed trail reopens, can be won again and retains the first victory',()=>{
  const g=climb(),p=g.players[0]
  g.caught[1]=true
  for(let i=0;i<2;i++){
    const [x,z]=platforms(g.tick).at(-1)
    Object.assign(p,{x,z,on:3,vz:0})
    step(g)
    assert.ok(g.finished && g.won)
    step(g,{back:true})
    assert.equal(p.z,0)
    step(g,act)
    assert.equal(g.mode,'jump')
    assert.ok(!g.finished && g.won)
    step(g,{back:true})
    Object.assign(p,trail)
    step(g,act)
    assert.ok(!g.finished && g.won)
  }
})
test('each cottage has a reachable door, furniture collisions and two working exits',()=>{
  for(const [i,h] of houses.entries()){
    const g=begin(),p=g.players[0]
    Object.assign(p,h.door)
    Object.assign(g.players[1],{x:p.x,y:p.y+65})
    assert.ok(land(p.x,p.y,0) && !solid(p.x,p.y))
    assert.equal(doorway(p),i)
    const outside=g.players.map(q=>[q.x,q.y])
    for(const exit of [act,{back:true}]){
      step(g,act)
      assert.equal(g.mode,'inside')
      assert.equal(g.room,i)
      assert.ok(g.players.every(q=>roomFloor(i,q.x,q.y)))
      const [,x,y]=h.items.find(([id])=>id!=='window')
      assert.ok(!roomFloor(i,x,y))
      step(g,exit)
      assert.equal(g.mode,'town')
      assert.deepEqual(g.players.map(q=>[q.x,q.y]),outside)
    }
  }
})
test('a running jump can cross the block without pushing it or opening the bridge',()=>{
  const g=begin(),p=g.players[0]
  p.x=track.start-90
  step(g,{dx:1,jump:true,run:true})
  run(g,40,{dx:1,run:true})
  assert.ok(p.x>track.start+53)
  assert.equal(p.z,0)
  assert.equal(g.stone,track.start)
  assert.equal(g.bridge,0)
})
