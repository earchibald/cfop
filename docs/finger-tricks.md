# Finger tricks: hands on the cube and a Fingers tab

A plan, built in part: version 1.88 has the hands (`js/hands.js`, `js/fingering.js`) and the Fingers tab (`js/fingers.js`). "Built and not built" under the build plan says what is left. It covers three things:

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
- **Limits of the survey:** frames only, no sound. The transcripts, below, were read after it.

**What the videos say** (their transcripts, read 2026-12-07)

The owner gave the four videos' addresses. These points come from the words, not the frames. Where they differ from the prototype, the words win; the build follows them.

- **Home grip, said twice.** The thumb in front holds the two-by-two block of the front face, about halfway up. The ring finger is on the bottom layer and the middle finger on the middle layer, at the back. The pinky supports the cube from behind or below. The index fingers are free, ready behind the top layer. The prototype plants the index on the back and puts the thumb on the bottom row: both are wrong by a little. The thumb is too low, and that bends its joints more than a real grip does.
- **Why the grip is that shape: bracing.** The thumb and the back fingers hold the middle layer, so an R turns the right layer alone. For an R the left thumb moves over the center of the front. For left turns the grip changes hands: the right hand braces. A hand that braces is a state of the grip, not a trick; the model needs it.
- **R and L are wrist turns.** No flick. All four agree.
- **The Sune has three levels.** A beginner regrips to the thumb on the bottom for R U R'. The next level keeps home grip: after R, the left index pushes U from the back. Or the right index and middle finger move on top before the R, and the index pinches U. The prototype's thumb-on-the-bottom Sune is the beginner's way. The lessons can teach the three in that order.
- **U:** flick (index), push (the other hand's index, from the back), pinch (index on top), pull (the index reaches far along the top; "a stretch"), drag (the ring finger, after R' from home grip, or with the thumb on the bottom), middle finger (after a pinch, so the index does not work twice). U2 is index, then middle finger, with each hand.
- **F:** with the thumb on the bottom, the index flicks it as it does U. F' with the right thumb. F' from home grip, the index moved down to brace the middle layer. F with the left thumb, pushed up. F pulled down by the index. F pushed back by the index. F pinched with both hands; in home grip a pinky braces the middle layer then.
- **D:** the ring fingers, and the pinky must not brace. D' as a push with the other hand's ring finger when the thumb is not on the front; two videos call this one of the most important tricks. D2 is ring and pinky, in the order the user likes.
- **M:** M' is the ring finger of the hand the user likes, with no bracing. M is the same finger pushed up, and awkward; r' R does it better. M2 is ring finger, then middle finger. Where an M2 comes in the middle of an algorithm, M' M' with the two hands.
- **Wide moves:** the same tricks with the grip opened to hold two layers, and no bracing.
- **Rolling R2:** the index sits ready, the wrist turns R, and the fingers roll the layer one turn more. Only in last-layer algorithms.
- **S:** the index fingers pull or push the middle slice; home grip already braces the front and the back.
- **B:** as U or as D, by where the hand is.
- **Whole-cube turns:** no trick, but a turn can do a regrip's work (the x at the start of an A perm).
- **A push can be a flick:** bend the finger so the nail touches the cube, then flick it straight.
- **How to practice, in their words:** turn slowly and think which finger makes the next turn easy. Keep the thumbs on the front in F2L. To learn a new trick, scramble by hand and use the trick in the scramble. A regrip costs more than a turn, because the hand lets go of the cube.

For the drills this gives: the three-level Sune as a lesson, a "scramble by hand with this trick" drill for a regular cube, and bracing shown in every hand picture.

**The look of the hands** (the owner, 2026-12-07)

The owner's words: the hands still look like robot hands, the angles to the cube feel strange, the thumb joints most, and the hands do not feel fully fleshed. This work is for the build, not the prototype. What causes it, and the plan:

- **Capsules read as a robot.** Each bone is a tube of one width with a round joint. A hand has no such joints. Draw each digit as one outline that tapers from the base to the tip, wider at the knuckles, with a flat pad under the tip and a nail on top.
- **No flesh between the bones.** Add the web between the thumb and the index, the thick pad at the base of the thumb, the pad on the pinky side of the palm, and the knuckle row as one curved edge. Draw the palm as one closed shape through these, not a flat polygon.
- **The thumb is jointed as a finger.** The prototype bends the thumb in one plane from a base on the palm's edge. A real thumb starts at the wrist end of the palm, and its first joint swings it across the palm before the two outer joints bend. Model that joint with two angles, and limit the outer joints to what a thumb can do (the tip joint bends back a little, the middle joint not at all).
- **The thumb is too low on the cube.** See Home grip above. Halfway up the front, it lies nearly flat on the face, as in the videos.
- **Wrists.** The videos show the wrists about one cube width below and outside the cube, the forearms coming in at 30 to 40 degrees. Fit the grip with the wrist held in that region, so the fingers wrap the cube and do not reach at it.
- **How to judge it.** Put a video frame and the drawn hand side by side for the home grip, R, U and the thumb-on-the-bottom grip, in the Above view. The owner looks; no number decides this.

**From plausible to accurate**

- **Footage.** The owner records none. Use the reference videos: pick the frames of each trick (the survey lists the best ones by time). Run MediaPipe Hand Landmarker on them offline (21 landmarks, Apache-2.0). Fit the contacts, the follow fractions and the timing, and replace the hand-tuned numbers.
- **Motion capture.** The DexterCap dataset (Apache-2.0 on its card) has marker capture of hands working a 3x3 cube. Its poses look like MANO parameters, and the MANO model is for non-commercial use only. Read joint positions; do not ship the model. Check the license before use.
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

### Built and not built (1.88)

Built:

- The hands on the page's cube on the Fingers tab, solid and gray, with See-through as a switch. They follow any moves on the player.
- Five views: Front, Above, Isometric, Back, Under.
- The mirrors (1.89): with Hidden faces on, the faces that look away show on dark plates behind the cube, with the fingers on them. There is no mirror on the left or the right, because an arm goes through it.
- F2 and D2 (1.89). B, B' and B2, and M (1.89.1). Each double is in the group of its single turns; the middle slice has a group of its own.
- Tricks: 32 tricks in six groups, each with its status, its fingering and its words. The fingering and the words come from the engine, not from fixed text.
- Check any algorithm: typed moves, or an OLL or PLL case.
- Six drills: One trick, Trigger ×6, Double flicks, Metronome, Weak hand, Speed test. The user counts or stops the clock.
- The phone stage, and keys 4 to 6.
- Gloves (1.90), in place of gray skin with nails: the back of the hand and of each finger in the glove's color, the palm side lighter, dark pads on the knuckles, a seam at each joint, and the fingertip's color on the pad of each fingertip (the palm side, a little less than half way round) and on the cuff. Settings > Fingers has the two colors. The fingers in the mirrors are solid.

Not built:

- The Hands view in the Reference details.
- Drills 5, 6 and 9 of the drills page (Regrip hunt, Algorithm chunks, Lookahead), and the large count over the stage.
- Smart cube grading, Your turning, and regrip detection. A smart cube runs a drill as a regular cube does.
- `fing` overrides per algorithm. Some G, J, R and U perms show two to four regrips that a person would not make.
- A trick for y and z. The hands hold still for them.
- Calibration from footage, the hand-size slider, left-handed mirroring.
- The look of the hands is better than the prototype's, but the thumb's angle to the cube still needs work by eye.

- The stickers under the fingertips (1.92): a soft ring in the fingertips' color on each sticker a finger holds, and in the accent color on the one the driving finger pushes, on the cube and in the mirrors (`ftTouch`). 1.92.2: every sticker a finger lies on, from points along its last two bones (`FT_ALONG`), so the thumb that holds through R2 marks the ones it covers. In a wide turn (r, r', l, l') the thumb of the hand that holds stays on its own column: it does not brace over the front's center, as the middle layer turns too. 1.92.1: a wash of the same color over the whole sticker too; and a part of a hand near a layer part way through its turn stays over the cube where that layer does not cover it (`isFront` in `handsSVG`: before, the thumb on the front lost its end for a few frames of R2).

### Clean joins: the plan (steps 1 to 3 built in 1.91)

The hands are still rough in three places: at the joints, where a digit meets the palm, and in the forearm during a wrist turn. The camera has no perspective, so a ball is a circle and a cone is its two tangent lines: the pieces are exact, and the roughness is in how they are put together. Measured on R U R' U': in a 90° wrist turn the wrist moves 113 mm while the elbow point stays, so the hand bends up to 121° off the forearm, and only 27° of the turn is roll of the forearm.

In build order, the smallest change with the largest gain first:

1. **The forearm follows the hand.** (Built, 1.91: `ARM_BEND`, `armHome`; the limit is soft, so the forearm never stops with a jolt.) Keep the home direction of the forearm in the hand's frame. Each frame, turn from that direction toward the fixed elbow, and stop at about 45° of wrist bend. The elbow is never in the picture, so only the direction matters.
2. **The bases of the digits belong to the palm.** (Built, 1.91, as palm pieces marked `inner`: the four knuckles, a web between each two fingers and the thumb's knuckle fill and take part in the hand's outline, but draw no line inside the hand; the back of the thumb's knuckle has the glove's color.) Put the first 40% of each finger's first bone, and the thumb's knuckle ball, in the palm's group, so there is no step of tone and no disc there. Add one ball between each two fingers for the web. Start a digit's outline where it leaves the palm's outline.
3. **The forearm as one tube that twists.** (Built, 1.91: `ARM_T`, `ARM_TWIST`, `ARM_SHOWN`; the sleeve keeps one color in a wrist turn.) Six stations from the wrist to the elbow, each an ellipse. The wrist end turns with the hand and the elbow end does not, as the radius turns round the ulna. The outline is the half width of each ellipse on the screen. The cuff is a band between two stations. One or two lines along the sleeve show the twist.
4. **Each digit as one swept outline.** About 16 stations along the bones, with a short arc in place of each joint ball. The outline points come from the center, the radius and its rate of change at each station. Where the inside of a bend folds over, the crossing point is the crease: draw a short line there. The glove's back, its seams and the fingertip's pad come from the same stations, so their straight facets go.
5. **Fillets in the palm.** An arc that touches two circles, for the named pairs where two balls of different size meet. Then the web of the thumb as one wedge of three balls.
6. **Only if seams still show:** the palm's outline as the contour of a blended distance field.

Not to be used: a blur-and-threshold filter (raster work every frame, slow in Safari, and the cuts and the two tones cannot follow it), and a plain stroke with round joins (one width, so no taper).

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
