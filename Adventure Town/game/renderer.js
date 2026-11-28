import { sunDirection } from "./lighting.js";
// Pixelated WebGL renderer: no external engine or runtime service.
// Keep whole triangles together. Bounds include every vertex, including triangles
// spanning cells, so an object cannot disappear at a cell boundary.
export function sceneBatches(vertices) {
  const cells = new Map();
  for (let i = 0; i < vertices.length; i += 18) {
    const x = (vertices[i] + vertices[i + 6] + vertices[i + 12]) / 3;
    const z = (vertices[i + 2] + vertices[i + 8] + vertices[i + 14]) / 3;
    const wide = [0, 1, 2].some(
      (c) =>
        Math.max(vertices[i + c], vertices[i + c + 6], vertices[i + c + 12]) -
          Math.min(vertices[i + c], vertices[i + c + 6], vertices[i + c + 12]) >
        4,
    );
    // Large terrain faces must not enlarge a town object's culling bounds.
    const key = wide ? "terrain" : Math.floor(x / 4) + "," + Math.floor(z / 4);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(i);
  }
  const data = new Float32Array(vertices.length),
    batches = [];
  let offset = 0;
  for (const triangles of cells.values()) {
    const min = [Infinity, Infinity, Infinity],
      max = [-Infinity, -Infinity, -Infinity];
    const first = offset / 6;
    for (const i of triangles) {
      data.set(vertices.subarray(i, i + 18), offset);
      offset += 18;
      for (let v = 0; v < 18; v += 6)
        for (let c = 0; c < 3; c++) {
          min[c] = Math.min(min[c], vertices[i + v + c]);
          max[c] = Math.max(max[c], vertices[i + v + c]);
        }
    }
    batches.push({ first, count: offset / 6 - first, min, max });
  }
  return { data, batches };
}
export function batchVisible(batch, cam, width, height) {
  const center = batch.min.map(
    (v, i) => (v + batch.max[i]) / 2 - cam.target[i],
  );
  const half = batch.min.map((v, i) => (batch.max[i] - v) / 2);
  return [cam.right, cam.up].every((axis, i) => {
    const position = center.reduce((sum, v, c) => sum + v * axis[c], 0);
    const extent = half.reduce((sum, v, c) => sum + v * Math.abs(axis[c]), 0);
    return (
      Math.abs(position) <=
      (i === 0 ? width : height) / (2 * cam.scale) + extent
    );
  });
}
// Sun projection is fitted to each whole scene, independently of the camera.
// Offscreen trees/buildings still cast shadows into the visible area.
const sunDir = sunDirection;
const sunRight = [sunDir[2], 0, -sunDir[0]].map(
  (v) => v / Math.hypot(sunDir[0], sunDir[2]),
);
const sunUp = [
  sunDir[1] * sunRight[2],
  sunDir[2] * sunRight[0] - sunDir[0] * sunRight[2],
  -sunDir[1] * sunRight[0],
];
const sunProjection = `
  uniform vec3 sunRight, sunUp, sunDir, sunMin, sunSpan;
  vec3 sunlight(vec3 p) {
    return (vec3(dot(p,sunRight),dot(p,sunUp),-dot(p,sunDir))-sunMin)/sunSpan;
  }
`;
function shaderProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.bindAttribLocation(program, 1, "c");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  return program;
}
function sunUniforms(gl, program, shadow) {
  for (const [name, value] of Object.entries({
    sunDir,
    sunRight,
    sunUp,
    sunMin: shadow.min,
    sunSpan: shadow.span,
  }))
    gl.uniform3fv(gl.getUniformLocation(program, name), value);
}
export function shadowBounds(vertices) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  const axes = [sunRight, sunUp, sunDir.map((v) => -v)];
  for (let i = 0; i < vertices.length; i += 6)
    for (let a = 0; a < 3; a++) {
      const value =
        axes[a][0] * vertices[i] +
        axes[a][1] * vertices[i + 1] +
        axes[a][2] * vertices[i + 2];
      min[a] = Math.min(min[a], value);
      max[a] = Math.max(max[a], value);
    }
  // Margin also makes flat test scenes have a nonzero depth range.
  return {
    min: min.map((v) => v - 0.5),
    span: max.map((v, i) => v - min[i] + 1),
  };
}
function bakeSunShadow(gl, program, buffer, vertices) {
  const shadow = {
    ...shadowBounds(vertices),
    size: 1024,
    texture: gl.createTexture(),
  };
  gl.bindTexture(gl.TEXTURE_2D, shadow.texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    shadow.size,
    shadow.size,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, filter, gl.NEAREST);
  for (const edge of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, edge, gl.CLAMP_TO_EDGE);
  const framebuffer = gl.createFramebuffer(),
    depth = gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    shadow.texture,
    0,
  );
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(
    gl.RENDERBUFFER,
    gl.DEPTH_COMPONENT16,
    shadow.size,
    shadow.size,
  );
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    depth,
  );
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error("Sun shadow framebuffer is incomplete");
  gl.useProgram(program);
  sunUniforms(gl, program, shadow);
  gl.viewport(0, 0, shadow.size, shadow.size);
  gl.clearColor(1, 1, 1, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DITHER); // Packed depth must retain exact channel values.
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.1, 2);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.enable(gl.DITHER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(framebuffer);
  gl.deleteRenderbuffer(depth);
  return shadow;
}
export function webRenderer(gl, canvas, staticVerts) {
  if (!gl.getExtension("OES_standard_derivatives"))
    throw Error("Surface derivatives are required for sun shadows");
  const sunProgram = shaderProgram(
    gl,
    `attribute vec3 p;${sunProjection}void main(){gl_Position=vec4(sunlight(p)*2.0-1.0,1.0);}`,
    `precision highp float;void main(){
      vec4 encodedDepth=fract(gl_FragCoord.z*vec4(16777216.0,65536.0,256.0,1.0));
      encodedDepth-=encodedDepth.xxyz*vec4(0.0,0.00390625,0.00390625,0.00390625);
      // Match base-256 packing to normalized 8-bit texture storage.
      gl_FragColor=encodedDepth*(256.0/255.0);
    }`,
  );
  const program = shaderProgram(
    gl,
    `attribute vec3 p,c;uniform vec3 target,right,up,dir;uniform vec2 scale;
    varying vec3 col,world,sunPoint;${sunProjection}
    void main(){vec3 d=p-target;gl_Position=vec4(dot(d,right)*scale.x,dot(d,up)*scale.y,-dot(d,dir)/40.0,1.0);
      col=c;world=p;sunPoint=sunlight(p);}`,
    `#extension GL_OES_standard_derivatives : enable
    precision highp float;
    varying vec3 col,world,sunPoint;uniform vec3 tint;uniform sampler2D shadowMap;uniform vec2 surface;
    float hash(vec2 p){
      vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float grain(vec2 p){
      vec2 cell=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),f.x),f.y);
    }
    float shadowAt(vec2 offset,vec2 slope){
      vec2 uv=(floor((sunPoint.xy+offset*surface.y)/surface.y)+.5)*surface.y;
      float receiver=sunPoint.z+dot(uv-sunPoint.xy,slope);
      float depth=dot(texture2D(shadowMap,uv),vec4(0.000000059604645,0.000015258789,0.00390625,1.0))*(255.0/256.0);
      return step(depth+0.00015,receiver);
    }
    void main(){
      // Compare against the receiving plane at each sampled texel center.
      // This avoids striped self-shadow artifacts on sloping surfaces.
      vec3 dx=dFdx(sunPoint),dy=dFdy(sunPoint);
      float determinant=dx.x*dy.y-dx.y*dy.x;
      vec2 slope=vec2(0);
      if(abs(determinant)>1e-12)
        slope=vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/determinant;
      if(tint.r>0.0){
        if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.0)<1.0)discard;
        gl_FragColor=vec4(tint,1.0);
      }else{
        float shadow=0.0;
        if(sunPoint.x>0.0&&sunPoint.x<1.0&&sunPoint.y>0.0&&sunPoint.y<1.0&&sunPoint.z>0.0&&sunPoint.z<1.0){
          for(int y=0;y<2;y++)for(int x=0;x<2;x++)
            shadow+=shadowAt((vec2(float(x),float(y))*2.0-1.0)*.8,slope);
          shadow*=.25;
        }
        vec2 samplePoint=world.xz+world.y*vec2(.61,.83);
        float detail=1.0;
        if(surface.x>.5)detail+=.08*(grain(samplePoint*1.7)-.5)+.02*(hash(floor(samplePoint*14.0))-.5);
        gl_FragColor=vec4(col*mix(vec3(1),vec3(.69,.77,.87),shadow)*detail,1.0);
      }
    }`,
  );
  const loc = {};
  for (const n of [
    "target",
    "right",
    "up",
    "dir",
    "scale",
    "tint",
    "shadowMap",
    "surface",
  ])
    loc[n] = gl.getUniformLocation(program, n);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const sb = gl.createBuffer(),
    db = gl.createBuffer(),
    scenes = new WeakMap();
  let batches,
    shadow,
    visibleTriangles = 0;
  function setScene(vertices) {
    if (!scenes.has(vertices)) scenes.set(vertices, sceneBatches(vertices));
    const scene = scenes.get(vertices);
    batches = scene.batches;
    gl.bindBuffer(gl.ARRAY_BUFFER, sb);
    gl.bufferData(gl.ARRAY_BUFFER, scene.data, gl.STATIC_DRAW);
    // The sun and scenery are fixed. Bake once per room, then reuse while playing.
    if (!scene.shadow)
      scene.shadow = bakeSunShadow(gl, sunProgram, sb, scene.data);
    shadow = scene.shadow;
    gl.useProgram(program);
    sunUniforms(gl, program, shadow);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, shadow.texture);
    gl.uniform1i(loc.shadowMap, 0);
  }
  setScene(staticVerts);
  function draw(buffer, count, first = 0) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.drawArrays(gl.TRIANGLES, first, count / 6);
  }
  return {
    name: "WebGL",
    setScene,
    visibleTriangles: () => visibleTriangles,
    draw(cam, character, fx, npcs) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.73, 0.85, 0.9, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const n of ["target", "right", "up", "dir"])
        gl.uniform3fv(loc[n], cam[n]);
      gl.uniform2f(
        loc.scale,
        (cam.scale * 2) / canvas.width,
        (cam.scale * 2) / canvas.height,
      );
      gl.uniform3fv(loc.tint, [0, 0, 0]);
      gl.uniform2f(loc.surface, 1, 1 / shadow.size);
      visibleTriangles = 0;
      for (const batch of batches)
        if (batchVisible(batch, cam, canvas.width, canvas.height)) {
          draw(sb, batch.count * 6, batch.first);
          visibleTriangles += batch.count / 3;
        }
      gl.uniform2f(loc.surface, 0, 1 / shadow.size);
      gl.bindBuffer(gl.ARRAY_BUFFER, db);
      gl.bufferData(gl.ARRAY_BUFFER, fx, gl.DYNAMIC_DRAW);
      draw(db, fx.length);
      gl.bufferData(gl.ARRAY_BUFFER, npcs, gl.DYNAMIC_DRAW);
      draw(db, npcs.length);
      visibleTriangles += npcs.length / 18;
      gl.bufferData(gl.ARRAY_BUFFER, character, gl.DYNAMIC_DRAW);
      gl.depthFunc(gl.GREATER);
      gl.depthMask(false);
      gl.uniform3fv(loc.tint, [1, 0.83, 0.48]);
      draw(db, character.length);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      gl.uniform3fv(loc.tint, [0, 0, 0]);
      draw(db, character.length);
    },
  };
}
