import {islands,paths,scenery,friends,track,ledges,river} from "./map.js"
import {slots,gardenSlots} from "./art.js"
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
import {mkdirSync,writeFileSync} from 'node:fs'

mkdirSync('dist',{recursive:true})
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const animals=slots.slice(0,4).map((name,i)=>{
  const color=i<2?'pink':'orange',stride=[0,32,0,22][i]
  const bunny=name.startsWith('bun')
  return [-1,1].map(s=>oval(100+s*(18+stride),163-(s===1?stride/2:0),16,13,'sienna')).join('')
    + oval(100,126,43,33,color)+oval(100,85,51,47,color)
    + oval(119,95,35,29,'bisque')+oval(130,90,6,9,'black')
    + [-1,1].map(s=>oval(93+s*30,47,15,bunny?39:16,color)).join('')
})
const items=[
  oval(100,113,58,60,'crimson')+oval(119,48,32,12,'green'),oval(100,100,73,73,'cyan'),
  box(38,47,124,121,'grey'),oval(100,119,86,44,'gold'),
  box(95,69,10,102,'green')+oval(100,65,35,35,'white'),
  '<polygon points="100,12 123,68 184,74 139,116 152,177 100,146 48,177 61,116 16,74 77,68" fill="gold"/>']
function paint(name,w,h,body){
  const file='dist/'+name
  writeFileSync(file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)
  return sharp(file+".svg").png().toFile(file+".png")
}
await paint('ground',512,512,box(0,0,256,256,'#98b653')+box(256,0,256,256,'#eca557')+
  box(0,256,256,256,'#bd462e')+box(256,256,256,256,'#ffdf9c'))
await paint('valley',960,540,box(0,0,960,540,'skyblue')+
  oval(160,580,350,230,'teal')+oval(830,565,375,210,'lightgreen'))
const map=islands.map(i=>oval(i.x,i.y,i.rx,i.ry,'#98b653')).join('')+
  paths.map(line=>`<polyline points="${line.join(' ')}" fill="none" stroke="#eca557" stroke-width="94"/>`).join('')+
  box(river[0],-68,river[1]-river[0],136,'brown')+
  scenery.map(([id,x,y,w])=>id==='house'?
    `<polygon points="${x-w/2},${y} ${x},${y-w/2} ${x+w/2},${y} ${x},${y+w/2}" fill="tomato"/>`:
    oval(x,y,w*.17,w*.17,'teal')).join('')+
  friends.map(f=>oval(f.x,f.y,55,55,'pink')).join('')+
  box(track.start,-24,track.end-track.start,48,'gray')
await paint('map',1340,560,box(0,0,1340,560,'steelblue')+
  `<g transform="translate(220,280) scale(.4)">${map}</g>`)
await paint('trail',960,540,box(0,0,960,540,'skyblue')+
  ledges.map(([x,z,w,a])=>box(x-1680-w/2,430-z,w,42,'green')+box(x-1680-w/2-a,430-z,w+2*a,3,'gold')).join(''))

function princess(color,hair,pose){
  const step=pose===1?21:0
  return [-1,1].map(s=>oval(100+s*(17+step),173,13,10,'sienna')).join('')+
    oval(87,92,53,52,hair)+
    '<polygon points="100,76 149,162 48,162" fill="'+color+'"/>'+
    oval(101,154,51,11,color)+oval(101,76,46,45,hair)+
    (pose===2?'':oval(119,84,29,24,'bisque')+oval(130,81,4,7,'black'))+
    (pose===3?box(119,110,49,13,'bisque')+oval(167,105,14,14,'cyan'):'')+
    '<polygon points="71,38 64,14 85,26 101,8 114,26 134,14 126,38" fill="gold"/>'
}
const garden=gardenSlots.slice(0,8).map((_,i)=>princess(i<4?'#e94872':'#399bdb',i<4?'#f6a939':'#48264a',i%4))
garden.push(oval(100,100,85,77,'pink'),oval(100,100,84,78,'yellowgreen'),
  oval(100,100,81,80,'teal'),oval(100,125,84,50,'green'),
  oval(100,130,79,49,'green')+oval(100,99,48,34,'crimson'),
  oval(100,130,82,42,'green')+oval(100,104,32,26,'pink'),
  box(93,60,14,126,'brown')+box(69,33,62,56,'orange'),
  '<polygon points="100,19 150,85 100,171 50,85" fill="violet"/>')
await paint('garden',800,800,garden.map((s,i)=>`<g transform="translate(${i%4*200},${Math.floor(i/4)*200})">${s}</g>`).join(''))
const grove=[...animals,
  box(71,14,58,147,'brown')+oval(100,162,68,20,'brown'),
  box(54,80,92,80,'brown')+oval(100,80,46,23,'tan'),
  ...items,
  box(18,73,164,56,'red'),box(12,50,176,43,'green'),
  oval(100,115,63,49,'tomato'),oval(100,105,78,55,'green')]
await paint('poses',800,800,grove.map((s,i)=>`<g transform="translate(${i%4*200},${Math.floor(i/4)*200})">${s}</g>`).join(''))

const strides=[0,0,0,0,15,2,15,2,26,12,26,12,0,14,23,12]
const motion=strides.map((stride,i)=>{
  const back=i===12||i===13, cast=i===2||i===3
  return [-1,1].map(s=>oval(100+s*(13+stride),168-(i>=14?12:(i%2?7:0)*(s+1)/2),14,11,'sienna')).join('')+
    oval(84,93,49,51,'#f6a939')+
    '<polygon points="100,76 145,150 45,150" fill="#cf4275"/>'+
    oval(100,77,44,45,'#f6a939')+
    (back?'':oval(119,86,30,25,'bisque')+oval(131,82,4,7,'black'))+
    (cast?oval(153,105-i*6,18,18,'skyblue'):'')+
    '<polygon points="71,44 66,20 89,35 101,14 114,35 134,20 126,44" fill="gold"/>'
})
await paint('motion',800,800,motion.map((s,i)=>`<g transform="translate(${i%4*200},${Math.floor(i/4)*200})">${s}</g>`).join(''))
const furniture=Array.from({length:16},(_,i)=>{
  const w=i<8?152:96,h=i<4?145:i<8?87:105
  return box(100-w/2,170-h,w,h,'#9d573e')+box(100-w/2,170-h,w,18,'#eda965')+box(100-w*.37,192-h,w*.74,h-35,'#633849')
})
await paint('furniture',800,800,furniture.map((s,i)=>`<g transform="translate(${i%4*200},${Math.floor(i/4)*200})">${s}</g>`).join(''))
