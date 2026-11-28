# Adventure Town

A fresh voxel 3D game foundation based on the supplied Emberbrook proof of
concept. Explore a small riverside village, cross its bridge or swim across the river, hop the stepping boulders, and jump
through the mossy ruins. Enter any cottage, the grocery or the potion shop with
**F** (or the contextual touch button), then return through the room doorway. Move with WASD/arrows, hold Shift to run, Space to jump, and Q/E
to orbit. Drag to turn the camera and scroll to zoom. Touch controls are included.
The rooms have furniture and small contextual interactions. There is no shopping
system, inventory, quest progression or combat in this milestone.

Follow the northern ledges around the old watchtower to reach its viewing deck.
Jumps allow a short grace period after leaving an edge and remember a press just
before landing. The north-up map marks the tower (T), ruins (R), and tower steps.
If scenery hides the player, an amber stippled silhouette shows their position.

Press **Escape** or **Pause** for a break and a controls guide. Losing focus also
pauses; resume explicitly when ready. Standard gamepads work too: left stick or
D-pad to move, B/RT to run, A to jump, X to interact, right stick for the camera,
and Start to pause. Partial stick input walks more slowly. Respawn returns both
the player and camera to the starting view.

The current player is the **exact rigged GLB extracted from the user's Emberbrook
HTML**: 6,782 vertices, 3,682 triangles, 15 joints, and Idle/Walk/Run/Jump clips.
It is a playable imported baseline. The original PLY and reconstruction recipe
were not included, so this import does not establish a reproducible conversion.

## Play and develop

From the repository root:

```sh
cd "Adventure Town"
npm run dev
```

Open `http://127.0.0.1:8000`. Python 3 and Node 20+ are enough; there is no npm
install step and no external runtime engine. WebGL is required.

```sh
npm run build
```

Double-click `dist/adventure-town.html` to play offline. It embeds all code,
styles, the player, all sixteen static town meshes and seven rigged town characters (three residents and four animals). The source version uses modules and fetches the
model, so serve `index.html` over HTTP rather than opening it as a local file.
The village block geometry, movement and camera come from the supplied prototype;
the model is now a standalone asset and code is split into model/world/renderer/
controller modules. The offline file is generated, not committed.

The town uses directional sunlight, sky fill and softly filtered shadows from
actual scene geometry. Trees, roofs and furniture cast onto nearby surfaces;
subtle world-space grain breaks up flat grass and floors without moving when the
camera turns. Sunlit and shaded voxel faces have stronger separation while pale
fur and plaster retain their highlight rolloff. Static shadows bake once per room
and are cached; moving characters receive scenery shadows and keep their contact
shadows. WebGL surface derivatives are required. Original asset GLBs are unchanged.

## The new asset loop

**Agent generates transparent PNGs → image ZIP to user → user commits PNGs and
TripoSplat PLYs → agent reviews/voxelizes → runtime ZIP to user → play and commit.**

The workflow and acceptance rules live in [AGENTS.md](AGENTS.md). The first
batch was **eight town objects**, detailed in [the town asset guide](docs/TOWN_ASSETS.md):
cottage/grocery/potion shop exteriors, produce shelf, potion workbench, dining
table, hearth and boulder. The user has committed the eight reference PNGs and
original splats. Their first
voxel conversions are now enabled in the town, with per-asset reports and visual
review notes. Extract the **runtime asset ZIP at the repository root** and commit
its GLBs/review PNGs before running the source checkout. Small code/config/docs
are committed by the agent. The standalone HTML is ready to play without
extracting anything. The imported adventurer stays; the replacement-player experiment is deferred.

To generate the PLYs in your existing TripoSplat environment, run from the
repository root:

```sh
python "Adventure Town/tools/generate_splats.py" --weights /path/to/ckpts
```

This loads the weights once, processes pending references sequentially, and saves
into each asset's `incoming/` directory for new references. See [the CLI guide](docs/TRIPOSPLAT.md)
for the weight layout, selecting asset IDs, resuming and settings. For the later
voxel conversion, use this game's directory and its NumPy environment:

```sh
python3 -m venv .venv
# Activate .venv, then:
python3 -m pip install -r tools/requirements.txt
python3 tools/convert_splat.py assets/river-boulder --out experiments/river-boulder-01
python3 tools/validate_asset.py experiments/river-boulder-01/asset.glb
```

After a real PLY arrives, inspect and fit orientation/crop/density/scale, then
preview its voxel mesh in the game using
`http://127.0.0.1:8000/?scenery=river-boulder&candidate=experiments/river-boulder-01/asset.glb`.
Static objects export without a rig. Reviewed models go in the asset's `runtime/`
and are enabled in `game/town-assets.js`. The offline build embeds them too.
Rooms, collision and door triggers are authored separately from the visual mesh.

These are actual 3D voxel meshes from the committed Gaussian splats, with flat
vertex colors. The hearth and grocery have a finer, more selective second conversion to retain
small details and colors. The original grocery splat has an open lower rear; the
town closes it with an explicitly authored wall. The original PLY is unchanged.
The character now swims head-first and face-down, at a fitted waterline.
See per-asset `runtime/REVIEW.md` for comparisons and remaining approximations.

## Next town art batch

The [asset backlog](docs/ASSET_BACKLOG.md) inventories 33 designs for the
current town visual pass. [Reference batch 02](docs/ASSET_BATCH_02.md) starts with
the grocery counter, apothecary cabinet, grocer, herbalist, lantern and well.
The six original PNGs and TripoSplat PLYs are committed and converted. Extract
the new runtime ZIP at the repository root before source play/build. The counter,
cabinet, lanterns and well are enabled; the two rigged shopkeepers idle in their
shops. The separate offline play ZIP embeds everything. The imported player stays
and `next-adventurer` remains deferred. All six assets await user art review.

## Creature friendship and batch 03

The new batch adds low plaster/timber shop panels, oak grocery boards and lilac potion-room paving, benches, berry bushes, a gardener and four rigged animals. Original reference PNGs and PLYs are unchanged. Dedicated quadruped/bird rigs are fitted to the rabbit, fox and owl; the rock bear uses an individually fitted biped rig. The [batch handoff](docs/ASSET_BATCH_03.md) and per-asset review notes describe remaining art approximations.

Approach an animal as the explorer and press **F** twice to offer berries. Hearts mark trust. At full trust, press **G** (or contextual **F**) to send a friendship orb during the 12-second opportunity. **T** becomes the current caught animal and returns to explorer. Gamepad uses **X** for context, **RB** for orb and **Y** for form; touch buttons are provided. Springaroo double-jumps, Tidefox swims faster and uses **F** to dive/surface, Moonwing has four wingbeats between landings, and Flintfist uses **F** to push a ruin boulder or punch a cracked seal. Try the high garden landing and optional ruin passages. Read [the playable rules](docs/CREATURE_FRIENDSHIP.md) for recovery and limits.

Extract the new runtime ZIP at the repository root and commit its binaries on PR #27's branch before source play/build. Code, manifests and text reviews are already committed separately. The play ZIP contains a standalone offline HTML with all assets embedded. All nine new conversions await user art review; the floor remains an authored surface guided by its reference.

## Checks and boundaries

```sh
npm test
```

This builds the offline game and exercises its actual controller and CPU skinning
with a deterministic clock and a WebGL/DOM stub. It checks movement, jump/landing,
wall collision, bridge support, swimming/shore exits, all room transitions,
stepping-stone jumps, focus release and finite draw data.
It also checks buffered/late jumps, grace expiry, the complete watchtower climb,
pause/resume, analog controller input/disconnects and conservative view culling.
Python checks both PLY encodings, exposed-face meshing, deterministic GLB export,
weights, bind pose, winding, animation structure and static export at game scale. The tests require NumPy.
The new checks also exercise all four friendship encounters, safe form changes, limited abilities, obstacle collision changes, real character motion cycles and exact-color static face merging. These deterministic checks do not establish visual quality, contact quality or actual GPU rendering.

The previous project is preserved byte-for-byte under
[`../old/Adventure Town/`](<../old/Adventure Town/>). Its GIF/multiview compiler and
rules are archived. Shared `asset-tools/` research is unchanged and is not a
dependency of the new game or workflow.

For optional real browser checks, install Playwright separately and run
`node tests/browser.cjs` after building. The test uses Playwright's installed
Chromium; `ADVENTURE_CHROMIUM` can select an explicit executable. It exercises
both the HTTP source and offline file, tours the three interior types, swims
bank-to-bank, previews a candidate static GLB, and checks mobile touch controls,
exercises keyboard/touch friendship and the garden double jump, and writes temporary review captures under ignored `dist/review/`.
The browser checks also verify pause focus and actual WebGL silhouette pixels,
so a visible player keeps its original colors while an occluded player is marked.

The additional `node tests/shadows.cjs` check renders a small test scene through
the real GPU path and verifies cast shadows, camera-independent placement,
offscreen casters, clean flat receivers, and reuse after switching rooms.
