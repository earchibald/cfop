# Finger tricks: hands on the cube and a Fingers tab

A plan, not built. It covers three things:

- the research on finger tricks and the drills cubers use;
- a system that draws two hands on the cube and animates each trick;
- a new CFOP section, Fingers, to teach and drill them.

The prototype of the hands lives in `docs/finger-tricks/`. Open `docs/finger-tricks/index.html` on the dev server (`scripts/dev.sh start`, then `/docs/finger-tricks/`). The proposal page with the same prototype is an artifact: https://claude.ai/artifact/2dty45rLLmm7FdpT2HN9PD

## The research

Sources agree on the main tricks. They disagree on F, F', B and the slices. Each turn direction below was checked against the geometry. Some web guides give R, R' or D backwards. The sources are listed at the end.

- **Home grip.** Both thumbs on the front face, on its bottom row, either side of the middle column (one video has them a row higher). The index, middle and ring fingers go down the back of their own side: top row, middle row, bottom row. The pinkies hang under the cube. The palms do not touch the cube. This is what the reference videos show; the first version of the prototype had the index on top and the thumbs wider, from written descriptions. Most last-layer algorithms start and end here. The onboarding's hold page (`ST_FINGERS` in `js/start.js`) already puts its pads in these places.
- **Thumb on the bottom (`TD`).** The right thumb is under the cube and the fingers are on top. This is the home grip turned by R'. An R from here ends in home grip, with the index behind the top layer, ready for U. The SpeedSolving wiki writes the sexy move as `{tF, TD} R U(I2) R' U'(i1)`.
- **Regrip.** Any change of hand position that is not a turn. A hand that turns past its range has to regrip.

| Move | Trick (right-handed) | Contact and direction | Other ways |
|---|---|---|---|
| R R' R2 | Right wrist | The hand holds the right layer, thumb in front and fingers behind, and rolls it | Feliks: "a subtle tilt" |
| L L' L2 | Left wrist | The mirror of R | — |
| U | Right index push | The pad on the back of the top-right-back corner pushes it toward you | From `TD`: the index pushes the front-right corner to the left |
| U' | Left index push | The mirror, at the back-left corner | A right index pull when the left hand is busy |
| U2 | Double flick | Right index, then right middle, from the same corner | Left double flick for U2'; eido (one finger twice); split around another move |
| D / D' | Left / right ring push | The back of the bottom layer, toward you | The pinky; D2 is ring then pinky |
| F | Right index push | Down on the top-front-right corner, natural after R' | The left thumb up at the bottom-left |
| F' | Right thumb push | Up on the bottom-right of the front | The pinch F': the left index down at the top-left |
| M' / M2 | Left ring push | The back edge of the bottom face, toward you; M2 is pinky then ring | Sources differ |
| B, S, E | No standard trick | Usually avoided by a rotation | trangium's model has a few |

**Triggers**

- **Sexy move** (R U R' U'): wrist, right index, wrist, left index. No regrip.
- **Sledgehammer** (R' F R F'): wrist, right index down, wrist, right thumb up.
- **Sune:** the U2 is a double flick. The second U comes from the front.
- **Pinch R U R':** after R, the thumb and index pinch the corner forward.
- **Hedgeslammer:** people report lock-ups on it.

**Order to learn**

1. The grip, then R and L by the wrist, then U and U' by the index fingers.
2. Then F, F', D and D'.
3. Then the triggers.
4. Then double flicks, the pinch F', M moves and regrip-free algorithms.

Feliks says to check finger tricks early, before habits form.

**Prior work.** We found no app or site that draws animated hands doing finger tricks. People learn from hand-cam videos. The closest relative of the system below is trangium's `algSpeed.js`. It is a finger simulator behind the Movecount Coefficient: it tracks each finger and each wrist's state, and inserts regrips by search. The wiki's finger notation (DeeDubb and others) uses `W` for the wrist and `I M R P T` for the digits, in capitals for the right hand and small letters for the left. Few people use it. The prototype prints these letters under each move.

## The drills

Each drill shows the hands first, then the user does it.

- **A smart cube** times every move, so it grades the drill.
- **A regular cube** gets a metronome and a timer, and the user counts.
- **The virtual cube** turns by keys, so it shows a drill but cannot train fingers.

| Drill | How | Trains | Measured | Smart cube adds |
|---|---|---|---|---|
| One trick | U ×4, R ×4, then pairs U U', R R', D D' | Each trick | Reps in 10 s | Time per move, evenness |
| Trigger ×6 | Sexy move, sledgehammer and Sune ×6 come back to solved | Triggers | Time for six | Pauses, the slowest move |
| Double flicks | U2 then U2' on each hand | U2 | Reps in 10 s | The gap between the quarters |
| Metronome | One turn per beat from 60 BPM, +5 after a clean minute; "never stop" | Even turning, lookahead | BPM held | Each turn against its beat |
| Algorithm runs | The OLL · PLL selection ×5, with the fingering line | Execution | Time per algorithm | Hesitations, TPS inside it |
| No regrips | Last-slot-plus-last-layer scrambles; the plan marks the regrips | Regrips | Time from the last slot | The gyro sees the cube turn in the hands with no move |
| Weak hand | Mirrors: L' U' L U, the left Sune | Both hands | Time for six | As trigger ×6 |
| TPS test | 10 s of sexy moves | Speed | TPS | The best two-second burst |
| Slow solve | A full solve at half speed with the metronome | Lookahead | Pass or fail | The longest stop |

**Targets, for scale**

- Sub-20 means about 2.5 TPS. Sub-10 is about 9 TPS.
- A forum record for one-handed sexy move ×6 is 1.96 s.
- Forum advice: reps with the wrong trick make you slower. Fix the trick before adding reps.

## The system

There are five pure modules, with no DOM. They follow the style and the axes of `js/draw.js`. Units are cube units: 1 unit is 18.7 mm of a 56 mm cube. Files are in `docs/finger-tricks/`.

1. **Hand model** (`core.js`: `DIGITS`, `solveDigit`).
   - **Bone lengths:** Buryanov & Kotiuk 2010 X-ray means, with the fingertip's soft tissue added to the distal bone.
   - **Radii:** from DIP widths (Shirato 2017).
   - **Joint limits:** from Lee & Jung 2015.
   - **Each digit is a chain:** the knuckle bends and spreads, and the PIP and DIP bend, with DIP = ⅔ PIP.
   - **The IK:** the spread angle comes from the target's projection on the palm. A 32-step bisection on PIP fits the target's distance, then the knuckle angle aims the chain. The thumb uses the same solver with its own directions.
2. **Grip fitter** (`fitGrip`, `HOME`). It does a coordinate-descent search for the wrist's place and turn. The search puts each fingertip on its home contact, keeps joints near the middle of their ranges and keeps every part out of the cube. It runs once, in about 80 ms. In the home grip, no fingertip misses its contact by more than 2 mm. The left hand is the right hand's mirror, so it shares the fit.
3. **Fingering** (`TRICKS`, `compile`, `chooseStart` in `anim.js`).
   - **The trick table:** each move lists one or more tricks: the hand, the digit or digits, the contact as an edge point with a pad normal, and how far the digit rides the layer before it lets go.
   - **Picking a trick:** the compiler picks, per move, the trick the hand reaches best from its current grip (`reachCost`).
   - **Regrips:** a hand that turns past its range regrips first. So does a hand where no trick of the move can be reached.
   - **Start grip:** a search over nine start grips keeps the one with the fewest regrips and the best reach.
   - **What it finds by itself:** the sexy move's `TD` start, the Sune's second U from the front, and two regrips in the T perm.
4. **Timeline** (`frameAt`).
   - **A flick or push:** the digit reaches round, presses, and drives with the layer (anchored to it). Then it lets go, while the layer runs on, lifts off and goes home.
   - **A wrist turn:** carries the hand with its layer.
   - **Other fingers:** any finger resting on a turning layer lifts clear.
   - **The forearm:** it aims at a fixed elbow, so a wrist turn reads as the forearm rolling.
5. **Drawing** (`render.js`).
   - **Shapes:** each bone is a capsule (an SVG line with round caps) and the palm is a polygon with a thick round stroke. Each digit is drawn whole, outline then fill, so its joints show no seams.
   - **The depth rule:** a point outside a convex box is in front of the box when it lies beyond a face of the box that looks at the camera. Otherwise the box may hide it. If it does not, the two do not overlap on screen, and order does not matter. So the hands split exactly into a layer behind the cube and a layer in front of it.
   - **During a turn:** the test runs against each block, the turning slab and the still layers.
   - **On the site:** this maps onto the `under` and `over` hooks that `screenCube` has (the onboarding's pads use them), so `cubePolys` needs no change.

**Reach today** (`node docs/finger-tricks/check.js`). Each number is the worst distance from the driving fingertip to its contact while it drives:

| Algorithm | Start | Regrips | Worst |
|---|---|---|---|
| Sexy move | thumb on the bottom | 0 | 6 mm |
| Sledgehammer | home | 0 | 7 mm |
| Sune / Antisune | thumb on the bottom | 0 | 10 mm (U2's middle finger) |
| F sexy F' | thumb on the bottom | 0 | 7 mm |
| T perm | thumb on the bottom | 2 | 7 mm |
| D D' | home | 0 | 10 mm (ring) |

**What the reference videos changed** (2026-12-07)

The owner's four tutorial videos are in `reference-videos/` of the main checkout (not in git). A survey of sampled frames gave these facts, and the prototype now follows the first three:

- **Home grip:** as written under The research. The reach got better with it: 2 to 7 mm on most tricks.
- **U with the thumb on top.** The videos start the Sune from home grip. After R the thumb is on top, and the index still gets behind the top layer. A hand that turns rigidly with the layer cannot do that. So a turned hand may now roll part of the way back for a finger trick, the thumb kept in its place (`leanFor` in `anim.js`). The sexy move starts from home grip now, 12 mm off at worst.
- **The camera:** the videos look from above the hands, about 45 degrees down. The prototype has this view ("Above").
- **Not yet followed:**
  - The Sune still starts with the thumb on the bottom: the U2 from the thumb-on-top grip does not reach.
  - F from home grip does not reach. The videos show the right index pull the top-front-right corner down while the thumb drops to the right face.
  - For D and D' the thumbs first move up to the middle row of the front. The prototype leaves them low.
  - Not modeled: the pinch U, the push U, the rolling R2 (the thumb lets go), bracing with the idle thumb.
- **On-screen advice in the videos:** a regrip is worse than a turn; the D' push is "crucial to learn".
- **Limits of the survey:** frames only, no sound. How far a finger follows the layer could not be read.

**From plausible to accurate**

- **Footage.** The owner records none. Use the reference videos: pick the frames of each trick (the survey lists the best ones by time). Run MediaPipe Hand Landmarker on them offline (21 landmarks, Apache-2.0). Fit the contacts, the follow fractions and the timing, and replace the hand-tuned numbers.
- **Motion capture.** The DexterCap dataset (Apache-2.0 on its card) has marker capture of hands working a Rubik's cube. Its poses look like MANO parameters, and the MANO model is for non-commercial use only. Read joint positions; do not ship the model. Check the license before use.
- **Hand sizes.** Scale the bones from the 5th to the 95th percentile (ANSUR II).
- **Left-handed.** Mirror the scene and the algorithm.

## The Fingers tab

- **On the rail.** CFOP gets a section, Fingers, at key 4, after OLL · PLL and before Lab (5) and Reference (6). Its sticker is orange: the Solve tab left orange free in 1.63, and orange already means "a drill" in `docs/design-language.md`.
- **Stage view.**
  - **The stage:** the player cube with the hands, drawn through `under` and `over`.
  - **The action bar** gains Hands, See-through and the hand size.
  - **The step badge** names the trick ("U · right index").
  - **A smart cube's turns** play the hands as the user turns.
- **Sheets.**
  - **Tricks:** grips, faces, doubles, slices and triggers, each with Not started, Learning or Learned (`ft-<id>` in `llState.status`).
  - **Drill:** the target, the count, Start, and the metronome.
  - **Your turning:** smart cube stats (TPS, evenness, pauses, the slowest trick).
  - **Everywhere:** as on every tab.
- **Phone stage.** Three sheets: the section (Tricks and Drill), Moves · Timer, and More.
- **Other tabs.**
  - **Reference details:** a Hands view beside Top, Side, 3D, Flat and Play.
  - **OLL · PLL Trainer:** the fingering letters under the algorithm, under the spoiler rule.
  - **Lab:** the fingering and the regrips of any algorithm, as a speed estimate.
  - **Cross and F2L:** a Hands chip, off by default, because hands would cover the pieces.
- **Beginner method.**
  - **No tab.** The beginner algorithms lean on R U R' U', so Learn gets a last lesson, "Turn faster".
  - **Levels:** the level 4 and 5 tracks visit Fingers after OLL · PLL.
- **Smart cube.**
  - **Grading:** move times come from the GAN messages the page reads already. Drills grade timing, not fingering: the cube cannot tell which finger turned it, and the UI says so.
  - **Regrips:** detecting them from the gyro (the body turns with no move) needs a lab experiment first.
- **Data.** `cw:ftDrills` holds each run: the count, the time, the BPM and the move times. `cw:ftHands` holds See-through, the hand size and left-handed. Times go in `cw:times` under an `ft` scope.

## Build plan

1. `js/hands.js` and `js/fingering.js` from this prototype, pure, and a Hands view in the Reference details. `test/hands.js` checks four things:
   - reach under 12 mm on the triggers and the 21 PLLs;
   - no capsule in the cube;
   - joints in range;
   - the sexy move's start grip.
2. The Fingers tab: Tricks, Drill and the metronome for a regular and a virtual cube, the phone stage, and keys 4 to 6.
3. Smart cube grading and Your turning. A lab experiment on regrip detection.
4. Calibration from footage, the hand-size slider, left-handed mirroring.

## Decisions

The owner decided these on 2026-12-07:

- **The name and the key:** "Fingers" at key 4. Lab moves to 5 and Reference to 6.
- **What the hands look like:** gray and solid, not skin. A near part is lighter than a far part, each finger has a soft light stripe, and the forearm fades out. A See-through switch (off by default) shows the cube through the hands in front of it.
- **Fingering:** automatic, with a `fing` override on an algorithm in `js/algs.js` where the search picks a fingering cubers do not use.
- **Footage:** the owner records none. Calibration uses the tutorial videos in `reference-videos/` of the main checkout (not in git).

Still open:

- **Hands outside Fingers:** a chip on the cube box, off by default on Cross and F2L, and a view in the details.

## Sources

- SpeedSolving wiki, Finger tricks: https://www.speedsolving.com/wiki/index.php/Finger_tricks. Its pages refused automated reads, so these facts come from search extracts.
- CubeSkills (Feliks Zemdegs), Improving turning speed: https://www.cubeskills.com/blog/improving-turning-speed. Also How to get faster, and Random tips for newer cubers.
- Ruwix, Fingertricks: https://ruwix.com/the-rubiks-cube/fingertricks/
- SpeedCubeShop, Sub-1-minute on 3x3: https://speedcubeshop.com/a/blog/sub-1-minute-on-3x3
- Cubelelo, finger tricks: https://www.cubelelo.com/blogs/cubing/finger-tricks-for-faster-solves-pro-techniques-to-learn
- jperm.net, Finger tricks: https://jperm.net/3x3/fingertricks. The video it points to was not read.
- trangium, Movecount Coefficient and `algSpeed.js`: https://trangium.github.io/MovecountCoefficient/
- Buryanov & Kotiuk, Proportions of Hand Segments, Int. J. Morphol. 28(3), 2010: https://www.scielo.cl/pdf/ijmorphol/v28n3/art15.pdf
- Lee & Jung 2015, finger joint ranges: https://pmc.ncbi.nlm.nih.gov/articles/PMC4372184/
- Shirato et al. 2017, DIP widths: https://pmc.ncbi.nlm.nih.gov/articles/PMC5702813/
- Neff & Seidel 2006 (DIP = ⅔ PIP, after Lin et al. 2000).
- Hong & Dollar, EMBC 2020 (hands on a cube).
- ANSUR II hand sizes: https://madegooddesigns.com/tools/hand-size-chart/
- W3C WebXR Hand Input: https://www.w3.org/TR/webxr-hand-input/
- MediaPipe Hand Landmarker.
- DexterCap: https://huggingface.co/datasets/pku-mocca/DexterCap
