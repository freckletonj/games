// Optional real GPU check; shares the Playwright setup used by browser.cjs.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.ADVENTURE_CHROMIUM,
    args: [
      "--no-sandbox",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(
    pathToFileURL(resolve(__dirname, "../dist/adventure-town.html")).href,
  );
  await page.waitForFunction(() => window.gameState?.().fps > 0);
  const result = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const gl = canvas.getContext("webgl", { antialias: false });
    const data = [];
    function quad(a, b, c, d, color) {
      for (const point of [a, b, c, a, c, d]) data.push(...point, ...color);
    }
    const floorColor = [0.7, 0.75, 0.65];
    quad([-3, 0, -3], [-3, 0, 3], [3, 0, 3], [3, 0, -3], floorColor);
    const floor = new Float32Array(data);
    const p = [
      [-0.3, 0, -0.3],
      [0.3, 0, -0.3],
      [0.3, 0, 0.3],
      [-0.3, 0, 0.3],
      [-0.3, 1, -0.3],
      [0.3, 1, -0.3],
      [0.3, 1, 0.3],
      [-0.3, 1, 0.3],
    ];
    for (const face of [
      [4, 7, 6, 5],
      [0, 4, 5, 1],
      [1, 5, 6, 2],
      [2, 6, 7, 3],
      [3, 7, 4, 0],
    ])
      quad(...face.map((i) => p[i]), [0.8, 0.6, 0.4]);
    const scene = new Float32Array(data);
    let textures = 0;
    const createTexture = gl.createTexture.bind(gl);
    gl.createTexture = () => {
      textures++;
      return createTexture();
    };
    const renderer = webRenderer(gl, canvas, scene);
    const empty = new Float32Array();
    const camera = {
      target: [0, 0, 0],
      right: [1, 0, 0],
      up: [0, 0, -1],
      dir: [0, 1, 0],
      scale: 20,
    };
    function sample(point) {
      const x = Math.floor(
        64 +
          point.reduce(
            (v, p, i) => v + (p - camera.target[i]) * camera.right[i],
            0,
          ) *
            camera.scale,
      );
      const y = Math.floor(
        64 +
          point.reduce(
            (v, p, i) => v + (p - camera.target[i]) * camera.up[i],
            0,
          ) *
            camera.scale,
      );
      const pixel = new Uint8Array(4);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return [...pixel].slice(0, 3);
    }
    function draw() {
      renderer.draw(camera, empty, empty, empty);
    }
    draw();
    const shaded = sample([-0.65, 0, -0.75]);
    camera.right = [0, 0, -1];
    camera.up = [-1, 0, 0];
    draw();
    const rotated = sample([-0.65, 0, -0.75]);
    renderer.setScene(floor);
    draw();
    const lit = sample([-0.65, 0, -0.75]);
    const clearFloor = [];
    for (let x = -2; x <= 2; x++)
      for (let z = -2; z <= 2; z++) clearFloor.push(sample([x, 0, z]));
    renderer.setScene(scene);
    draw();
    const restored = sample([-0.65, 0, -0.75]);
    camera.target = [-0.65, 0, -0.75];
    camera.scale = 200;
    draw();
    const offscreen = sample([-0.65, 0, -0.75]);
    return {
      shaded,
      rotated,
      lit,
      clearFloor,
      restored,
      offscreen,
      textures,
      error: gl.getError(),
    };
  });
  assert.equal(result.error, 0, "shadow rendering has no WebGL errors");
  assert.equal(
    result.textures,
    2,
    "scene switches reuse baked shadow textures",
  );
  assert.ok(
    result.shaded[1] < result.lit[1] * 0.86,
    "the cube casts a visible floor shadow",
  );
  assert.ok(
    Math.abs(result.shaded[1] - result.rotated[1]) < 8,
    "sun shadows stay fixed as the camera rotates",
  );
  assert.deepEqual(
    result.restored,
    result.rotated,
    "returning to a scene restores its shadow map",
  );
  assert.ok(
    Math.abs(result.offscreen[1] - result.shaded[1]) < 8,
    "an offscreen caster still shades the visible floor",
  );
  for (const pixel of result.clearFloor)
    assert.ok(
      pixel[0] > 165 && pixel[1] > 176 && pixel[2] > 152,
      "an unobstructed floor has no striped self-shadow",
    );
  assert.deepEqual(errors, []);
  console.log(
    "Sun shadow checks passed: real GPU cast shadows, stable camera rotation, cached room restoration, clean flat receivers, no page/WebGL errors.",
  );
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
