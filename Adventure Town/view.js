import {slots} from './art.js'
import {species} from './map.js'
import {level,kind,stone,target,ready,platforms,clamp,distance} from './engine.js'

const c=document.querySelector('canvas').getContext('2d')
c.scale(1.6,1.6)
const previous=document.createElement('canvas')
previous.width=1536
previous.height=864
let lastMode='town'
const ink='#153847', cream='#fffbe5', honey='#ffe390'
function pill(text,x,y,size=16,bg=ink,color=cream){
  c.font='bold '+size+'px system-ui'
  c.textAlign='center'
  const w=c.measureText(text).width+size*1.65
  c.fillStyle=bg
  c.beginPath()
  c.roundRect(x-w/2,y-size,w,2*size,size)
  c.fill()
  c.fillStyle=color
  c.fillText(text,x,y+size*.34)
}
function sprite(id,x,y,w,dir=1,h=w){
  const i=slots.indexOf(id), cell=atlas.width/4
  c.save()
  c.translate(x,y)
  c.scale(dir,1)
  c.drawImage(atlas,i%4*cell,Math.floor(i/4)*cell,cell,cell,-w/2,-h*.94,w,h)
  c.restore()
}
function shadow(x,y,w){
  c.fillStyle='#18383250'
  c.beginPath()
  c.ellipse(x,y,w*.34,w*.105,0,0,Math.PI*2)
  c.fill()
}
function player(g,i){
  const p=g.players[i], body=p.changed?p.last:['rose','sky'][i]
  const moving=g.mode!=='won' && ((p.walking && g.tick%18<9) || (g.mode==='jump' && p.on===null))
  const stride=p.changed?species[body].stride:body+'Step'
  const pose=moving?stride:body
  if(p.bubble){
    sprite('orb',p.x,p.y,73)
    sprite(body,p.x,p.y-16,38)
    return
  }
  if(g.mode==='town' || p.on!==null) shadow(p.x,p.y,79)
  sprite(pose,p.x,p.y-(moving?3:0),82,p.dir)
  pill('P'+(i+1),p.x,p.y-91,11,i?'#236aa0':'#b43d3d')
}
function town(g){
  const p=g.players[0], f=level(g)
  const x=clamp(p.x-480,0,960), y=clamp(p.y-285,0,540)
  c.save()
  c.translate(-x,-y)
  c.drawImage(ground,0,0,1920,1080)
  const things=[...f.scenery]
  if(f.stone){
    sprite('plate',...f.switch,100)
    things.push(['rock',...stone(g),90])
  }
  if(!g.caught) things.push([kind(g),...f.friend.slice(1),92])
  else if(f.trail || g.pushes===f.pushes) things.push(['star',...target(g),68])
  g.players.forEach((q,i)=>things.push([i,q.x,q.y]))
  for(const [id,a,b,w] of things.sort((u,v)=>u[2]-v[2])){
    if(typeof id==='number'){player(g,id);continue}
    const tall=id==='tree'||id==='house'
    c.save()
    if(tall && b>p.y && b-p.y<w && Math.abs(a-p.x)<w*.48) c.globalAlpha=.46
    shadow(a,b,w)
    // Shift the crown with the camera while keeping the base planted.
    if(tall) c.transform(1,0,(a-x-480)*.00012,1,-b*(a-x-480)*.00012,0)
    sprite(id,a,b,w,id===kind(g)?-1:1)
    c.restore()
  }
  c.restore()
  const [a,b]=target(g)
  const dx=a-x,dy=b-y-119
  const off=dx>920||dx<40||dy>440||dy<80
  const arrow=Math.abs(a-p.x)>Math.abs(b-p.y)*1.6?(a>p.x?'→':'←'):(b>p.y?'↓':'↑')
  if(!off && Math.abs(dx-(p.x-x))<50 && Math.abs(dy-(p.y-y-91))<48) return
  pill(off?arrow:'▼',clamp(dx,40,920),clamp(dy,82,435)+4*Math.sin(g.tick/12),16,honey,ink)
}
function encounter(g){
  const t=g.age-g.meal, flight=g.mode==='orb'
  const leap=kind(g)==='bun' && ready(g)
  sprite('ledge',480,617,790,1,402)
  shadow(305,388,194)
  shadow(649,388,185)
  sprite('rose',305,388,207)
  const arc=leap?60*Math.sin((t-35)*Math.PI/90):0
  if(!flight || g.age<22) sprite(leap?'bunLeap':kind(g),649,388-arc,185,-1)
  if(g.fed && t<30){
    const u=t/30
    sprite('berry',365+225*u,317-92*Math.sin(Math.PI*u),54)
  }
  if(flight){
    const u=Math.min(1,g.age/22)
    sprite('orb',360+289*u,340-105*Math.sin(u*Math.PI),72+u**6*94)
  }
  pill(species[kind(g)].name+'   •   '+g.fed+' / '+species[kind(g)].treats,645,101,16)
}
function hint(g){
  const p=g.players[0], f=level(g)
  const close=distance(p,target(g))<=145
  if(g.mode==='won') return 'Orchard Star found!    •    Refresh to play again'
  if(g.mode==='jump') return p.changed?'A D   Move      Space   Spring from the edge to the star':'T   Become Bloomtail to spring higher'
  if(g.mode==='orb') return 'A new friend!'
  if(g.mode==='meet'){
    if(ready(g)) return 'G    Cast the friendship orb now!'
    if(g.fed && g.age-g.meal<30) return 'Crunch, crunch…'
    return kind(g)==='cub'?'F    Offer two berries, one at a time':'F    Give a berry, then G during the leap'
  }
  if(!g.caught) return (close?'F    Meet ':'W A S D    Find ')+species[kind(g)].name
  if(g.pushes===f.pushes) return 'Walk around the stone and follow the star east'
  if(!p.changed) return 'T    Transform into '+species[p.last].name
  if(f.trail) return close?'F    Start the sky trail':'Follow the star to the sky trail'
  if(!close || p.x>=stone(g)[0]) return 'Move to the left side of the stone'
  return 'F    Push onto the gold switch    '+g.pushes+' / '+f.pushes
}
export function render(g){
  if(lastMode==='town' && g.mode!=='town'){
    previous.getContext('2d').drawImage(c.canvas,0,0)
  }
  lastMode=g.mode
  const side=g.mode!=='town'
  const zoom=['meet','jump'].includes(g.mode)?clamp(g.age/30,0,1):1
  c.save()
  if(!side) town(g)
  else {
    // Dolly into the previous town frame while the valley comes into focus.
    if(zoom<1){
      c.save()
      c.translate(480,270)
      c.scale(1+zoom,1+zoom)
      c.drawImage(previous,-480,-270,960,540)
      c.restore()
    }
    c.save()
    c.globalAlpha=zoom
    c.filter='blur(5px)'
    c.drawImage(valley,-16-g.players[0].x*.04,-30,1040,600)
    c.restore()
    c.globalAlpha=zoom
    c.translate(480,270)
    c.scale(.65+.35*zoom,.65+.35*zoom)
    c.translate(-480,-270)
    if(g.mode==='meet'||g.mode==='orb') encounter(g)
    else {
      const pads=platforms(g)
      const pan=clamp(g.players[0].x*1.24-410,0,230)
      c.translate(-pan,0)
      c.scale(1.24,1.08)
      for(const [x,y,w] of pads) sprite('ledge',x,y+w*.63,w)
      if(g.mode!=='won') sprite('star',pads.at(-1)[0],pads.at(-1)[1]-20,71)
      else sprite('star',g.players[0].x,g.players[0].y-102,60)
      player(g,1)
      player(g,0)
    }
  }
  c.restore()
  pill(level(g).title,116,37,19)
  pill(g.mode==='meet'?'Esc    Leave':g.players[1].bubble?'P2    Tap an arrow to join':'P2    Arrows   ·   Enter   ·   R Shift',792,37,15)
  pill(hint(g),480,499,19,ready(g)&&g.mode==='meet'?honey:ink,ready(g)&&g.mode==='meet'?ink:cream)
}
