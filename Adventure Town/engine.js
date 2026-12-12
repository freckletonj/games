import {frames,species} from './map.js'

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const distance=(p,[x,y])=>Math.hypot(p.x-x,2*(p.y-y))
export const level=g=>frames[g.room]
export const kind=g=>level(g).friend[0]
export const power=p=>p.changed && species[p.last].power
const actor=([x,y])=>({x,y,dir:1,changed:false,last:null,bubble:false,walking:false})
export function begin(room='orchard'){
  const [x,y]=frames[room].start
  return {room,tick:0,mode:'town',age:0,fed:0,meal:0,caught:false,pushes:0,
    players:[actor([x,y]),actor([x-65,y+40])]}
}
export function stone(g){
  const f=level(g)
  return f.stone.map((v,i)=>v+(f.switch[i]-v)*g.pushes/f.pushes)
}
export function target(g){
  const f=level(g)
  if(!g.caught) return f.friend.slice(1)
  if(f.trail) return f.trail
  return g.pushes===f.pushes ? f.exit.at : stone(g)
}
export function ready(g){
  const s=species[kind(g)]
  const t=g.age-g.meal
  return g.fed===s.treats && (s.window ? t>=s.window[0] && t<=s.window[1] : t>=30)
}
function mode(g,name){
  g.mode=name
  g.age=0
}
function meet(g,input){
  const s=species[kind(g)]
  if(input.back){
    g.fed=0
    mode(g,'town')
  }else if(input.orb && ready(g)){
    mode(g,'orb')
  }else if(input.act && (!g.fed || g.age-g.meal>=30) && !ready(g)){
    g.fed=Math.min(s.treats,g.fed+1)
    g.meal=g.age
  }
}
export function platforms(g,time=g.age){
  return level(g).ledges.map(([x,y,w,a])=>[x+a*Math.sin(time/55),y,w])
}
function resetJump(g,p){
  const f=level(g)
  Object.assign(p,{x:f.jumpStart,y:f.ledges[0][1],vy:0,on:0})
}
function jump(g,p,input){
  const pads=platforms(g)
  if(p.on!==null){
    p.x+=pads[p.on][0]-platforms(g,g.age-1)[p.on][0]
    if(input.jump){
      p.vy=power(p)==='spring'?-15:-9
      p.on=null
    }
  }
  p.x=clamp(p.x+(input.dx||0)*5,24,936)
  const old=p.y
  p.vy+=0.68
  p.y+=p.vy
  p.on=null
  for(const [i,[x,y,w]] of pads.entries()){
    if(old<=y && p.y>=y && Math.abs(p.x-x)<=w/2){
      p.on=i
      p.y=y
      p.vy=0
      break
    }
  }
  if(p.y>600) resetJump(g,p)
  if(p===g.players[0] && p.on===pads.length-1 && p.x>=pads.at(-1)[0]) mode(g,'won')
}
function walk(g,p,input){
  const f=level(g)
  const {dx=0,dy=0}=input
  const speed=5/Math.max(1,Math.hypot(dx,dy))
  const solids=f.scenery.map(([id,x,y,w])=>[[x,y-w*.12],w*(id==='tree'?.26:.46)])
  if(f.stone) solids.push([stone(g),60])
  for(const [key,value] of [['x',clamp(p.x+dx*speed,45,1890)],['y',clamp(p.y+dy*speed/2,110,1010)]]){
    if(solids.every(([center,r])=>distance({...p,[key]:value},center)>=r)) p[key]=value
  }
  if(p!==g.players[0]) return
  if(f.exit && g.pushes===f.pushes && p.x===f.exit.at[0] && Math.abs(p.y-f.exit.at[1])<f.exit.radius){
    const next=begin(f.exit.to)
    next.players.forEach((q,i)=>Object.assign(q,{last:g.players[i].last,bubble:i===1}))
    Object.assign(g,next)
    return
  }
  if(!input.act || distance(p,target(g))>145) return
  if(!g.caught){
    p.changed=false
    mode(g,'meet')
  }else if(f.stone && g.pushes<f.pushes && power(p)==='push' && p.x<stone(g)[0]){
    g.pushes++
  }else if(f.trail && power(p)==='spring'){
    mode(g,'jump')
    g.players.forEach(q=>resetJump(g,q))
    g.players[1].bubble=true
  }
}
// Directions are held. Buttons and press are rising edges.
export function step(g,lead={},partner={}){
  g.tick++
  g.age++
  if(g.mode==='won') return
  if((g.mode==='orb' || g.mode==='meet') && partner.press && g.players[1].bubble){
    Object.assign(g.players[1],g.players[0],{bubble:false})
  }
  if(g.mode==='orb'){
    if(g.age>=38){
      g.caught=true
      for(const p of g.players) Object.assign(p,{last:kind(g),changed:false})
      mode(g,'town')
    }
    return
  }
  if(g.mode==='meet') return meet(g,lead)
  const [one,two]=g.players
  const start=g.mode
  for(const [i,p] of g.players.entries()){
    const input=i?partner:lead
    if(p.bubble){
      if(input.press) Object.assign(p,one,{bubble:false})
      continue
    }
    if(input.form && p.last) p.changed=!p.changed
    if(input.dx) p.dir=Math.sign(input.dx)
    p.walking=!!(input.dx || (start==='town' && input.dy))
    if(start==='jump') jump(g,p,input)
    else walk(g,p,input)
    if(g.mode!==start || one!==g.players[0]) return
  }
  if(Math.abs(one.x-two.x)>370 || Math.abs(one.y-two.y)>180) two.bubble=true
  if(two.bubble){
    const left=g.mode==='jump'?one.x>780:one.x>1650 || one.x>110 && target(g)[0]>one.x
    Object.assign(two,{x:one.x+(left?-80:80),y:Math.max(95,one.y-55),walking:false})
  }
}
