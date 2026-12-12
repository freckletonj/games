import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const draft=process.argv.includes('--draft')
const files=['ground','poses','valley','garden','furniture','hero0','hero1','hero2']
const images=files.map(name=>{
  const ext=draft?'png':'webp'
  const file=(draft?'dist/':'art/')+(draft&&name.startsWith('hero')?'motion':name)+'.'+ext
  return 'data:image/'+ext+';base64,'+readFileSync(file).toString('base64')
})
// Flat ES modules with unique bindings, in dependency order.
const source=['map','art','engine','landscape','view','play'].map(name=>
  readFileSync(name+'.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
).join('\n')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/'+(draft?'draft':'adventure-town')+'.html',`<!doctype html>
<meta charset="utf-8"><title>Adventure Town · The Orchard Star</title>
<style>body{background:#142f37;margin:0;height:100vh;display:grid;place-items:center}
canvas{width:min(100vw,177.77778vh);aspect-ratio:16/9}</style>
<canvas width="960" height="540" aria-label="Adventure Town"></canvas>
<script type="module">
const [ground,atlas,valley,gardenAtlas,furnitureAtlas,...heroes]=await Promise.all(${JSON.stringify(images)}.map(async src=>{
 const img=new Image()
 img.src=src
 await img.decode()
 return img
}))
${source}
</script>`)
