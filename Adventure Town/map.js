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
  [[238,238],[-215,238],[-246,210],[0,0],[268,-268]],
  [[0,0],[370,0],[520,-74],[786,-74],[908,0],[959,0]],
  [[1143,0],[1450,0],[1810,0]],
  [[1300,-120],[1420,0],[1680,260],[1810,130],[1810,0]],
  [[1430,0],[1740,-310]]
]
// Houses face the southwest or southeast path. All props share the ground plane.
export const scenery=[
  ['house',-266,-288,215],['house',270,-325,250],['house',577,-233,166],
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
