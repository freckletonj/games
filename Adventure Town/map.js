// Ground coordinates in world units, positive y toward the viewer, z up.
export const islands = [
  {name:'Cider Quay',x:230,y:0,rx:740,ry:660},
  {name:'Bellflower Hill',x:1940,y:0,rx:810,ry:650}
]
export const river=[930,1170]
export const friends=[
  {id:'cub',name:'Bramble',x:210,y:0,meals:1,power:'push',retreat:48},
  {id:'bun',name:'Pip',x:1530,y:0,meals:1,power:'spring',window:[36,114]}
]
export const track={start:540,end:760,y:0}
export const trail={x:1810,y:0}
// Center x, surface height, width, horizontal oscillation
export const ledges=[[1810,0,180,0],[2030,88,134,46],[2260,170,152,0],[2490,228,170,0]]
export const paths=[
  [[-245,-245],[0,0],[238,238],[490,238],[786,-74]],
  [[238,238],[-215,238],[-246,210],[0,0],[305,-305]],
  [[0,0],[370,0],[520,-74],[786,-74],[908,0],[959,0]],
  [[1143,0],[1450,0],[1810,0]],
  [[1300,-120],[1420,0],[1680,260],[1810,130],[1810,0]],
  [[1430,0],[1740,-310]]
]
// Houses face the southwest or southeast path. All props share the ground plane.
export const scenery=[
  ['house',-266,-288,215],['house',318,-354,240],['house',577,-233,166],
  ['tree',-84,-300,174],['pine',80,-380,214],['tree',417,-308,168],
  ['tree',-385,-66,177],['pine',-387,128,176],['tree',-225,330,202],
  ['tree',46,418,194],['pine',110,463,176],['tree',357,344,202],
  ['pine',530,283,206],['tree',694,316,175],['tree',763,-225,160],
  ['pine',1290,-241,194],['tree',1440,-358,195],['house',1760,-356,222],
  ['pine',1560,-386,178],['tree',1260,243,201],['tree',1410,337,226],
  ['pine',1638,372,213],['tree',1890,435,220],['pine',2050,329,170],
  ['pine',2070,-333,232],['tree',2310,-247,171],['pine',2460,-303,225],
  ['tree',2340,377,217],['pine',2525,204,177]
]

// Local x, depth, height of base, diameter in fractions of the tree's size.
// The same crown clusters turn with the camera and cast a shared ground shadow.
export const crowns={
  tree:[[-.19,-.1,.32,.57],[.19,-.08,.29,.62],[0,.12,.29,.57],[-.06,0,.57,.61]],
  pine:[[0,0,.24,.83],[0,0,.43,.65],[0,0,.64,.46]]
}
export const gardenProps=[
  ['lamp',-143,-72,95],['lamp',130,-96,95],['lamp',875,-85,96],
  ['lamp',1205,-91,96],['lamp',1750,-89,92],
  ['roses',-232,-143,65],['roses',-182,-110,56],['roses',220,-143,60],
  ['shrub',361,-190,85],['shrub',389,-179,68],['roses',410,-153,42],
  ['roses',1295,120,56],['roses',1690,-205,62],
  ['crystal',1810,-80,59],['crystal',1833,-72,38]
]

// Local room coordinates. Each item has a sprite, center x, feet y and width.
const rooms=[
  ['Rose Cottage','#ad4061',[
    ['hearth',-183,-105,153],['window',20,-155,116],['bed',190,-85,167],
    ['sofa',-192,58,148],['tea',-72,18,75],['pot',229,120,76]]],
  ['Honeybun Bakery','#b35b29',[
    ['oven',-182,-110,152],['window',-15,-155,110],['books',184,-106,125],
    ['counter',-142,14,171],['cake',153,46,90],['basket',204,100,66]]],
  ['Clockwork Studio','#246674',[
    ['clock',-201,-93,151],['bench',-20,-100,177],['window',168,-155,110],
    ['chest',-182,89,92],['chair',100,-22,75],['bench',192,75,137]]],
  ['Moonleaf Apothecary','#68458d',[
    ['books',-178,-100,163],['window',0,-155,115],['books',176,-100,163],
    ['potion',-145,49,128],['pot',-228,112,73],['sofa',164,75,153]]]
]
export const houses=scenery.filter(([id])=>id==='house').map(([,x,y,w],i)=>{
  const [name,color,items]=rooms[i]
  return {name,color,items,x,y,w,door:{x:x-w*.36,y:y+w*.36}}
})
