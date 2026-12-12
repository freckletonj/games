# Extending Adventure Town

Work here and leave old/ frozen. Keep functions and plain data. Run npm test
before painting anything. Run npm run build to get the standalone HTML.

## One world

Use map.js for world data. Ground x runs east, y toward the viewer and z up.
The camera projects all three. point() applies the perspective divide to
world positions. face() maps a texture to two triangles. projectFloor()
resamples the ground by depth. Keep moving objects outside that cached layer
or include their state in the cache key. Check both Q and E limits. Anchors are feet or footprint centers.
Use the same ground coordinates for art, collision, interactions and tests.
Never clamp movement to a viewport or swap in a different map for an encounter.

Add islands by center and radii, then connect their actual walkable surfaces.
Paths are polylines baked into terrain in landscape.js. Walk the entire line
in both directions and check that its endpoints meet a landmark or crossing.
Update land() and groundPlane() together for new crossings. The first puzzle
uses one horizontal push track and one east-west bridge at y=0.
Scenery entries are [sprite,x,y,width]. The diamond house footprint and
tree trunks live in solid(). Keep the center of a path clear.

For each house add a room in matching scenery order in map.js. Define its
name, rug color and furniture [sprite,x,y,width]. Keep the entry clear of
furniture and check that the door derived from the southwest face is reachable.
Test F and Escape exits, including P2 position and state. The room uses local
coordinates. The outside state belongs to the visit and is restored on exit.

The simulation runs at 60 Hz. step() takes held directions and one-tick
buttons. P1 drives the camera, encounter entry, bridge and victory. P2 can feed or cast inside an encounter. P2 may sit out
the route or rejoin on a new press. Both players receive each new form.
Creature records define one berry and either a retreat distance or a timing
window. Extend ready(), meet(), creature() and cue() together for new rules.
Preserve position on engagement and check space from every approach angle.
Ledges use [x,topZ,width,horizontalAmplitude] along the trail y. platforms()
drives both visuals and landing. Test misses, riding, repeat attempts,
crossing back and the route without P2 in engine.test.js and replay.js.
Keep session completion (won) separate from current trail completion
(finished). Capture must leave a visible interaction point for the next visit.

## Art and review

Run npm install for authoring tools. Run npm run draft and inspect dist/map.png,
trail.png, poses.png, garden.png, ground.png, valley.png and draft.html. The gold lines
mark full platform travel. Use map.png for composition and ground.png for
material layout. Keep paths and all moving features out of texture tiles.

Use art.js and guides.js for the 4 × 4 sheets. poses.png holds wildlife
and props, garden.png supplies canopy and garden parts, and furniture.png
guides the indoor props. The three playable characters use motion.png with
one sheet per style. The draft uses the same motion guide for all three.
Follow clips in art.js for idle, casting, walking, sprinting, rear and
airborne poses. Keep foot placement and crown scale consistent. Walking
uses distance travelled, and ascending and descending use vertical speed.
Choose transparent gutters, clean outlines and warm directional highlights.

Run `node pack.js path/to/sheet.png hero1` with the appropriate output
name (hero0, hero1, hero2, furniture, garden or poses). Inspect the output
in dist against both light and dark colors. The packer rejects empty cells,
fits sprites to a 160-pixel cell and registers feet at pixel 150. The hero0
matte cutoff is specific to this sheet. Review it on replacement. Check
hero cell edges manually, especially extended orb effects. Copy approved
WebPs into art/ and run the replay. Keep unprocessed sheets out of the build.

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
