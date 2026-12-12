// Each cell has a bottom center contact. Canonical poses face right.
export const poses = [
  ['rose','coral'], ['roseStep','coral',26], ['sky','skyblue'], ['skyStep','skyblue',26],
  ['bun','pink'], ['bunLeap','pink',32], ['cub','orange'], ['cubStep','orange',22]
]
export const props = ['tree','pine','berry','orb','rock','plate','flowers','star']
export const slots = [...poses.map(p=>p[0]), ...props]
