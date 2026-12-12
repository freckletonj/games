import {islands,paths,scenery,friends,track,ledges,river} from "./map.js"
import {slots} from "./art.js"
import {poses} from './art.js'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
import {mkdirSync,writeFileSync} from 'node:fs'

mkdirSync('dist',{recursive:true})
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const cells=poses.map(([name,color,stride=0],i)=>{
  const bunny=name.startsWith('bun')
  return [-1,1].map(s=>oval(100+s*(18+stride),163-(s===1?stride/2:0),16,13,'sienna')).join('')
    + oval(100,126,43,33,color)+oval(100,85,51,47,color)
    + oval(119,95,35,29,'bisque')+oval(130,90,6,9,'black')
    + (i<4?oval(97,53,61,30,color):[-1,1].map(s=>oval(93+s*30,47,15,bunny?39:16,color)).join(''))
})
cells.push(box(87,80,26,96,'brown')+oval(100,78,76,68,'green'),
  box(87,90,25,86,"brown")+'<polygon points="18,145 100,10 182,145" fill="teal"/>',
  oval(100,113,58,60,'crimson')+oval(119,48,32,12,'green'),oval(100,100,73,73,'cyan'),
  box(38,47,124,121,'grey'),oval(100,119,86,44,'gold'),
  box(95,69,10,102,'green')+oval(100,65,35,35,'white'),
  '<polygon points="100,12 123,68 184,74 139,116 152,177 100,146 48,177 61,116 16,74 77,68" fill="gold"/>')
function paint(name,w,h,body){
  const file='dist/'+name
  writeFileSync(file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)
  return sharp(file+".svg").png().toFile(file+".png")
}
await paint('poses',800,800,cells.map((c,i)=>`<g transform="translate(${i%4*200},${Math.floor(i/4)*200})">${c}</g>`).join(''))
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
