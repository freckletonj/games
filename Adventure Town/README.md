# Adventure Town · The Orchard Star

From this folder with Node 22.12+ or 24, run `npm test && npm run build`.
Open `dist/adventure-town.html` in a desktop browser. No install or server
is needed to test the rules or build the standalone game.

Choose Princess, Adventurer Princess or Steampunk Princess. Both players
can pick the same look. Press Space to start. Press C in town to pick again.
The forms and progress belong to the players, independent of their outfits.

| Keyboard | P1 | P2 |
|---|---|---|
| Choose | A / D | Left / Right |
| Walk | WASD | Arrows |
| Hold to run | Left Shift | / |
| Jump | Space | Enter |
| Turn the town camera | Q / E | Follows P1 |
| Transform in town | T | Right Shift |
| Meet, visit, enter or exit at a door | F | Follows P1 |
| Offer berry | F | Enter |
| Cast an orb | G | Enter when ready |
| Leave a room or side view | Escape | Follows P1 |

P1 leads. Tap a P2 key to pop the bubble and tap again to help. Both players
receive the latest creature form. The game is local and progress lasts until
you reload the page.

**Cottages.** Approach a doorway marked by a small purple crystal. Press F
to explore Rose Cottage, Honeybun Bakery, Clockwork Studio or Moonleaf
Apothecary. Use the rug by the opening to exit with F, or press Escape
anywhere. The furniture defines obstacles. There are no shop transactions.

**Bramble.** Approach the cub, press F to meet and F to offer a berry.
Walk away as prompted, then press G. Transform and push the block east
onto the switch. Sprint and jump over it or walk around to the bridge.

**Pip.** Feed the rabbit and cast the orb during the leap. Feed again after
a miss. Walk to the floating ledges and press F to lower the camera and
spring as Pip. Tap for a short hop, hold for a higher jump. Ride the moving
ledge toward the next one. Missed jumps land on the grass for another try.

**Replays.** Visit either creature's blue orb with F. Leaving with Escape
restores your previous form. After a win, leave the side view and press F
near the sky trail to play it again. The collected star stays on your record
while the trail gets a fresh star for the next run.

## Art and verification

Read [AGENTS.md](AGENTS.md) when extending the world. After npm install,
run `npm run draft` to generate guides and a playable draft. Run
`node replay.js draft` to exercise it. Run `npm run replay` for the painted
version. Both write screenshots to dist. The Node Canvas replay exercises
the embedded script, image decoding, simulated keyboard and rendering.
Check real browser focus, performance and physical keyboard rollover separately.
