import {islands,river,scenery,friends,track,trail,ledges,houses} from './map.js'

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
export const power=p=>p.changed && friends[p.last].power
const actor=x=>({x,y:0,z:0,dir:1,vz:0,changed:false,last:null,bubble:false,walking:false,stride:0})
export function begin(){
  return {tick:0,age:0,mode:'town',stone:track.start,bridge:0,focus:0,
    orbit:0,outfits:[0,1],caught:[],players:[actor(-50),{...actor(-135),y:55}]}
}
export function land(x,y,bridge){
  return islands.some(i=>((x-i.x)/(i.rx-20))**2+((y-i.y)/(i.ry-20))**2<=1)
    || (bridge===1 && x>=river[0] && x<=river[1] && Math.abs(y)<58)
}
export function solid(x,y){
  return scenery.some(([id,a,b,w])=>id==='house'?
    Math.abs(x-a)+Math.abs(y-b)<w*.55+14:Math.hypot(x-a,y-b)<w*.17)
}
export const rock=g=>({x:g.stone,y:track.y})
export function nearby(g){
  return friends.findIndex((q,i)=>distance(g.players[0],q)<186 && !(g.caught[i] && onTrail(g.players[0])))
}
export function onTrail(p){
  return p.x>trail.x-100 && p.x<ledges.at(-1)[0]+90 && Math.abs(p.y-trail.y)<90
}
export function doorway(p){
  return houses.findIndex(h=>distance(p,h.door)<92)
}
export function roomFloor(room,x,y){
  return Math.abs(x)<254 && Math.abs(y)<171 &&
    !houses[room].items.some(([id,u,v,w])=>id!=='window' && Math.abs(x-u)<w*.43+10 && Math.abs(y-v+w*.12)<w*.19+12)
}
function visit(g,i){
  g.room=i
  g.outside=g.players.map(p=>({...p}))
  g.players.forEach((p,j)=>Object.assign(p,{x:j?-71:0,y:126,z:0,vz:0,away:true,walking:false,bubble:false}))
  mode(g,'inside')
}
function leave(g){
  g.players.forEach((p,i)=>Object.assign(p,g.outside[i],{walking:false}))
  mode(g,'town')
}
function hop(g,p,input){
  if(input.jump) p.buffer=7
  const support=g.mode==='town' && distance(p,rock(g))<53 && p.z>=54?54:0
  if(p.z===support && p.buffer>0){
    p.vz=power(p)==='spring'?13:input.run?11:9
    p.buffer=0
    p.launched=g.tick
  }
  if(p.buffer>0) p.buffer--
  if(p.z===support && !p.vz) return
  if(input.released && p.vz>5) p.vz*=.76
  p.vz-=.68
  p.z=Math.max(support,p.z+p.vz)
  if(p.z===support){
    p.vz=0
    p.landed=g.tick
  }
}
function mode(g,name){
  g.mode=name
  g.age=0
}
export function ready(g){
  const f=friends[g.focus], elapsed=g.age-g.meal
  return g.fed===f.meals && (f.window ? elapsed>=f.window[0] && elapsed<=f.window[1] : elapsed>=42 && distance(g.players[0],f)>=g.space-.01)
}
function meet(g,input,help){
  const f=friends[g.focus]
  const p=g.players[0]
  if(f.retreat && g.fed && g.age-g.meal>=30 && input.dx){
    // Follow the horizontal axis of the rotated camera along the ground.
    const r=distance(p,f)
    const next=clamp(r-input.dx*p.dir*3,55,g.space)
    const x=f.x+(p.x-f.x)*next/r,y=f.y+(p.y-f.y)*next/r
    if(!solid(x,y)) Object.assign(p,{x,y})
  }
  const willing=ready(g)
  if(input.back){
    p.changed=g.previousForm
    mode(g,'town')
  }
  else if((input.orb || help) && willing){
    g.caster=help && !input.orb?1:0
    mode(g,'orb')
  }
  else if((input.act || help) && (!g.fed || f.window && g.age-g.meal>f.window[1])){
    g.fed=Math.min(f.meals,g.fed+1)
    g.feeder=help && !input.act?1:0
    g.meal=g.age
  }
}
export function platforms(tick){
  return ledges.map(([x,z,w,a])=>[x+a*Math.sin(tick/52),z,w])
}
function jump(g,p,input){
  const pads=platforms(g.tick)
  if(p.on!==null){
    p.x+=pads[p.on][0]-platforms(g.tick-1)[p.on][0]
    p.grace=6
  }
  if(input.jump) p.buffer=7
  if(p.buffer>0 && p.grace>0){
    p.vz=power(p)==='spring'?14:8
    p.launched=g.tick
    p.grace=p.buffer=0
  }
  p.grace=Math.max(0,p.grace-1)
  p.buffer=Math.max(0,p.buffer-1)
  // Release early to shorten a leap. A tap still clears the first shelf.
  if(input.released && p.vz>6) p.vz*=.82
  const x=p.x+(input.dx||0)*(input.run?6.4:5)
  if(land(x,p.y,g.bridge) && !solid(x,p.y)) p.x=x
  const old=p.z
  p.vz-=.68
  p.z+=p.vz
  p.on=null
  for(const [i,[x,z,w]] of pads.entries()){
    if(old>=z && p.z<=z && Math.abs(p.x-x)<=w/2){
      if(old>z) p.landed=g.tick
      Object.assign(p,{on:i,z,vz:0})
      break
    }
  }
  if(p.z<0){
    if(old>0) p.landed=g.tick
    Object.assign(p,{z:0,vz:0,on:0})
  }
  if(p.z===0 && (p.x<trail.x-110 || p.x>pads.at(-1)[0]+100)){
    if(p===g.players[0]){
      mode(g,'town')
      g.players[1].bubble=true
    }
    else p.bubble=true
  }
  if(p===g.players[0] && p.on===pads.length-1 && p.x>=pads.at(-1)[0]){
    if(!g.finished){
      g.wonAt=g.tick
      g.finished=g.won=true
    }
  }
}
function walk(g,p,input){
  const {dx=0,dy=0}=input
  hop(g,p,input)
  const speed=(input.run?6.6:4)/Math.max(1,Math.hypot(dx,dy))
  for(const key of ['x','y']){
    const next={...p,[key]:p[key]+(key==='x'?dx:dy)*speed}
    if(g.mode==='inside'){
      if(roomFloor(g.room,next.x,next.y)) p[key]=next[key]
      continue
    }
    if(!land(next.x,next.y,g.bridge) || solid(next.x,next.y)) continue
    if(p.z<54 && distance(next,rock(g))<53){
      if(p===g.players[0] && !p.z && power(p)==='push' && key==='x' && dx>0 && p.x<g.stone && Math.abs(p.y)<42 && g.stone<track.end){
        // Slide toward the centerline before applying force to the rail.
        p.y*=.86
        const contact=Math.sqrt(53**2-p.y**2)
        g.stone=Math.min(track.end,g.stone+speed*.65)
        if(g.stone===track.end) g.pressedAt=g.tick
        p.x=g.stone-contact-.001
      }
      continue
    }
    if(friends.some((f,i)=>!g.caught[i] && distance(next,f)<55)) continue
    p[key]=next[key]
  }
  if(p!==g.players[0] || p.z || !input.act) return
  if(g.mode==='inside'){
    if(Math.abs(p.x)<88 && p.y>88) leave(g)
    return
  }
  const door=doorway(p)
  if(door>=0) return visit(g,door)
  const i=nearby(g)
  if(i>=0){
    const friend=friends[i]
    // Prevent the camera axis from collapsing on a previously caught friend.
    if(distance(p,friend)<55) p.x=friend.x+(p.x>friend.x?65:-65)
    g.focus=i
    g.fed=0
    g.space=distance(p,friends[i])+(friends[i].retreat||0)
    g.meal=-100
    g.previousForm=p.changed
    p.changed=false
    p.dir=Math.sign(friends[i].x-p.x)||1
    mode(g,'meet')
  }else if(onTrail(p) && (g.caught[1] || power(p)==='spring')){
    p.last=1
    p.changed=true
    g.finished=false
    mode(g,'jump')
    Object.assign(p,{on:0,vz:0,grace:0,buffer:0})
    g.players[1].bubble=true
  }
}
export function step(g,lead={},partner={}){
  if(g.mode==='choose'){
    for(const [i,input] of [lead,partner].entries()){
      g.outfits[i]=(g.outfits[i]+3+(input.pick||0))%3
    }
    if(lead.act || lead.jump || lead.back) mode(g,'town')
    return
  }
  if(g.mode==='town' && lead.choose){
    mode(g,'choose')
    return
  }
  if(g.mode==='town') g.orbit=clamp(g.orbit+(lead.turn||0)*.023,-.65,.65)
  if(g.mode==='inside' && lead.back) return leave(g)
  g.tick++
  g.age++
  const [one,two]=g.players
  if(g.stone===track.end) g.bridge=Math.min(1,g.bridge+1/60)
  if(g.mode==='orb' && g.age>=36){
    g.caught[g.focus]=true
    for(const p of g.players) Object.assign(p,{last:g.focus,changed:false})
    mode(g,'town')
  }else if(g.mode==='meet') meet(g,lead,partner.jump && !two.bubble)
  else if(g.mode==='jump' && lead.back){
    one.z=one.vz=one.buffer=0
    two.bubble=true
    mode(g,'town')
  }else if(g.mode!=='orb'){
    const start=g.mode
    for(const [i,p] of g.players.entries()){
      const input=i?partner:lead
      if(p.bubble) continue
      if(start==='town' && input.form && p.last!==null){
        p.changed=!p.changed
        p.transformed=g.tick
      }
      p.running=!!input.run
      if(input.dx) p.dir=Math.sign(input.dx)
      const previous={x:p.x,y:p.y}
      p.away=input.dy<0
      if(start==='jump') jump(g,p,input)
      else walk(g,p,input)
      const moved=distance(p,previous)
      p.walking=!!(moved && (input.dx || input.dy))
      if(p.walking) p.stride+=moved
      if(g.mode!==start) break
    }
  }
  if(g.mode==='inside') return
  if(g.mode==='meet' && distance(one,two)>155) two.bubble=true
  if(distance(one,two)>340 || Math.abs(one.z-two.z)>204) two.bubble=true
  if(two.bubble){
    Object.assign(two,{x:one.x-one.dir*73,y:one.y,z:one.z+62,walking:false})
    if(partner.press){
      Object.assign(two,one,{bubble:false,transformed:g.tick})
      if(g.mode!=='jump'){
        const f=friends[g.focus],meeting=g.mode==='meet' || g.mode==='orb'
        const angle=meeting?Math.atan2(one.y-f.y,one.x-f.x):one.dir===1?Math.PI:0
        const gap=meeting?105:64
        for(const turn of [0,1,-1,2,-2,3,-3,4]){
          const theta=angle+turn*Math.PI/4
          const x=one.x+gap*Math.cos(theta),y=one.y+gap*Math.sin(theta)
          if(!land(x,y,g.bridge) || solid(x,y) || Math.hypot(x-g.stone,y)<53) continue
          if(friends.some((q,i)=>!g.caught[i] && Math.hypot(x-q.x,y-q.y)<55)) continue
          Object.assign(two,{x,y})
          break
        }
      }
    }
  }
}
