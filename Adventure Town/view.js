import {islands,scenery,friends,track,trail,river,ledges,crowns,gardenProps,houses} from './map.js'
import {distance,ready,rock,platforms,nearby,clamp,land,doorway,onTrail} from './engine.js'
import {sprites,walls,roof,terrain,shelf,actors,surface} from './landscape.js'
import {stridePose,styles,clips} from './art.js'

let c=document.querySelector('canvas').getContext('2d')
c.imageSmoothingEnabled=false
const cam={x:-50,y:0,yaw:0,side:0,zoom:1,base:320}
function camera(g){
  const p=g.players[0],f=friends[g.focus]
  const meet=g.mode==='meet'||g.mode==='orb', jump=g.mode==='jump'
  const facing=p.dir
  const angle=Math.atan2((f.y-p.y)*facing,Math.abs(f.x-p.x))
  const inside=g.mode==='inside'
  const goal=inside?{x:p.x*.24,y:p.y*.2,yaw:-.21,side:0,zoom:1.19,base:319}:{
    x:meet?(f.x+p.x)/2:p.x+(jump?117:0),
    y:meet?(f.y+p.y)/2:p.y,
    yaw:meet?angle:jump?0:g.orbit+.13*Math.sin(p.x/261),side:meet||jump?1:0,
    zoom:meet?(g.players[1].bubble?2.12:1.74):jump?1.13:.93,
    base:meet?363:jump?423+p.z*.29:323
  }
  const ease=cam.inside!==inside || cam.tick>g.tick?1:1-Math.exp(-(g.tick-cam.tick)*.13)
  cam.inside=inside
  for(const key in goal) cam[key]+=(goal[key]-cam[key])*ease
  cam.tick=g.tick
  cam.sin=Math.sin(cam.yaw)
  cam.cos=Math.cos(cam.yaw)
  cam.pitch=inside?.58:.52-.405*cam.side
  cam.height=Math.sqrt(1-cam.pitch**2)
  cam.lens=inside?1750:1280+1400*cam.side
}
function depth(x,y){
  return (y-cam.y)*cam.cos-(x-cam.x)*cam.sin
}
// Perspective divide shared by the ground, architecture and actor feet.
function scaleAt(x,y,z=0){
  const forward=depth(x,y)*cam.height+z*cam.pitch
  return cam.zoom*cam.lens/Math.max(250,cam.lens-forward)
}
function point(x,y,z=0){
  const k=scaleAt(x,y,z)
  return [480+((x-cam.x)*cam.cos+(y-cam.y)*cam.sin)*k,
    cam.base+(depth(x,y)*cam.pitch-z*cam.height)*k]
}
const flat=surface(1600,1060,()=>{})
let floorKey
const projected=surface(960,540,()=>{})
const pixels=projected.getContext('2d').createImageData(960,540)
const output=new Uint32Array(pixels.data.buffer)
// Render ground materials once in camera-aligned coordinates. Each horizontal
// scanline has one depth, so a single resample gives perspective across it.
function projectFloor(g,draw){
  const key=[cam.x,cam.y,cam.pitch,cam.yaw,cam.base,cam.zoom,g.stone,g.bridge].map(v=>v.toFixed(4)).join('/')
  if(key===floorKey){
    c.drawImage(projected,0,0)
    return
  }
  floorKey=key
  const screen=c
  c=flat.getContext('2d',{willReadFrequently:true})
  c.clearRect(0,0,flat.width,flat.height)
  c.save()
  c.translate(800,800)
  c.scale(cam.zoom,cam.zoom*cam.pitch)
  c.rotate(-cam.yaw)
  c.translate(-cam.x,-cam.y)
  draw()
  c.restore()
  const source=new Uint32Array(c.getImageData(0,0,1600,1060).data.buffer)
  c=screen
  output.fill(0)
  const slope=cam.height/(cam.pitch*cam.zoom*cam.lens)
  for(let y=0;y<540;y++){
    const t=y+.5-cam.base,k=1+t*slope
    if(k<=0) continue
    const src=800+t/k
    if(src<0 || src>=flat.height) continue
    const start=Math.floor(src)*1600+800
    const left=Math.max(0,Math.ceil(480-800*k))
    for(let x=left;x<960-left;x++){
      output[y*960+x]=source[start+Math.floor((x-479.5)/k)]
    }
  }
  projected.getContext('2d').putImageData(pixels,0,0)
  c.drawImage(projected,0,0)
}
function sprite(id,x,y,z,w,dir=1){
  c.save()
  const k=scaleAt(x,y,z)
  c.translate(...point(x,y,z))
  c.scale(dir*k,k)
  c.drawImage(typeof id==='string'?sprites[id]:id,-w/2,-w*.94,w,w)
  c.restore()
}
function oval(x,y,w,h,color){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,2*Math.PI)
  c.fill()
}
function poly(color,...vertices){
  c.fillStyle=color
  c.beginPath()
  for(const v of vertices)c.lineTo(...v)
  c.closePath()
  c.fill()
  c.strokeStyle='#512d37'
  c.lineWidth=2
  c.stroke()
}
// Two textured triangles keep opposite corners fixed when the camera turns.
function face(img,p,q,r,s){
  function triangle([x,y],[u,v],[a,b],flip){
    c.save()
    c.transform(u-x,v-y,a-x,b-y,x,y)
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(1.012,0)
    c.lineTo(0,1.012)
    c.clip()
    if(flip)c.transform(-1,0,0,-1,1,1)
    c.drawImage(img,0,0,1,1)
    c.restore()
  }
  triangle(p,q,r,false)
  triangle(s,r,q,true)
}
function tile(img,x,y,z,w,h){
  face(img,point(x-w/2,y-h/2,z),point(x+w/2,y-h/2,z),
    point(x-w/2,y+h/2,z),point(x+w/2,y+h/2,z))
}
function cottage(x,y,w){
  const r=w*.26
  const at=(u,v,z)=>point(x+(u-v)*r,y+(u+v)*r,z*r)
  const a=cam.cos-cam.sin>0?1:-1,b=cam.cos+cam.sin>0?1:-1
  face(walls[1],at(a,1,1.82),at(a,-1,1.82),at(a,1,0),at(a,-1,0))
  face(walls[0],at(-1,b,1.82),at(1,b,1.82),at(-1,b,0),at(1,b,0))
  if(b>0 && w>180){
    face(sprites.awning,at(-.78,1,2.05),at(.78,1,2.05),at(-.78,1.48,1.23),at(.78,1.48,1.23))
  }
  poly('#ffdd94',at(-1,b,1.8),at(1,b,1.8),at(0,b,3.05))
  oval(...at(0,b,2.13),w*.044*cam.zoom,w*.056*cam.zoom,'#65373a')
  oval(...at(0,b,2.13),w*.028*cam.zoom,w*.036*cam.zoom,'#ffc451')
  for(const side of [-a,a]){
    const peak=at(0,1.19,3.13), edge=at(1.19*side,1.19,1.69)
    face(roof,peak,at(0,-1.19,3.13),edge,at(1.19*side,-1.19,1.69))
    if(side===1) poly('#43184161',peak,at(0,-1.19,3.13),at(1.19*side,-1.19,1.69),edge)
    poly('#642e32',peak,edge,at(1.19*side,1.19,1.54),at(0,1.19,2.98))
    if(side===a) poly('#532738',edge,at(1.19*side,-1.19,1.69),at(1.19*side,-1.19,1.54),at(1.19*side,1.19,1.54))
  }
  // A brick stack set into the camera-facing roof slope.
  const corner=(u,v,z)=>at(a*(.54+u),-.26+v,z)
  for(let i=0;i<5;i++){
    const z=2.33+i*.2,t=z+.2
    const l=corner(0,0,z),m=corner(.26,0,z),n=corner(.26,.27,z)
    poly(i===4?'#e6a268':'#96453a',l,m,corner(.26,0,t),corner(0,0,t))
    poly(i===4?'#ffcf85':'#c76a44',m,n,corner(.26,.27,t),corner(.26,0,t))
  }
  poly('#61363c',corner(0,0,3.33),corner(.26,0,3.33),corner(.26,.27,3.33),corner(0,.27,3.33))
}
function water(g){
  c.drawImage(valley,-50-cam.x*.052,cam.base-550,1180,630)
  const horizon=Math.max(0,cam.base-900*cam.pitch*cam.zoom)
  c.fillStyle='#369da4'
  c.fillRect(0,horizon,960,540)
  for(let i=0;i<130;i++){
    const y=(i*151+cam.y*.15)%540
    if(y<horizon) continue
    c.fillStyle=i%2?'#8fd7c7':'#268997'
    c.fillRect((i*291+1900-cam.x*.55+6*Math.sin(g.tick/42+i))%970,y,8+i%24,2)
  }
}
function groundPlane(g){
  water(g)
  for(const [i,{x,y,rx,ry}] of islands.entries()){
    for(let j=0;j<44;j++){
      const t=j*2.4, radius=1.08+.055*Math.cos(j)
      const u=x+rx*radius*Math.cos(t), v=y+ry*radius*Math.sin(t)
      if(Math.abs(v)>100 && Math.abs(u-cam.x)<620 && Math.abs(v-cam.y)<560){
        sprite('lilies',u,v,-54+2*Math.sin(j+g.tick/43),38+j%5*6)
      }
    }
  }
  projectFloor(g,()=>{
  for(const [i,{x,y,rx,ry}] of islands.entries()){
    for(const [z,color,pad] of [[-38,'#9ae2cb',10],[-32,'#433947',0],[-24,'#895041',0],[-13,'#ca8748',0],[-6,'#5b8532',2]]){
      const d=-z*cam.height/cam.pitch
      oval(x-d*cam.sin,y+d*cam.cos,rx+pad,ry+pad,color)
    }
    c.drawImage(terrain[i],x-rx,y-ry)
  }

    const plank=(river[1]-river[0])/16
    for(let i=0;i<16;i++){
      if(i>=16*g.bridge && i>1 && i<14) continue
      const x=river[0]+plank*i
      c.fillStyle='#5c3741'
      c.fillRect(x,-68,plank,136)
      c.fillStyle=i%2?'#c58048':'#e09f57'
      c.fillRect(x,-65,plank-2,130)
      c.fillStyle='#f6cf86'
      c.fillRect(x,-65,3,130)
    }
    for(let i=track.start;i<track.end;i+=24){
      c.fillStyle='#855340'
      c.fillRect(i,-6,11,12)
    }
    c.drawImage(sprites.plate,track.end-51,-51,102,102)
  })
  for(const [x,z,w] of platforms(g.tick).slice(1)){
    const k=scaleAt(x,trail.y)
    oval(...point(x+z*.12,trail.y),w*.47*k,64*cam.pitch*k,'#2e374347')
  }
  for(const p of [rock(g),...friends.filter((f,i)=>!g.caught[i])]){
    const k=scaleAt(p.x,p.y)
    oval(...point(p.x,p.y),27*k,21*cam.pitch*k,'#43304561')
  }
}
function burst(p,age,color){
  if(!(age>=0 && age<28)) return
  const t=age/28
  for(let j=0;j<10;j++){
    const angle=j*2.4,r=16+43*t
    const [x,y]=point(p.x+r*Math.cos(angle),p.y+r*Math.sin(angle),p.z+12+t*(52+j*6))
    const size=(1-t)*cam.zoom*4
    c.fillStyle=j%2?color:'#fffdd1'
    c.fillRect(x-size,y-size*.35,size*2,size*.7)
    c.fillRect(x-size*.35,y-size,size*.7,size*2)
  }
}
function person(g,p,i){
  if(p.bubble){
    const z=p.z+Math.sin(g.tick/18)*5
    sprite('orb',p.x,p.y,z,68)
    sprite(actors[g.outfits[i]][0],p.x,p.y,z+16,37)
    return
  }
  const stood=g.mode==='town' && distance(p,rock(g))<53 && p.z>=54
  const air=p.z>0 && !stood || p.vz!==0
  const walk=p.walking && !['meet','orb'].includes(g.mode)
  const frame=Math.floor(p.stride/(p.running?15:12))
  const hop=walk && !air?Math.abs(Math.sin(p.stride/9))*3:0
  let pose
  if(p.changed){
    const animal=friends[p.last].id
    pose=air || (walk && frame%2)?stridePose[animal]:animal
  }else{
    let cell=clips.idle[(g.tick+43*i)%226<6?1:0]
    if(walk) cell=clips[p.running?'run':'walk'][frame%4]
    if(p.away && (g.mode==='town'||g.mode==='inside')) cell=clips.back[walk?frame%2:0]
    if(air) cell=clips.jump[p.vz>0?0:1]
    if(g.mode==='orb' && i===g.caster) cell=clips.cast[g.age<7?0:1]
    pose=actors[g.outfits[i]][cell]
  }
  const foot=g.mode==='jump'?Math.max(0,...platforms(g.tick)
    .filter(([x,z,w])=>Math.abs(p.x-x)<=w/2 && z<=p.z).map(pad=>pad[1])):stood?54:0
  const radius=clamp(28-(p.z-foot)*.09,11,28)*scaleAt(p.x,p.y,foot)
  oval(...point(p.x,p.y,foot),radius,radius*Math.max(.17,cam.pitch),'#33213b75')
  const settle=g.tick-p.landed
  const scale=settle<8?1-.06*Math.sin(settle*Math.PI/8):1
  sprite(pose,p.x,p.y,p.z+hop,(p.changed?79:92)*scale,p.dir)
  if(i && p.changed) sprite('orb',p.x,p.y,p.z+75,20)
  burst(p,g.tick-p.transformed,'#fc84da')
  if(g.mode==='jump' || g.mode==='town' || g.mode==='inside'){
    burst(p,settle,'#ffe5a1')
    if(g.tick-p.launched<10){
      const t=(g.tick-p.launched)/10
      oval(...point(p.x,p.y,foot),32+15*t,4*(1-t),'#fff2be9c')
    }
  }
  if(!i) burst(p,g.tick-g.wonAt,'#ffbd3e')
}
function creature(g,f,i){
  const p=g.players[0]
  const feeding=g.focus===i && g.mode==='meet'
  const casting=g.focus===i && g.mode==='orb'
  const t=g.age-g.meal
  const leap=feeding && f.window && ready(g)?55*Math.sin(Math.PI*(t-f.window[0])/(f.window[1]-f.window[0])):0
  if(!casting || g.age<21) sprite(leap?'bunLeap':f.id,f.x,f.y,leap,82,p.dir===1 && (feeding||casting)?-1:p.x<f.x?-1:1)
  if((feeding && g.fed && t<31) || casting){
    const u=Math.min(1,casting?g.age/21:t/30)
    const from=g.players[casting?g.caster:g.feeder]
    sprite(casting?'orb':'berry',from.x+(f.x-from.x)*u,from.y+(f.y-from.y)*u,
      20+45*Math.sin(Math.PI*u),casting?35+u**8*55:29)
  }
  if(casting) burst({...f,z:0},g.age-20,'#8affff')
  if(feeding && ready(g)) sprite('star',f.x,f.y,leap+82,26)
}
function stack(x,y,z,w){
  shelf.forEach((layer,i)=>tile(layer,x,y,z-6*(7-i),w,190))
  for(const side of [-1,1]) sprite('vine',x+side*w*.22,y+91,z-w*.23,w*.56,side)
}
function tree(g,id,x,y,w){
  const kind=id==='pine'?'fir':x%3===0?'oak':'blossom'
  // Trunk and forks share a local origin with the crown layers.
  sprite('trunk',x,y,0,w*.63)
  const wind=Math.sin(g.tick/62+x)*2
  const layers=crowns[id].map(([a,b,z,d])=>[x+a*w+wind*z,y+b*w,z*w,d*w])
  layers.sort(([u,v,h],[a,b,z])=>depth(u,v)-depth(a,b)+(h-z)*cam.pitch)
  for(const [u,v,h,d] of layers) sprite(kind,u,v,h,d,u<x?-1:1)
}
function objects(g){
  const list=[]
  for(const [id,x,y,w] of gardenProps){
    add(x,y,()=>{
      if(id==='lamp'){
        c.globalAlpha*=1-cam.side*.92
        const [u,v]=point(x,y,w*.7)
        const r=w*.5*cam.zoom
        const light=c.createRadialGradient(u,v,0,u,v,r)
        light.addColorStop(0,'#ffe45c98')
        light.addColorStop(1,'#ffd35500')
        oval(u,v,r,r,light)
      }
      sprite(id,x,y,0,w)
    })
  }
  for(const [j,[id,x,y,w]] of scenery.entries()){
    for(let n=0;n<4;n++){
      const u=x+(n-1.5)*w*.28,v=y+w*(id==='house'?.51:.19)+16*Math.sin(j+n)
      const plant=['fern','flowers','mushrooms','flowers'][(n+j)%4]
      if(land(u,v,0))add(u,v,()=>sprite(plant,u,v,0,35+9*Math.cos(n*5+j)))
    }
  }
  function add(x,y,draw){
    const [u]=point(x,y)
    if(u>-280 && u<1240) list.push([depth(x,y),draw])
  }
  for(const [id,x,y,w] of scenery){
    add(x,y,()=>{
      c.save()
      const d=depth(x,y)
      if(d>0 && d<=100) c.globalAlpha*=1-cam.side*.97
      if(d>0 && d*cam.pitch<w && Math.abs(point(x,y)[0]-480)<w*.5) c.globalAlpha*=.19
      if(id==='house') cottage(x,y,w)
      else tree(g,id,x,y,w)
      c.restore()
    })
  }
  for(const {door} of houses){
    add(door.x,door.y,()=>{
      if(cam.side<.2) sprite('crystal',door.x,door.y,8+3*Math.sin(g.tick/21),23)
    })
  }
  for(const [i,[x,z,w]] of platforms(g.tick).entries()){
    if(i===0) continue
    add(x,trail.y-3,()=>{
      const p=g.players[0]
      if(g.mode==='town' && Math.abs(p.x-x)<w*.65 && p.y<0 && p.y>-z*2-90) c.globalAlpha=.3
      stack(x,trail.y,z,w)
      if(i===ledges.length-1 && !g.finished) sprite('star',x,trail.y,z+18+5*Math.sin(g.tick/15),50)
    })
  }
  for(const x of [river[0]+11,river[1]-11]){
    for(const y of [-67,67])add(x,y,()=>{
      for(let z=0;z<=42;z+=2)oval(...point(x,y,z),9*cam.zoom,5*cam.zoom,z===42?'#ffcf77':z%14<4?'#d69757':'#713931')
    })
  }
  add(g.stone,-54,()=>{
    sprite('rock',g.stone,0,0,77)
    burst({...rock(g),z:35},g.tick-g.pressedAt,'#ffe360')
  })
  friends.forEach((f,i)=>add(f.x,f.y,()=>{
    if(g.caught[i] && g.mode==='town') sprite('orb',f.x,f.y,6+Math.sin(g.tick/16)*4,46)
    else if(!g.caught[i] || g.focus===i && ['meet','orb'].includes(g.mode)) creature(g,f,i)
  }))
  g.players.forEach((p,i)=>add(p.x,p.y,()=>person(g,p,i)))
  list.sort((a,b)=>a[0]-b[0])
  for(const [d,draw] of list){
    c.save()
    if(d>100) c.globalAlpha*=1-.96*cam.side
    if(d<-160 && cam.side>.5) c.filter='blur(3px)'
    draw()
    c.restore()
  }
}
function cue(g){
  const p=g.players[0],f=friends[g.focus]
  if(g.mode==='meet'){
    const help=g.players[1].bubble?'':'   ·   P2 Enter'
    if(ready(g)) return 'G   •   Cast your orb!'+help
    if(g.fed && g.age-g.meal<42) return 'Crunch…'
    if(g.fed && f.retreat) return (p.dir===1?'A':'D')+'   •   Step back to give Bramble space'
    return (f.window?'F   •   Feed Pip, then catch the leap':'F   •   Offer Bramble a berry')+help
  }
  if(g.mode==='orb') return f.name+' joined you!'
  if(g.mode==='inside') return houses[g.room].name+'    •    Esc to leave'
  if(g.mode==='jump' && g.finished) return 'Star collected!   •   Esc to explore'
  if(g.mode==='jump') return 'Hold Space to spring   ·   A D to move   ·   Esc to leave'
  const door=doorway(p)
  if(door>=0) return 'F   •   Enter '+houses[door].name
  const i=nearby(g)
  if(i>=0){
    if(!g.caught[i])return 'F   •   Meet '+friends[i].name
    return 'F   Visit '+friends[i].name+(p.changed?'':'     T   Become '+friends[p.last].name)
  }
  if(g.caught[1] && onTrail(p))return 'F   •   '+(g.won?'Replay':'Take')+' the sky trail'
  if(g.won)return 'Star found!   •   Visit a cottage or a friend'
  if(!g.caught[0])return 'WASD   Walk     Shift   Run     Space   Jump     Q / E   Turn view'
  if(!p.changed)return 'T   •   Become '+friends[p.last].name
  if(g.stone===track.end && p.x<track.end)return 'Run and jump over the block or walk around it'
  if(g.stone<track.end){
    if(p.x>g.stone-25 || Math.abs(p.y)>42) return 'Line up on the left side of the block'
    return 'Walk right to push the block onto the switch'
  }
  if(!g.caught[1])return 'Cross the bridge to find Pip'
  return 'Follow the path east to the sky trail'
}
export function render(g){
  if(g.mode==='choose')return wardrobe(g)
  camera(g)
  if(g.mode==='inside') interior(g)
  else {
    groundPlane(g)
    objects(g)
  }
  const text=cue(g)
  c.font='bold 17px system-ui, sans-serif'
  const w=c.measureText(text).width+42
  c.fillStyle='#281f40ed'
  c.strokeStyle='#f6c384'
  c.lineWidth=2
  c.beginPath()
  c.roundRect(480-w/2,479,w,42,21)
  c.fill()
  c.stroke()
  c.fillStyle='#fff0ba'
  c.textAlign='center'
  c.fillText(text,480,506)
  if(g.mode==='meet' && ready(g) && friends[g.focus].window){
    const [a,b]=friends[g.focus].window
    const half=(b-g.age+g.meal)/(b-a)*(w/2-18)
    c.fillStyle='#6effce'
    c.fillRect(480-half,513,2*half,3)
  }
}

function panel(x,y,w,h,r,color,stroke){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fillStyle=color
  c.fill()
  c.strokeStyle=stroke
  c.lineWidth=2
  c.stroke()
}
function label(text,x,y,size,color,font='system-ui'){
  c.textAlign='center'
  c.font='bold '+size+'px '+font
  c.fillStyle=color
  c.fillText(text,x,y)
}
function wardrobe(g){
  c.drawImage(valley,0,0,960,540)
  const shade=c.createLinearGradient(0,0,0,540)
  shade.addColorStop(0,'#201431aa')
  shade.addColorStop(1,'#190e27ee')
  c.fillStyle=shade
  c.fillRect(0,0,960,540)
  label('A D V E N T U R E    T O W N',480,40,15,'#ffdd98')
  label('Choose your princess',480,93,44,'#fff1d2','Georgia,serif')
  styles.forEach((name,i)=>{
    const x=198+i*282
    const selected=g.outfits.includes(i)
    panel(x-130,120,260,270,18,selected?'#39243cef':'#251e36db',selected?'#ffd180':'#816478')
    const light=c.createRadialGradient(x,236,4,x,236,125)
    light.addColorStop(0,['#ce5670','#37a78a','#af63bd'][i])
    light.addColorStop(1,'#391e4100')
    oval(x,236,126,126,light)
    oval(x,298,63,10,'#140d29aa')
    c.drawImage(actors[i][0],x-89,134,178,178)
    label(name,x,333,21,'#ffe9bd','Georgia,serif')
    for(let j=0;j<2;j++)if(g.outfits[j]===i){
      const u=x+(g.outfits[0]===g.outfits[1]?j*66-33:0)
      panel(u-26,348,52,27,13,j?'#146667':'#a33755','#ffd59a')
      label('P'+(j+1),u,367,15,'#fff5db')
    }
  })
  label('P1   A / D          P2   Left / Right',480,426,17,'#ffebc7')
  panel(330,447,300,49,24,'#ffe0a4','#fff4cb')
  label('Space    •    Start exploring',480,478,19,'#382036')
  label('C   Change characters in town',480,524,14,'#ffedce')
}

function interior(g){
  const room=houses[g.room]
  const glow=c.createRadialGradient(480,260,60,480,260,510)
  glow.addColorStop(0,'#623c49')
  glow.addColorStop(1,'#1e142b')
  c.fillStyle=glow
  c.fillRect(0,0,960,540)
  const q=point
  const floor=(x,y,w,h,z,color)=>poly(color,q(x,y,z),q(x+w,y,z),q(x+w,y+h,z),q(x,y+h,z))
  poly('#422538',q(-278,186),q(278,186),q(278,186,-26),q(-278,186,-26))
  for(let j=0;j<12;j++){
    const y=-186+31*j
    floor(-278,y,556,31,0,j%2?'#bd784c':'#d0915b')
    for(let x=-230+(j%3)*47;x<275;x+=162){
      c.beginPath()
      c.moveTo(...q(x,y));c.lineTo(...q(x,y+31))
      c.strokeStyle='#885238';c.stroke()
    }
  }
  floor(-160,-73,320,171,1,'#f2bf7b')
  floor(-154,-67,308,159,2,room.color)
  floor(-134,-49,268,123,3,'#e6a655')
  floor(-130,-45,260,115,4,room.color)
  floor(-66,134,132,54,2,room.color)
  const wall=(x,y,u,v,z,h,color)=>poly(color,q(x,y,z),q(u,v,z),q(u,v,z+h),q(x,y,z+h))
  for(const [x,y,u,v,color] of [[-278,-186,278,-186,'#e7ae75'],[-278,-186,-278,186,'#ae6849'],[278,-186,278,186,'#f5c882']]){
    wall(x,y,u,v,0,154,color)
    wall(x,y,u,v,0,45,'#925130')
    for(const h of [40,141])wall(x,y,u,v,h,14,'#613442')
  }
  for(const x of [-278,-95,95,264]) wall(x,-185,x+14,-185,0,154,'#7a4335')
  // Corner shade and warm pools of light on the timber floor.
  for(const [id,x,y,w] of room.items){
    if(['hearth','oven','window','bench'].includes(id)){
      const [u,v]=q(x,y,27)
      const light=c.createRadialGradient(u,v,4,u,v,w*1.28)
      light.addColorStop(0,'#ffd377be')
      light.addColorStop(1,'#f2b13500')
      oval(u,v,w*1.28,w*1.28,light)
    }
  }
  for(const [id,x,y,w] of room.items){
    if(id!=='window')oval(...q(x,y),w*.45,w*.12,'#3921316b')
  }
  const draws=room.items.map(([id,x,y,w])=>[depth(x,y),()=>sprite(id,x,y,id==='window'?42:0,w)])
  g.players.forEach((p,i)=>draws.push([depth(p.x,p.y),()=>person(g,p,i)]))
  for(const [,draw] of draws.sort((a,b)=>a[0]-b[0]))draw()
  const p=g.players[0]
  if(Math.abs(p.x)<88 && p.y>88) label('F   Exit',...q(0,157),14,'#fff6ca')
}
