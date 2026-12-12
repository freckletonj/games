import {islands,paths,scenery} from './map.js'
import {slots,gardenSlots,furnishings} from './art.js'

export function surface(w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingEnabled=false
  paint(ctx)
  return canvas
}
function unpack(atlas,names){
  return Object.fromEntries(names.map((id,i)=>{
    const s=atlas.width/4
    return [id,surface(s,s,b=>b.drawImage(atlas,i%4*s,Math.floor(i/4)*s,s,s,0,0,s,s))]
  }))
}
export const sprites={...unpack(atlas,slots),...unpack(gardenAtlas,gardenSlots),...unpack(furnitureAtlas,furnishings)}
const material=Array.from({length:4},(_,i)=>surface(192,192,b=>{
  const s=ground.width/2
  b.drawImage(ground,i%2*s+5,Math.floor(i/2)*s+5,s-10,s-10,0,0,192,192)
}))
export const roof=material[2]
export const walls=[0,1].map(side=>surface(128,96,b=>{
  b.drawImage(material[3],0,0,128,96)
  const fill=(color,...rect)=>{b.fillStyle=color;b.fillRect(...rect)}
  const timber='#713e36'
  for(const x of [0,119]) fill(timber,x,0,9,96)
  for(const y of [0,79,89]) fill(timber,0,y,128,7)
  fill('#4b253956',0,0,128,16)
  for(const x of side?[31,95]:[28,100]){
    fill(timber,x-14,30,28,36)
    fill('#3c3341',x-10,34,20,27)
    fill('#ffcf68',x-8,36,16,23)
    fill(timber,x-1,34,3,27)
    fill(timber,x-10,44,20,3)
    fill('#502938',x-17,64,34,6)
    fill('#4c853e',x-14,60,28,5)
    for(let i=-12;i<=12;i+=7) fill(i%2?'#fff4ab':'#e74745',x+i,58,4,5)
  }
  if(!side){
    fill(timber,46,25,36,71)
    fill('#26615f',51,30,26,66)
    fill('#183943',54,34,20,28)
    fill('#ffda83',58,38,12,20)
    fill('#ffc04b',70,68,4,4)
  }else fill('#3624474a',0,0,128,96)
}))
export const terrain=islands.map(({x,y,rx,ry})=>surface(2*rx,2*ry,b=>{
  b.translate(rx-x,ry-y)
  b.beginPath()
  b.ellipse(x,y,rx,ry,0,0,2*Math.PI)
  b.clip()
  b.fillStyle=b.createPattern(material[0],'repeat')
  b.fillRect(x-rx,y-ry,2*rx,2*ry)
  b.lineJoin=b.lineCap='round'
  for(const [width,color] of [[109,'#6c9a4877'],[96,'#d4ab6b'],[88,b.createPattern(material[1],'repeat')]]){
    b.strokeStyle=color
    b.lineWidth=width
    for(const line of paths){
      b.beginPath()
      for(const [u,v] of line) b.lineTo(u,v)
      b.stroke()
    }
  }
  // Bake the projected shade and contact occlusion separately from the ground tile.
  for(const [id,u,v,w] of scenery){
    const shade=b.createRadialGradient(u,v,4,u,v,w*.72)
    shade.addColorStop(0,'#14213993')
    shade.addColorStop(1,'#17333600')
    b.fillStyle=shade
    b.fillRect(u-w,v-w,2*w,2*w)
    b.save()
    b.translate(u,v)
    b.transform(1,-.08,-.58,.48,0,0)
    b.fillStyle='#30234556'
    b.beginPath()
    if(id==='house'){
      b.moveTo(-w*.51,0)
      b.lineTo(-w*.5,-w)
      b.lineTo(0,-w*1.52)
      b.lineTo(w*.55,-w)
      b.lineTo(w*.55,0)
      b.closePath()
    }else{
      b.ellipse(0,-w*.79,w*.44,w*.57,0,0,Math.PI*2)
    }
    b.fill()
    b.restore()
    b.fillStyle='#224e4752'
    b.beginPath()
    b.ellipse(u+w*.13,v+w*.05,w*.46,w*.32,-.25,0,2*Math.PI)
    b.fill()
  }
}))
// Horizontal sprites are stacked at their physical heights, including the turf lip.
export const shelf=['#44344b','#71464b','#9c5e46','#ba804b','#654436','#477135','#78a73a','grass'].map((color,i)=>
  surface(128,96,b=>{
    b.fillStyle=i===7?b.createPattern(material[0],'repeat'):color
    b.beginPath()
    b.roundRect(0,0,128,96,12)
    b.fill()
    if(i===7)return
    for(let x=4;x<126;x+=14){
      b.fillStyle=x%3?'#281b342b':'#ffde8852'
      b.fillRect(x,72,6,22)
    }
  }))
export const actors=heroes.map(sheet=>unpack(sheet,Array.from({length:16},(_,i)=>i)))
