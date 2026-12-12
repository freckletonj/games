import {frames} from "./map.js"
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
  box(31,80,138,96,'bisque')+ '<polygon points="10,90 100,10 190,90" fill="coral"/>',
  oval(100,113,58,60,'crimson')+oval(119,48,32,12,'green'),oval(100,100,73,73,'cyan'),
  box(38,47,124,121,'grey'),oval(100,119,86,44,'gold'),
  box(10,73,180,59,'brown')+box(10,65,180,16,'green'),
  '<polygon points="100,12 123,68 184,74 139,116 152,177 100,146 48,177 61,116 16,74 77,68" fill="gold"/>')
function paint(name,w,h,body){
  const file='dist/'+name
  writeFileSync(file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)
  return sharp(file+".svg").png().toFile(file+".png")
}
await paint('poses',800,800,cells.map((c,i)=>`<g transform="translate(${i%4*200},${Math.floor(i/4)*200})">${c}</g>`).join(''))
await paint('ground',960,540,box(0,0,960,540,'#a4da61')+[-1,1].map(s=>`<path d="M0 ${270+s*240} L960 ${270-s*240}" stroke="#edcf90" stroke-width="55"/>`).join(''))
await paint('valley',960,540,box(0,0,960,540,'skyblue')+
  oval(160,500,350,290,'teal')+oval(830,505,375,340,'lightgreen'))
function stamp(id,x,y,w){
  return `<g transform="translate(${x-w/2},${y-w*.94}) scale(${w/200})">${cells[slots.indexOf(id)]}</g>`
}
for(const [room,f] of Object.entries(frames)){
  const objects=[...f.scenery,f.friend.concat(92),['rose',...f.start,82]]
  if(f.stone) objects.push(['rock',...f.stone,90],['plate',...f.switch,100])
  if(f.trail) objects.push(['star',...f.trail,68])
  const map=objects.sort((a,b)=>a[2]-b[2]).map(obj=>stamp(...obj)).join('')
  await paint(room,960,540,box(0,0,960,540,'#a4da61')+'<g transform="scale(.5)">'+map+'</g>')
  if(f.ledges){
    await paint(room+'-trail',960,540,box(0,0,960,540,'skyblue')+
      f.ledges.map(([x,y,w,a])=>stamp('ledge',x,y+w*.615,w)+box(x-w/2-a,y,w+2*a,3,'gold')).join(''))
  }
}
