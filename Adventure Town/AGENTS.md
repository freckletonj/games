# Adding to Adventure Town

Work here. Keep old/ frozen. Use functions and plain data. A new scene should
have a tested route before spending time on paintings.

## Layout and rules

Edit map.js. Coordinates are projected ground pixels in a 1920 × 1080 frame.
The viewport is 960 × 540. Use project(east,south) for a 2:1 diamond grid.
All town anchors are center feet. Scenery entries are [sprite,x,y,width].
Give doors and paths clearance around the elliptical footprints in walk().
Keep the main interaction away from the HUD at the top and bottom.

For another eastbound room, copy orchard, give it an ID and connect exit.to.
Specify a positive push count, a horizontal track running right, and a switch
at its endpoint. Center the exit on x=1890. For a finale copy summit.
Ledges use [centerX,topY,width,horizontalAmplitude]. jumpStart must be over
the first surface. The star is on the final surface. The current grammar
supports one friend per room, a switch exit or a terminal trail, and one-way
eastward travel. Extend the rules explicitly for new puzzle types.

Add species requirements in map.js. Timings are 60 Hz ticks from the last
feeding. Change meet(), ready() and hint() together for new conditions.
Captures replace both players' latest form. Keep P2 optional. Never gate
progress on their position, choices or input. Avoid using draw state or
texture dimensions to determine gameplay.

Add route and failure cases in engine.test.js using step() with held dx/dy
and one-tick buttons. Verify missing abilities, failed timing, checkpoint
recovery, partner rejoining, and an idle P2 finish. Run npm test.

## Art and review

With dev packages installed run npm run draft. Inspect dist/draft.html and
the room and trail PNGs. The gold line shows full platform travel.
Use ground.png for a clear meadow plate and the room PNG as layout context.
Keep trees, buildings, actors and interactive items out of the ground.
Use valley.png for the distant side vista. Reuse the existing WebPs as style
references for luminous storybook shading, rich green grass and warm sunlight.

Declare poses in art.js and silhouettes in guides.js before painting.
Use poses.png as the composition reference for a square 4 × 4 true-alpha
atlas. Keep each silhouette in its own cell with gutters, facing right,
feet centered at 94% cell height. Preserve slot order and pose identity.
The renderer mirrors left. The ledge top sits near 31% of the cell.
For more than 16 slots update packing and sampling together. Review alpha
and contact points at gameplay zoom. Resize and encode accepted images as
art/poses.webp (1024 square), art/ground.webp (16:9), art/valley.webp (16:9).
The release builder reads only painted files. Never substitute a guide
when a painting is missing.

Run node replay.js draft and npm run replay. Update the keyboard sequence
for any new route and inspect the emitted frames. Check the standalone HTML
in a browser when available. build.js joins modules in dependency order,
so keep imports on one line and top-level names unique. Commit source,
tests and accepted art together. Keep dist and node_modules out of Git.
