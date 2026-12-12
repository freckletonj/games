# Extending Adventure Town

Work here and leave old/ frozen. Keep functions and plain data. Run npm test
before painting anything. Run npm run build to get the standalone HTML.

## One world

Use map.js for world data. Ground x runs east, y toward the viewer and z up.
The camera projects all three. Anchors are feet or footprint centers.
Use the same ground coordinates for art, collision, interactions and tests.
Never clamp movement to a viewport or swap in a different map for an encounter.

Add islands by center and radii, then connect their actual walkable surfaces.
Paths are polylines baked into terrain in landscape.js. Walk the entire line
in both directions and check that its endpoints meet a landmark or crossing.
Update land() and groundPlane() together for new crossings. The first puzzle
uses one horizontal push track and one east-west bridge at y=0.
Scenery entries are [sprite,x,y,width]. The diamond house footprint and
tree trunks live in solid(). Keep the center of a path clear.

The simulation runs at 60 Hz. step() takes held directions and one-tick
buttons. P1 drives the camera, encounter entry, bridge and victory. P2 can feed or cast inside an encounter. P2 may sit out
the route or rejoin on a new press. Both players receive each new form.
Creature records define one berry and either a retreat distance or a timing
window. Extend ready(), meet(), creature() and cue() together for new rules.
Preserve position on engagement and check space from every approach angle.
Ledges use [x,topZ,width,horizontalAmplitude] along the trail y. platforms()
drives both visuals and landing. Test misses, riding, repeat attempts,
crossing back and the route without P2 in engine.test.js and replay.js.

## Art and review

Run npm install for authoring tools. Run npm run draft and inspect dist/map.png,
trail.png, poses.png, garden.png, ground.png, valley.png and draft.html. The gold lines
mark full platform travel. Use map.png for composition and ground.png for
material layout. Keep paths and all moving features out of texture tiles.

Use art.js and guides.js for the two 4 × 4 sprite sheets. poses.png holds
wildlife, props and architectural details. garden.png holds the princesses
(idle, stride, back, casting), crowns of trees and garden props. Use the PNG
guides for layout and the WebPs for style. Ask for isolated, fully contained
sprites with true alpha, clear gutters, dark plum outlines, and warm light
from above. Keep the same character proportions across poses.

Run `node pack.js path/to/sheet.png garden` or substitute `poses` for the
last argument. The packer checks alpha, rejects empty cells and clipped
silhouettes, fits each opaque bound inside 146 × 140 pixels and sets a shared
baseline at 150 of 160 pixels. Check dist/garden.webp or dist/poses.webp on
light and dark backgrounds. Inspect foot sliding, gaps and color consistency.
Copy the approved 640 × 640 WebP into art/ and run the painted replay.
The game does not require the unprocessed sheet.

For trees, define cluster centers and widths in map.js crowns, relative
to the tree size. Each cluster has depth and elevation. The renderer orders
them by camera angle above a separate trunk. Check occlusion in town and
in the lowered view. Decorative gardenProps are walk-through. Keep them
off travel lines. Define blocking landmarks in scenery with a matching
footprint in solid().

The other textures are art/ground.webp (512 square) and art/valley.webp
(960 × 540). Ground quadrants are grass, sand, shingles,
plaster in reading order. landscape.js builds wall panels and horizontal
stack layers. view.js projects those layers at their real heights, maps
textures to cottage faces, sorts by projected depth and draws upright actors.
The distant sky sits behind the world at every angle. Keep the pitch change
in camera(), independent of gameplay coordinates.

Run node replay.js draft and npm run replay. Inspect the emitted checkpoints
after each run, including sisters.png for the partner-assisted capture. Check a real browser when available. build.js joins modules
in dependency order, so use one-line imports and unique top-level bindings.
Commit source, tests and accepted art. Leave dist and node_modules out of Git.
