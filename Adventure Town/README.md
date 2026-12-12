# Adventure Town · The Orchard Star

A short, local two-player adventure. Applecross and Clover Heights each span
two screens across and two down. The side views use a separate painted valley
and the same characters. There is no network, account, save file or server.

From this folder, with Node 22.12+ or 24, run `npm test` and `npm run build`.
Open `dist/adventure-town.html` in a desktop browser. These commands need no install.

| Keyboard | P1 | P2 |
| --- | --- | --- |
| Move | WASD | Arrows |
| Jump on the trail | Space | Enter |
| Change form | T | Right Shift |
| Talk, feed, push, enter | F | Follows P1 |
| Throw orb or leave encounter | G or Escape | Shares the catch |

P1 controls the camera, encounters and progress. P2 can explore, transform and jump.
Tap any P2 key to pop the bubble. P2 can sit out the entire trip.

**Applecross.** Approach Honeycub and press F to meet. Offer two berries separately.
Cast the orb when prompted, transform and push the stone from its left side.
Step around it and walk through the center of the east edge.

**Clover Heights.** Catch Bloomtail during the leap after a berry. Feed again
if you miss. Transform, approach the star and enter the trail. Run to the edge
and jump right. Ride the moving ledge until it approaches the last island.
A fall returns you to the start of the trail with your form intact.

## Creating another scene

See [AGENTS.md](AGENTS.md) for the editing and verification sequence.
After `npm install`, `npm run draft` builds a second playable HTML from vector
guides and exports PNGs under dist. Run `node replay.js draft` to exercise it.
`npm run replay` builds and plays the painted version using a Node Canvas
implementation. It saves checkpoints in dist, replacing previous captures.
The script exercises the embedded game and inputs, without testing browser APIs
such as real focus changes. No generation service is needed after painting.
