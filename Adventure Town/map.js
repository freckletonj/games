// Projected ground pixels. One tile east is (+64,+32), south is (-64,+32).
export const project = (east, south) => [960+64*(east-south),540+32*(east+south)]
export const species = {
  cub: {name:'Honeycub', treats:2, power:'push', stride:'cubStep'},
  bun: {name:'Bloomtail', treats:1, power:'spring', stride:'bunLeap', window:[35,125]}
}
export const frames = {
  orchard: {
    title:'Applecross', start:[570,540], friend:['cub',...project(-1,1)],
    stone:[1152,540], switch:[1344,540], pushes:3,
    exit:{to:'summit', at:[1890,540], radius:100},
    scenery:[
      ['house',485,380,300],['house',1060,330,240],['tree',740,340,210],
      ['tree',240,620,245],['tree',450,850,265],['tree',864,920,245],
      ['house',1450,400,280],['tree',1670,340,190],['tree',1570,840,265],
      ['tree',80,300,185],['tree',1820,930,210],['tree',1170,845,170]
    ]
  },
  summit: {
    title:'Clover Heights', start:[130,540], friend:['bun',...project(-3,3)],
    trail:[960,540], jumpStart:110,
    // Platform center, surface y, width, horizontal travel amplitude.
    ledges:[[135,400,245,0],[415,292,170,54],[715,218,235,0]],
    scenery:[
      ['tree',270,370,275],['tree',445,310,190],['tree',650,410,210],
      ['tree',165,845,250],['tree',585,890,295],['tree',985,840,210],
      ['tree',1160,355,245],['tree',1490,670,310],['tree',1765,320,225],
      ['tree',1370,910,240],['tree',865,285,175]
    ]
  }
}
