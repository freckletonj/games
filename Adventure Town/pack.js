// Normalize a generated 4 by 4 RGBA sheet to common foot and crown anchors.
import {createRequire} from 'node:module'
import {slots,gardenSlots,furnishings} from './art.js'
import assert from 'node:assert/strict'
const sharp=createRequire(import.meta.url)('sharp')
const [source,name]=process.argv.slice(2)
const actor=name.startsWith('hero')
const names=actor?Array.from({length:16},(_,i)=>name+i):{garden:gardenSlots,poses:slots,furniture:furnishings}[name]
assert.ok(names,'Choose poses, garden, furniture or heroN')
const out='dist/'+name+'.webp'
const {width,height,hasAlpha}=await sharp(source).metadata()
assert.ok(hasAlpha && width===height,'Expected a square RGBA sheet')
const size=160, layers=[]
for(const [i,id] of names.entries()){
  const x=i%4,y=Math.floor(i/4)
  const left=Math.round(x*width/4),top=Math.round(y*height/4)
  const cell=sharp(source).extract({left,top,width:Math.round((x+1)*width/4)-left,height:Math.round((y+1)*height/4)-top})
  const {data,info}=await cell.ensureAlpha().raw().toBuffer({resolveWithObject:true})
  // This sheet has a translucent matte. Exclude it from both bounds and pixels.
  if(name==="hero0") for(let j=3;j<data.length;j+=4) data[j]=data[j]<230?0:255
  let l=info.width,r=0,t=info.height,b=0
  for(let v=0;v<info.height;v++)for(let u=0;u<info.width;u++){
    if(data[(v*info.width+u)*4+3]<100) continue
    l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);b=Math.max(v,b)
  }
  assert.ok(r-l>20 && b-t>20,id+' is empty')
  if(!actor)assert.ok(l>0 && t>0 && r<info.width-1 && b<info.height-1,id+' touches a cell boundary')
  const tile=await sharp(data,{raw:info}).extract({left:l,top:t,width:r-l+1,height:b-t+1})
    .resize(150,actor?[140,140,123,135,138,140,138,140,127,126,127,126,140,138,116,129][i]:140,{fit:'inside'}).png().toBuffer({resolveWithObject:true})
  layers.push({input:tile.data,left:x*size+Math.floor((size-tile.info.width)/2),top:y*size+150-tile.info.height})
}
await sharp({create:{width:size*4,height:size*4,channels:4,background:'#00000000'}})
  .composite(layers).webp({quality:95}).toFile(out)
