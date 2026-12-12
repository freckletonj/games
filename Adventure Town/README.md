# Adventure Town · The Orchard Star

Run `npm test && npm run build` from this folder with Node 22.12+ or 24.
Open `dist/adventure-town.html` directly. No install or server is needed.

Play as two princess adventurers in rose and sapphire. Explore Cider Quay and Bellflower Hill on one continuous map. Footprints,
water and the bridge determine where you can go. The camera pitches down
and turns toward the action without moving the actors into another scene.

| Keyboard | P1 | P2 |
|---|---|---|
| Walk | WASD | Arrows |
| Change form in town | T | Right Shift |
| Jump on the trail | Space | Enter |
| Meet or enter trail | F | Follows P1 |
| Offer berry | F | Enter |
| Throw orb | G | Enter when ready |
| Leave side view | Escape | Follows P1 |

P1 leads. Any fresh P2 key pops their bubble. If P2 is floating during an
encounter, tap once to rejoin and again to help. P2 can keep tapping Enter
without wasting berries or cancelling a catch. Both players share the new form. There is no save file or network play.

**Bramble.** Approach the cub, press F to meet and F to offer a berry.
Give Bramble space by walking away when prompted, then press G.
Transform and walk east against the block until the switch lowers the bridge.
Walk around the block. You can cross the bridge in either direction.

**Pip.** Feed the rabbit and throw the orb during the leap. You can offer
another berry after a miss. Transform and follow the path to the floating
ledges. Press F to lower the camera, then run and jump with D and Space.
Tap for a short hop or hold for a full spring. Ride the moving ledge toward the next one. You can retry from the grass
and keep exploring after collecting the star.

## Art and replay

Read [AGENTS.md](AGENTS.md) when extending the world. With the development
packages installed via npm install, run `npm run draft` to generate guides
and a playable draft. Run `node replay.js draft` to exercise that build.
Run `npm run replay` to build and play the painted version. Both write
checkpoints to dist. The harness decodes embedded art and exercises key
handlers and rendering through Node Canvas. Check focus and performance in
a desktop browser separately.
