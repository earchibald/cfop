# Fingers section: UI text and glossary

Every user-facing string for the **Fingers** section.

Style rules applied throughout (R15, R16, R17):
- ASD-STE100 style: short sentences, active voice, one idea per sentence.
- American spelling: color, center, practice, counterclockwise, gray.
- One word per idea: `player`, `Reveal`, `details`, `solved`, `plan`.
- Every control includes a `title` tooltip.
- Every hotkeyed control includes its `.hk` key in parentheses in the tooltip and as a badge on the label.
- No cube brand or brand solution guide is named.
- No drill grades which finger made a turn.

---

## 1. Navigation, badge, and sheet titles

| Control / place | Visible text | `title` tooltip |
|---|---|---|
| Rail button 4 (`#rail`) | `Fingers` (key `4`, orange sticker) | `Learn finger tricks and run turning drills` |
| Rail button 5 (`#rail`, moved) | `Lab` (key `5`, blue sticker) | `Take an algorithm apart: what each move does, commutators, conjugates` |
| Rail button 6 (`#rail`, moved) | `Reference` (key `6`, red sticker) | `Every case with its picture and algorithm` |
| Stage step badge (`#svBadgeSec`) | `Fingers` | — |
| Stage step badge subtitle (`#svBadgeSub`) — trick loaded | `{Trick name} · {short cue}` (e.g., `U · right index`) | — |
| Stage step badge subtitle (`#svBadgeSub`) — drill active | `{Drill name} · {state}` (e.g., `Trigger ×6 · running`) | — |
| Phone switch button 1 (`#phSeg`) | `Fingers` | `Tricks, drills, and your turning numbers` |
| Phone sub-switch (`#ftPhoneSeg`) | `Tricks` / `Drill` / `Your turning` | `Show the tricks list and hand player` / `Show the turning drills` / `Show your smart cube turning numbers` |
| Sheet 1 title (`#ftTricks`) | `Tricks` | `Fold or drag the Tricks sheet` |
| Sheet 2 title (`#ftDrill`) | `Drill` | `Fold or drag the Drill sheet` |
| Sheet 3 title (`#ftStats`) | `Your turning` | `Fold or drag the Your turning sheet` |
| Everywhere timer scope (`#timesScope`) | `Times: Fingers` | — |

---

## 2. Stage action bar controls (R3, R16)

| Control | Visible text | Key | `title` tooltip |
|---|---|---|---|
| Hands toggle (`#ftHandsBtn`) | `Hands` | — | `Show two gray hands on the cube. Press to hide them.` |
| Hands toggle when off | `Hands` | — | `Show two gray hands on the cube.` |
| View strip label | `View` | — | — |
| View: Front | `Front` | `V` | `Look at the cube from the front (V cycles views)` |
| View: Isometric | `Isometric` (phone: `Iso`) | `V` | `Look at the cube from above and to the right (V cycles views)` |
| View: Back | `Back` | `V` | `Look at the back of the cube to see rear finger pushes (V cycles views)` |
| View: Under | `Under` | `V` | `Look under the cube to see bottom and slice pushes (V cycles views)` |
| See-through toggle (`#ftClearBtn`) | `See-through` | `T` | `Show the cube through the hands in front of it (T)` |
| See-through toggle when on | `See-through` | `T` | `See-through hands are on. Press to make the hands solid again (T)` |

---

## 3. Tricks sheet (`#ftTricks`) — R5, R6, R7, R8, R10

### 3.1 Headings, progress, and filters

| Element | Visible text | Key | `title` tooltip |
|---|---|---|---|
| Sheet heading (`h2`, hidden in stage bar) | `Tricks` | — | — |
| Progress count | `{n} of 26 learned` | — | `How many tricks you marked as Learned` |
| Status legend | `Not started` · `Learning` · `Learned` | — | — |
| Next-to-learn banner (unfinished) | `Next in order: {Trick name}.` | — | — |
| Next-to-learn button | `Show` | — | `Load the next trick in the learning order on the cube` |
| Next-to-learn banner (all 26 learned) | `You learned all 26 tricks. Practice them in Algorithm runs.` | — | — |
| All-learned button | `Open drill` | — | `Open the Algorithm runs drill` |
| Filter: All | `All` | — | `Show every trick` |
| Filter: Not learned | `Not learned` | — | `Show tricks marked Not started or Learning` |
| Filter: Learning | `Learning` | — | `Show tricks marked Learning` |
| Filter: Learned | `Learned` | — | `Show tricks marked Learned` |
| Filter empty state | `No tricks match this filter.` | — | — |
| Status button (per trick, `.stbtn`) | `Not started` / `Learning` / `Learned` | — | `Status: {status}. Click to change it: Not started, Learning, Learned` |

### 3.2 Trick playback controls (R6)

| Control | Visible text | Key | `title` tooltip |
|---|---|---|---|
| Back button (`#ftPrev`) | `‹ Back` | `←` | `Step one move back (←)` |
| Play button (`#ftPlay`, paused) | `Play` | `P` | `Play the hands through this trick (P)` |
| Pause button (`#ftPlay`, playing) | `Pause` | `P` | `Pause the hands on this move (P)` |
| Next button (`#ftNext`) | `Next ›` | `→` | `Step one move forward (→)` |
| Speed label & select (`#ftSpeed`) | `Speed`: `Slow (0.5×)`, `Normal (1×)`, `Fast (2×)` | — | `Choose how fast the hands turn each move` |
| Drill link (`#ftDrillThis`) | `Drill this` | — | `Open the drill that practices this trick` |

### 3.3 Fingering strip and custom algorithm checker (R10)

| Element | Visible text | `title` tooltip |
|---|---|---|
| Move tile (`.ft-tile`) | Top: `{move}` · Bottom: `{code}` | `Jump to {move} ({finger description})` |
| Regrip tile (`.ft-tile.rg`) | Top: `↺` · Bottom: `regrip` | `Jump to the {right/left}-hand regrip` |
| Start grip summary | `Start: right {grip}, left {grip}. Regrips: {n}.` | — |
| Grip wording (`w = 0` / `+1` / `-1`) | `home` / `thumb on bottom` / `thumb on top` | — |
| Static grip strip note (Home grip) | `No moves. Both hands rest in home grip.` | — |
| Static grip strip note (Thumb on bottom) | `No moves. The right thumb rests under the cube.` | — |
| Legend line | `W wrist · I index · M middle · R ring · P pinky · T thumb. Capitals = right hand. Small letters = left hand. ↺ = regrip.` | — |
| Custom algorithm heading | `Check any algorithm` | — |
| Custom algorithm input (`#ftAlg`) | Placeholder: `Type moves, e.g. R U R' U'` | `Type any sequence of moves to see its fingering and regrips` |
| Algorithm picker (`#ftAlgPick`) | `Pick…` | `Pick an OLL or PLL algorithm from the reference list` |
| Submit button (`#ftAlgGo`) | `Show hands` | `Show the fingering, regrips, and animated hands for these moves` |
| Invalid move error | `Not a move: {tokens}. Use U, D, R, L, F, B, or M with ' or 2.` | — |
| Empty input error | `Type at least one move.` | — |
| Reduced motion note (shown once when active) | `Reduced motion is on. Press Play or step through each move yourself.` | — |

### 3.4 Learning order groups (R8)

| Group | Heading | `title` tooltip on `<summary>` |
|---|---|---|
| 1 | `1 · Grips` | `Open or close Grips` |
| 2 | `2 · Wrist turns: R and L` | `Open or close Wrist turns: R and L` |
| 3 | `3 · Top flicks: U and U'` | `Open or close Top flicks: U and U'` |
| 4 | `4 · Front and bottom: F and D` | `Open or close Front and bottom: F and D` |
| 5 | `5 · Triggers` | `Open or close Triggers` |
| 6 | `6 · Double flicks, M moves, and algorithms` | `Open or close Double flicks, M moves, and algorithms` |

Group 6 footer links:
- Button: `Algorithm runs` · Tooltip: `Practice your selected OLL · PLL algorithms with fingering`
- Button: `No regrips` · Tooltip: `Practice moving from the last slot into the last layer with fewer regrips`

### 3.5 Every trick: label, fingering, tooltip, and spoken line (R5)

All 26 tricks required by R5 (plus `U2'` used in `D3` and left Sune/Anti-Sune). Each spoken line uses short, active-voice ASD-STE100 sentences.

| ID | Trick | Moves | Fingering | Row `title` tooltip | Spoken line (shown on stage) |
|---|---|---|---|---|---|
| `ft-home` | `Home grip` | — | `—` | `Show the home grip on the cube` | `Place both thumbs on the front face. Rest your index, middle, and ring fingers on the back of each side. Tuck your pinkies under the cube.` |
| `ft-td` | `Thumb on bottom` | — | `TD` | `Show the thumb-on-the-bottom grip on the cube` | `Place your right thumb under the cube and your right fingers on top. An R turn from here lands in home grip.` |
| `ft-regrip` | `Regrip` | `↺` | `regrip` | `Show a regrip back to home grip` | `Lift one hand off its layer and move it back to home grip. Good fingering keeps regrips rare.` |
| `ft-R` | `R` | `R` | `W` | `Show R with the right wrist` | `Hold the right layer with your right hand. Roll your right wrist upward to turn R.` |
| `ft-Rp` | `R'` | `R'` | `W` | `Show R' with the right wrist` | `Hold the right layer with your right hand. Roll your right wrist downward to turn R'.` |
| `ft-R2` | `R2` | `R2` | `W` | `Show R2 with the right wrist` | `Hold the right layer with your right hand. Roll your right wrist through a half turn.` |
| `ft-L` | `L` | `L` | `w` | `Show L with the left wrist` | `Hold the left layer with your left hand. Roll your left wrist downward to turn L.` |
| `ft-Lp` | `L'` | `L'` | `w` | `Show L' with the left wrist` | `Hold the left layer with your left hand. Roll your left wrist upward to turn L'.` |
| `ft-L2` | `L2` | `L2` | `w` | `Show L2 with the left wrist` | `Hold the left layer with your left hand. Roll your left wrist through a half turn.` |
| `ft-U` | `U` | `U` | `I` | `Show U with the right index finger` | `Place your right index finger behind the top-right corner. Push that corner toward you.` |
| `ft-Up` | `U'` | `U'` | `i` | `Show U' with the left index finger` | `Place your left index finger behind the top-left corner. Push that corner toward you.` |
| `ft-F` | `F` | `F` | `I` | `Show F with the right index finger` | `Place your right index finger on the top-front-right corner. Push down to turn the front face clockwise.` |
| `ft-Fp` | `F'` | `F'` | `T` | `Show F' with the right thumb` | `Place your right thumb on the bottom-right of the front face. Push up to turn the front face counterclockwise.` |
| `ft-D` | `D` | `D` | `r` | `Show D with the left ring finger` | `Place your left ring finger behind the bottom-left corner. Push that corner toward you.` |
| `ft-Dp` | `D'` | `D'` | `R` | `Show D' with the right ring finger` | `Place your right ring finger behind the bottom-right corner. Push that corner toward you.` |
| `ft-sexy` | `Sexy move` | `R U R' U'` | `W I W i` | `Show the sexy move: R U R' U'` | `Start with your right thumb on the bottom. Turn R with the right wrist, U with the right index, R' with the right wrist, and U' with the left index.` |
| `ft-lsexy` | `Left sexy move` | `L' U' L U` | `w i w I` | `Show the left-hand sexy move: L' U' L U` | `Start with your left thumb on the bottom. Turn L' with the left wrist, U' with the left index, L with the left wrist, and U with the right index.` |
| `ft-sledge` | `Sledgehammer` | `R' F R F'` | `W I W T` | `Show the sledgehammer: R' F R F'` | `Start in home grip. Turn R' with the right wrist, push F down with the right index, turn R up, and push F' up with the right thumb.` |
| `ft-lsledge` | `Left sledgehammer` | `L F' L' F` | `w i w t` | `Show the left-hand sledgehammer: L F' L' F` | `Start in home grip. Turn L with the left wrist, push F' down with the left index, turn L' up, and push F up with the left thumb.` |
| `ft-sune` | `Sune` | `R U R' U R U2 R'` | `W I W I W IM W` | `Show Sune: R U R' U R U2 R'` | `Start with your right thumb on the bottom. Push the second U from the front-right corner. Finish U2 with a right double flick.` |
| `ft-lsune` | `Left Sune` | `L' U' L U' L' U2' L` | `w i w i w im w` | `Show Left Sune: L' U' L U' L' U2' L` | `Start with your left thumb on the bottom. Push the second U' from the front-left corner. Finish U2' with a left double flick.` |
| `ft-antisune` | `Anti-Sune` | `R U2 R' U' R U' R'` | `W IM W i W i W` | `Show Anti-Sune: R U2 R' U' R U' R'` | `Start with your right thumb on the bottom. Turn R, then flick U2 with your right index and middle fingers. Keep both hands steady through the end.` |
| `ft-lantisune` | `Left Anti-Sune` | `L' U2' L U L' U L` | `w im w I w I w` | `Show Left Anti-Sune: L' U2' L U L' U L` | `Start with your left thumb on the bottom. Turn L', then flick U2' with your left index and middle fingers. Keep both hands steady through the end.` |
| `ft-U2` | `U2` | `U2` | `IM` | `Show U2 as a right-hand double flick` | `Flick the back-right corner with your right index finger. Follow at once with your right middle finger for one smooth half turn.` |
| `ft-Mp` | `M'` | `M'` | `r` | `Show M' with the left ring finger` | `Hold both outer layers steady. Push the back-bottom center edge toward you with your left ring finger.` |
| `ft-M2` | `M2` | `M2` | `pr` | `Show M2 as a left-hand double flick` | `Push the back-bottom center edge with your left pinky. Follow at once with your left ring finger for a half turn.` |

*Additional move cue used in `D3` (Double flicks) and left triggers:*
- `U2'` (`im`): `Flick the back-left corner with your left index finger. Follow at once with your left middle finger for one smooth half turn.`
- Alternative front-push `U` (used inside Sune): `Push the front-right corner of the top layer to the left with your right index finger.`
- Alternative front-push `U'` (used inside Left Sune): `Push the front-left corner of the top layer to the right with your left index finger.`

---

## 4. Drill sheet (`#ftDrill`) — R9, R11, R12, D1–D9

### 4.1 Shared controls and state messages

| Element | Visible text | Key | `title` tooltip |
|---|---|---|---|
| Sheet heading (`h2`, hidden in stage bar) | `Drill` | — | — |
| Drill selector (`#ftDrillPick`) | `D1 · One trick` … `D9 · Slow solve` | — | `Pick a finger drill to run` |
| Next drill button (`#ftNextDrill`) | `Next drill` | `N` | `Switch to the next drill (N)` |
| Start drill button (`#ftStart`) | `Start drill` | `G` | `Show the hands once, count in, and start this drill (G)` |
| Start drill button (Virtual cube, disabled) | `Start drill` | `G` | `A virtual cube cannot train fingers. Switch to a regular cube or a smart cube to run a drill.` |
| Show hands button (`#ftDemo`) | `Show hands` | — | `Watch the hands do this drill without starting the clock` |
| Skip demo button (state: `showing`) | `Skip to count-in` | `Enter` | `Skip the hand preview and start the count-in now (Enter)` |
| Ready button (state: `showing`, reduced motion) | `Ready` | `Enter` | `Start the count-in now (Enter)` |
| Cancel button (state: `showing`, `countin`, `running`) | `Cancel` | `Esc` | `Stop this drill and discard the run (Esc)` |
| Stop button (state: `running`) | `Stop` | `Space` | `Stop the drill and record your result (Space)` |
| Again button (state: `result`) | `Again` | `G` | `Run this drill again (G)` |
| Close overlay button (`#svBig` result card) | `Close` | `Esc` | `Close this result card (Esc)` |
| Metronome sound toggle (`#ftSound`) | `Sound` | `M` | `Turn the metronome click sound on or off (M)` |
| BPM down button | `−5` | — | `Lower the tempo by 5 beats per minute` |
| BPM up button | `+5` | — | `Raise the tempo by 5 beats per minute` |
| Reveal plan button (`D6`) | `Reveal plan` / `Hide plan` | `H` | `Show the plan with regrips marked. Press again to hide it (H)` |
| New scramble button (`D6`, `D9`) | `New scramble` | — | `Load a new scramble for this drill` |
| Skip algorithm button (`D5`) | `Skip` | — | `Move to the next algorithm in your OLL · PLL selection` |
| Save result button (Regular cube count entry) | `Save result` | `Enter` | `Save this count to your drill history (Enter)` |
| Discard button (timed result) | `Discard` | — | `Delete this run from your drill history` |
| Clear drill history button | `Clear` | — | `Delete all saved results for this drill` |
| Clear confirm dialog title | `Clear drill history?` | — | — |
| Clear confirm dialog body | `This deletes all saved runs for {Drill name}. Other drills stay saved.` | — | — |
| Confirm delete button | `Clear` | `Enter` | `Delete all saved runs for this drill` |

### 4.2 State banners

| State | Banner / overlay text |
|---|---|
| `showing` (normal) | `Watch the hands first.` |
| `showing` (reduced motion) | `Reduced motion is on. Step through the moves or press Play, then press Ready.` |
| `countin` (standard) | `Get ready` · `3` · `2` · `1` · `Go` |
| `countin` (`D4`, `D9`) | `Match the beat` · `1` · `2` · `3` · `4` · `Go` |
| `running` (smart cube waiting for first move on `D2`, `D5`, `D6`, `D7`) | `Go. Turn your first move to start the clock.` |
| `result` (personal best pill) | `New best` |
| `result` (regular cube count prompt) | `How many clean reps did you finish?` |
| `result` (regular cube `D4` prompt) | `What was the highest clean BPM you held for a full minute?` |
| `result` (regular cube `D9` prompt) | `Did you finish the solve with no stops?` (`Pass · no stops` / `Fail · I stopped`) |
| `result` (smart cube reminder, R11/R12) | `Your smart cube grades timing only. Check your finger choice yourself.` |

### 4.3 Cube-source notices (R11, R12)

| Cube source | Notice text | Quick action buttons & tooltips |
|---|---|---|
| **Regular cube** | `Regular cube: follow the clock and metronome, then enter or confirm your count.` | — |
| **Virtual cube** | `Virtual cube: it shows the hands for a drill, but keys cannot train your fingers.` | `Use regular cube` (`Switch to a regular cube to run drills`) · `Connect smart cube` (`Connect a smart cube for automatic timing`) |
| **Smart cube** (connected) | `Smart cube: each turn is timed automatically. It grades timing, not which finger you used.` | — |
| **Smart cube** (disconnected) | `No smart cube is connected. Connect your cube, or run with a regular cube.` | `Connect smart cube` (`Look for your smart cube and connect it`) · `Use regular cube` (`Switch to a regular cube`) |

### 4.4 Per-drill text (`D1`–`D9`)

Every drill shows the hands first, then the user runs it.

#### D1 · One trick
- **Menu label:** `D1 · One trick`
- **Variant select (`title`):** `Pick one move or a two-move pair to repeat`
- **Options:** `U ×4`, `R ×4`, `L ×4`, `F ×4`, `D ×4`, `U U'`, `R R'`, `D D'`, `F F'`, `M' ×4`
- **Instruction (single move):** `Do this move four times to return the cube to start. Count your reps in 10 seconds.`
- **Instruction (pair):** `Repeat this pair cleanly for 10 seconds. Count each completed pair.`
- **Running line (regular):** `Repeat for 10 seconds. Count each rep.`
- **Running line (smart):** `{n} reps · {timeLeft} s left`
- **Result line (regular):** `{reps} reps in 10 s.`
- **Result line (smart):** `{reps} reps in 10 s. Average {avgMs} ms per move. Evenness {evenPct}%.`

#### D2 · Trigger ×6
- **Menu label:** `D2 · Trigger ×6`
- **Variant select (`title`):** `Pick a trigger to repeat six times`
- **Options:** `Sexy move (R U R' U')`, `Sledgehammer (R' F R F')`, `Sune (R U R' U R U2 R')`, `Anti-Sune (R U2 R' U' R U' R')`
- **Instruction:** `Start from a solved cube. Do the trigger six times until the cube returns to solved.`
- **Running line (regular):** `Do six reps. Press Stop when the cube is solved.`
- **Running line (smart):** `Rep {done} of 6 · {elapsed} s`
- **Result line (regular):** `{time} s for six.`
- **Result line (smart):** `{time} s for six. {pauses} pauses. Slowest move: {move} ({ms} ms).`

#### D3 · Double flicks
- **Menu label:** `D3 · Double flicks`
- **Variant select (`title`):** `Pick which hand drills double flicks`
- **Options:** `Right hand (U2)`, `Left hand (U2')`, `Alternate (U2 U2')`
- **Instruction:** `Flick U2 as one motion with index then middle finger. Count your reps in 10 seconds.`
- **Running line (regular):** `Flick for 10 seconds. Count each half turn.`
- **Running line (smart):** `{n} reps · {timeLeft} s left`
- **Result line (regular):** `{reps} double flicks in 10 s.`
- **Result line (smart):** `{reps} double flicks in 10 s. Average gap between quarter turns: {gapMs} ms.`

#### D4 · Metronome
- **Menu label:** `D4 · Metronome`
- **BPM label:** `Start BPM` (default `60`)
- **Instruction:** `Make one turn on each beat from 60 BPM. Raise by 5 BPM after a clean minute. Never stop.`
- **Running line (regular):** `{bpm} BPM · {minSec} in this minute. Press Stop if you miss a beat.`
- **Running line (smart):** `{bpm} BPM · {minSec} in this minute · Last turn: {on beat / early / late}`
- **Clean-minute banner:** `Clean minute at {oldBpm} BPM. Now at {newBpm} BPM.`
- **Result line (regular):** `Held {bpm} BPM.`
- **Result line (smart):** `Held {bpm} BPM. {beatPct}% on beat. Average offset {offsetMs} ms ({early} early, {late} late).`

#### D5 · Algorithm runs
- **Menu label:** `D5 · Algorithm runs`
- **Selection line (custom):** `Using {n} cases selected in OLL · PLL.`
- **Selection line (fallback):** `No cases selected in OLL · PLL. Using all 16 two-look cases.`
- **Instruction:** `Run each selected algorithm five times in a row. Keep your grip steady between reps.`
- **Queue line:** `Algorithm {idx} of {total}: {caseName}`
- **Running line (regular):** `Do {caseName} five times. Press Stop when finished.`
- **Running line (smart):** `{caseName} · Rep {done} of 5 · {elapsed} s`
- **Result line (regular):** `{caseName}: {avgTime} s per algorithm ({totalTime} s for five).`
- **Result line (smart):** `{caseName}: {avgTime} s per algorithm. {tps} TPS. {hesitations} hesitations.`

#### D6 · No regrips
- **Menu label:** `D6 · No regrips`
- **Instruction:** `Solve the last slot and the last layer from this scramble. Reveal the plan to see where regrips fall.`
- **Covered plan text:** `Plan hidden. Press H or Reveal plan to see the moves and regrips.`
- **Revealed plan summary:** `Last slot + last layer. Regrips marked with ↺ ({n} regrips).`
- **Running line (regular):** `Solve from the last slot. Press Stop when solved.`
- **Running line (smart):** `Solve from the last slot · {elapsed} s`
- **Result line (regular):** `{time} s from the last slot.`
- **Result line (smart):** `{time} s from the last slot. Automatic regrip check is coming later.`

#### D7 · Weak hand
- **Menu label:** `D7 · Weak hand`
- **Variant select (`title`):** `Pick a left-hand trigger to repeat six times`
- **Options:** `Left sexy move (L' U' L U)`, `Left Sune (L' U' L U' L' U2' L)`, `Left sledgehammer (L F' L' F)`, `Left Anti-Sune (L' U2' L U L' U L)`
- **Instruction:** `Start from a solved cube. Do the left-hand trigger six times until the cube returns to solved.`
- **Running line (regular):** `Do six left-hand reps. Press Stop when the cube is solved.`
- **Running line (smart):** `Rep {done} of 6 · {elapsed} s`
- **Result line (regular):** `{time} s for six.`
- **Result line (smart):** `{time} s for six. {pauses} pauses. Slowest move: {move} ({ms} ms).`

#### D8 · Speed test
- **Menu label:** `D8 · Speed test`
- **Instruction:** `Do R U R' U' as fast as you can for 10 seconds. Count each completed four-move group.`
- **Running line (regular):** `Turn R U R' U' for 10 seconds. Count each group of four.`
- **Running line (smart):** `{moves} moves · {tps} TPS · {timeLeft} s left`
- **Regular confirmation helper:** `{reps} groups × 4 moves = {tps} TPS.`
- **Result line (regular):** `{tps} TPS ({reps} groups in 10 s).`
- **Result line (smart):** `{tps} TPS ({moves} moves in 10 s). Best two-second burst: {burstTps} TPS.`

#### D9 · Slow solve
- **Menu label:** `D9 · Slow solve`
- **BPM label:** `Half-speed BPM` (default `60`)
- **Instruction:** `Do a full solve at half speed with the metronome. Keep turning on every beat with no stops.`
- **Running line (regular):** `{bpm} BPM · {elapsed} s. Press Stop when the cube is solved.`
- **Running line (smart):** `{bpm} BPM · {elapsed} s · Longest stop so far: {stopSec} s`
- **Result line (regular, pass):** `Pass. Solved at {bpm} BPM with no stops.`
- **Result line (regular, fail):** `Fail. Slow the tempo by 5 BPM and try again.`
- **Result line (smart, pass):** `Pass at {bpm} BPM. Longest stop: {stopSec} s.`
- **Result line (smart, fail):** `Fail at {bpm} BPM. Longest stop: {stopSec} s (over 1.5 beats).`

### 4.5 Last results block (`#ftHistory`)

| Element | Visible text | `title` tooltip |
|---|---|---|
| Heading | `Last results` | — |
| Stat 1 | `best` | `Your best result for this drill` |
| Stat 2 | `last 5` | `The average of your last five results for this drill` |
| Stat 3 | `runs` | `How many runs you saved for this drill` |
| Result chip | `{value}` (e.g., `4.82 s`, `18 reps`, `75 BPM`, `6.4 TPS`, `Pass`) | `{date} · {cube source} · {details}` |
| Empty state (0 runs) | `No results yet for this drill. Press Start drill to record your first run.` | — |

---

## 5. Your turning sheet (`#ftStats`) — R13

| Element | Visible text | `title` tooltip |
|---|---|---|
| Sheet heading (`h2`, hidden in stage bar) | `Your turning` | — |
| Subtitle (active smart cube data) | `From your last {n} smart cube runs. Timing only, not finger choice.` | — |
| Subtitle (past data while on regular/virtual cube) | `Saved from {n} earlier smart cube runs. Connect a smart cube to add new runs.` | — |
| Card 1 label | `Turns per second` | `Your average turns per second across timed smart cube drills` |
| Card 1 subtext | `Best 2 s burst: {burst} TPS` | — |
| Card 2 label | `Evenness` | `How steady your gaps between turns are. 100% means every turn takes the same time.` |
| Card 2 subtext | `Steadier turns mean fewer lockups.` | — |
| Card 3 label | `Pauses` | `Average stops longer than 0.35 seconds inside triggers and algorithms` |
| Card 3 subtext | `Longest recent stop: {stop} s` | — |
| Card 4 label | `Slowest trick` | `The move with the highest average turn time in your smart cube drills` |
| Card 4 value | `{move} · {ms} ms` | — |
| Card 4 button | `Drill this` | `Open One trick set to {move}` |
| Breakdown `<summary>` | `Average time by move` | `Open or close average turn time for each move` |
| Empty state (regular or virtual cube, no saved data) | `Your turning shows speed, evenness, pauses, and your slowest trick from a smart cube. Connect a smart cube to see your numbers.` | — |
| Empty state button (not connected) | `Connect a smart cube` | `Look for your smart cube and connect it` |
| Empty state (smart cube connected, 0 runs) | `Your smart cube is ready. Finish one drill to see your turning numbers here.` | — |
| Empty state button (connected, 0 runs) | `Start One trick` | `Jump to One trick and run your first timed drill` |

---

## 6. Keys card additions (`helpHTML()`)

Add a small `Fingers` table to the Keys card while on the Fingers tab (or list the three new keys cleanly in the main CFOP table):

| Key | Description |
|---|---|
| `1`–`6` | `switch tab` (updated from `1`–`5`) |
| `V` | `cycle hand view: Front, Isometric, Back, Under` (on Fingers) |
| `T` | `see-through hands on or off` |
| `G` | `start drill or run again` |
| `M` | `metronome sound on or off` |

---

## 7. New glossary entries (`js/glossary.js`) — R15

Every cubing term used on the Fingers page that is not yet in `js/glossary.js`:

```js
{
  id: 'home-grip',
  term: 'Home grip',
  match: /\bhome grips?\b/i,
  see: ['thumb-down', 'regrip', 'fingertrick'],
  def: 'The starting hand position for most algorithms. Both thumbs rest on the front face, index fingers sit near the back of the top layer, middle and ring fingers sit on the back, and pinkies rest under the cube.'
},
{
  id: 'thumb-down',
  term: 'Thumb-on-the-bottom grip',
  match: /\bthumb[- ]on[- ](?:the[- ])?bottom(?: grip)?\b|\bthumb[- ]down(?: grip)?\b/i,
  see: ['home-grip', 'sexy', 'regrip'],
  def: 'A starting grip with the right thumb under the cube and the fingers on top. Turning R from here lands your hand in home grip, ready for U. The sexy move and Sune start from this grip.'
},
{
  id: 'regrip',
  term: 'Regrip',
  match: /\bregrips?\b/i,
  see: ['home-grip', 'thumb-down', 'fingertrick'],
  def: 'Moving a hand to a new position on the cube without turning a layer. Regrips cost time. Good fingering avoids them.'
},
{
  id: 'double-flick',
  term: 'Double flick',
  alg: "U2  U2'  M2",
  match: /\bdouble[- ]flicks?\b/i,
  see: ['fingertrick', 'notation'],
  def: 'Two fingers pushing the same layer in one smooth half turn, such as the index finger followed at once by the middle finger for U2. U2\' means a left-hand double flick.'
},
{
  id: 'tps',
  term: 'TPS (turns per second)',
  match: /\bTPS\b|\bturns per second\b/i,
  see: ['lookahead', 'fingertrick'],
  def: 'How many moves you turn each second. Steady turning with few pauses often beats bursts of high TPS.'
},
{
  id: 'lookahead',
  term: 'Lookahead',
  match: /\blook[- ]?ahead\b/i,
  see: ['f2l', 'tps'],
  def: 'Watching for the next pieces while your hands finish the current step. Turning slowly with a metronome trains lookahead so you do not stop between steps.'
},
{
  id: 'lsll',
  term: 'Last slot plus last layer (LSLL)',
  match: /\blast[- ]slot[- ]plus[- ]last[- ]layer\b|\bLSLL\b/i,
  see: ['slot', 'oll', 'pll', 'regrip'],
  def: 'A scramble that leaves only the fourth F2L pair and the last layer unsolved. Cubers use it to practice moving smoothly from F2L into OLL and PLL without extra regrips.'
},
{
  id: 'finger-notation',
  term: 'Finger notation',
  alg: 'W  I  M  R  P  T',
  match: /\bfinger notation\b/i,
  see: ['fingertrick', 'regrip', 'notation'],
  def: 'Short letters under each move that show which part of the hand turns it. W is wrist. I, M, R, P, and T are index, middle, ring, pinky, and thumb. Capitals mean the right hand, and small letters mean the left hand.'
}
```
