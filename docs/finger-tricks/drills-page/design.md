# Fingers section: design specification

Design for the **Fingers** section of Twistwright (CFOP). Covers the stage view, the phone stage, each sheet, the five drill states across all three cube sources, the nine drills (`D1`–`D9`), the keyboard shortcuts, and saved data.

All design choices follow `CLAUDE.md` (Conventions), `docs/design-language.md`, `docs/stage-view.md`, `docs/phone-stage.md`, and the existing tokens in `css/app.css`, `css/stageview.css`, and `css/phone.css`. No new font, palette color, or redundant component is added.

---

## 1. Where it lives (R1, R2)

- **Section identity:** CFOP tab `#tab-fingers`, `data-tab="fingers"`, `data-sec="fingers"`, key `4` on `nav#rail`.
- **Sticker color:** Orange (`--sticker-O`), using `[data-sec="fingers"]{--sec:var(--sticker-O)}`. Orange is unused on the CFOP rail since the old Solve tab was removed, and orange already means "a drill" in `docs/design-language.md`.
- **Rail order (CFOP):**
  1. `1` · White · Cross
  2. `2` · Green · F2L
  3. `3` · Yellow · OLL · PLL
  4. `4` · Orange · **Fingers**
  5. `5` · Blue · Lab (moved from `4`)
  6. `6` · Red · Reference (moved from `5`)
- **Beginner method:** No Fingers tab on `#brail`.
- **One cube for the page:** Fingers uses the page's single `#cube` in `#cubeSlot`. Loading a trick or a drill calls `setSequence(..., drillName)` so the shared CFOP scramble is preserved; `Scramble Info` displays its drill dot and `Back to scramble` returns to the user's scramble.

---

## 2. Stage view layout — desktop > 760px (R2, R3, R19)

Fingers inherits `js/stageview.js` and `css/stageview.css` without changing the shell:

| Region | Contents on Fingers |
|---|---|
| **Top bar** | Mark, Twistwright, Level chip, Method chip (`CFOP`), Cube chip, `Maximize Cube`, Settings, Theme, Keys (`?`). |
| **Glass rail** (top left) | Six CFOP sections (`1`–`6`), with `4` **Fingers** active (`.on`, orange `.sec-sq`). Collapses to numbered color chips in Maximize Cube mode. |
| **Step badge** (`#svBadge`, beside rail) | Orange `.sec-sq`, **Fingers**, dynamic subtitle (`#svBadgeSub`) naming the loaded trick or active drill (for example, `U · right index` or `Trigger ×6 · running`), and `Scramble Info` (with drill dot). |
| **Stage** (`#cube`, center) | The page's single 3D cube with two gray, solid hands drawn through `screenCube`'s `under` and `over` layers. Drag orbits freely; double-click resets to the selected hand view. |
| **Top right of cube** (`#svTR` + `#viewHold`) | `Scan or paint` (regular cube only) and `Undo`, over the hold row (`Top`, `Front`, `Net`). Toggling `Net` hides the hands because a flat net has no 3D grip. |
| **Action bar** (`#svActs`, bottom left) | Cube source chip (`Regular cube` / `Virtual cube` / `Smart cube`), separator, `Animate (A)`, `Hidden faces`, `Virtual cube`, **`Hands`** toggle (`#ftHandsBtn`, pressed by default on Fingers), `Save image`, `Fullscreen (F)`. Below the divider inside `#svActs`, the `#ftTrainer` strip (reusing `.f2lt-box` and `.f2lstyle`, identical to `#llTrainer` and `#f2lTrainer`) holds **View** (`Front`, `Isometric`, `Back`, `Under`, cycled by `V`) and **`See-through (T)`** (`#ftClearBtn`, off by default). |
| **Right column** (`#svCol`, right third) | **Fingers** sheets in order: **Tricks** (`#ftTricks`), **Drill** (`#ftDrill`), **Your turning** (`#ftStats`). Then **Everywhere**: `Your moves`, `Timer`, `Smart cube` (when Smart cube is the source), `CFOP plan`, `Weak spots` (level 5). `Patterns` (`#patPanel`) stays hidden on Fingers, as on Lab. |
| **Center overlay** (`#svBig`) | Active during `Counting in`, `Running`, and `Result` of a drill, using stage view's focus mode (`body[data-svfocus]`) to fade surrounding chrome. |
| **Footer** (`footer.foot`) | Unchanged single bottom-right row. |

### Hand appearance on the stage (R3, R14)

- **Solid gray, not skin:** Built strictly from existing neutral tokens (`--sticker-X`, `--muted`, `--faint`, `--line`, `--panel3`) using depth shading (nearer segments lighter, back segments darker, forearm fading out at the cuff).
- **Active cues (existing semantic tokens only):**
  - Driving finger highlight: `--accent` (yellow).
  - Wrist-turn hand highlight: `color-mix(in srgb, var(--accent) 32%, var(--sticker-X))` so wrist turns stay distinct from single-finger flicks without introducing a new color token.
  - Push direction arrow: `--mod` (orange).
- **See-through switch (`#ftClearBtn`, key `T`):** Off by default. When pressed, sets `.clear` on the stage SVG so the front hand layer renders at `opacity: 0.5`, letting the user see the cube through the hands in front of it.
- **Camera views (`#ftView`, key `V`):**
  - `Front` (default on Fingers): yaw `-12°`, pitch `20°` — both hands and the front face read clearly.
  - `Isometric`: yaw `-32°`, pitch `28°` — matches Twistwright's standard isometric angle.
  - `Back`: yaw `-150°`, pitch `22°` — shows index/middle/ring pushes behind the top and bottom layers.
  - `Under`: yaw `-20°`, pitch `-38°` — shows thumb-on-the-bottom grip, `D`/`D'`, and `M'`/`M2`.

### Stage view integration details

- `SV_TITLES` in `js/stageview.js` adds: `ftTricks: 'Tricks'`, `ftDrill: 'Drill'`, `ftStats: 'Your turning'`.
- Every sheet folds, floats onto `#svFloats`, leaves a `.svghost` stand-in, and docks back on drop or close, saved in `cw:svSheets` under `fingers:*`.
- **Decision (View control on Fingers):** Hide the standard two-way `#viewBtn` on Fingers and let `V` cycle the four-way `View` strip (`Front → Isometric → Back → Under`). *Reason: avoids two competing camera controls while keeping `V` consistent across CFOP.*
- **Decision (Hands toggle in action bar):** Include a `Hands` chip (`#ftHandsBtn`) on by default on Fingers so users can temporarily inspect the cube unobstructed without leaving the tab. *Reason: matches the `#llTrainBtn` / `#f2lTrainBtn` pattern that owns the `.f2lt-box` sub-strip.*

---

## 3. Phone stage layout — ≤ 760px (R2)

Fingers inherits `js/phone.js` and `css/phone.css`:

1. **Bottom section bar (`nav#rail`):** Six equal-width items (`flex: 1 1 0`) — `Cross`, `F2L`, `OLL · PLL`, `Fingers`, `Lab`, `Reference` — each a 16×16px `.sec-sq` over its 11px label.
2. **Sticky cube box (`.cubebox`):** Sticks under `.top` on screens ≥ 640px tall (scrolls normally on shorter screens).
   - Top left: `⋯` (`#phOpts`) expands secondary chips (`Animate`, `Hidden faces`, `Tilt`, `Virtual cube`, `Save image`, `Fullscreen`).
   - Top right: `#viewHold` (`Top`, `Front`, `Net`).
   - Under the picture (visible by default, styled like `.crosstrainbtn` and `.f2lstyle` in `css/phone.css`):
     - Row 1: `Hands` toggle chip + `See-through` toggle chip.
     - Row 2: `View` pill group (`Front`, `Iso`, `Back`, `Under`).
3. **Three-sheet switch (`#phSeg`, sticks directly under `.cubebox`):**
   - **Fingers** (`data-msheet="sec"`, default on tab entry)
   - **Moves · Timer** (`data-msheet="play"`)
   - **More** (`data-msheet="more"`: Smart cube sheet, CFOP plan)
4. **Inside the `Fingers` sheet on phones:**
   - A `.mobile-only` `.st-seg` sub-switch sits at the top of `#tab-fingers` with three buttons: **Tricks**, **Drill**, **Your turning**.
   - Only the chosen panel displays on ≤ 760px (desktop shows all three as independent sheets in `#svCol`).
   - During a drill's `Counting in`, `Running`, or `Result` state on a phone, the count/clock/result renders in a compact banner at the top of the **Drill** panel directly under the sticky cube instead of a full-screen overlay, so the cube and hands remain visible.
   - **Decision (Phone sub-switch inside `Fingers`):** Use a `.mobile-only` `.st-seg` bar (`Tricks` | `Drill` | `Your turning`) inside `#tab-fingers`. *Reason: keeps `js/phone.js`'s three-sheet contract intact while letting phone users reach drills in one tap without scrolling past 26 tricks.*

---

## 4. Sheets and components

### 4.1 Fingering strip component (R10)

Shared by **Tricks**, **Drill**, and (later) **OLL · PLL Trainer** and **Lab**. Reuses Twistwright's `.scramble` / `.m` / `.mod` move tile rules:

- **Layout:** Horizontal wrapping flex row (`.ft-moves`, `gap: 5px`).
- **Move tile (`.ft-tile`):** Button element containing two stacked lines in `Azeret Mono`:
  - Top line: move notation (`R`, `U'`, `U2`, `M'`). Prime moves carry `.mod` and whole-tile orange tint (`--mod` text on `color-mix(in srgb, var(--mod) 16%, transparent)`), turning solid orange with white text when active (`.cur`).
  - Bottom line: finger code in `11px` `--muted` (`--accent-ink` when `.cur`, `#fff` when `.cur` + prime):
    - `W` wrist · `I` index · `M` middle · `R` ring · `P` pinky · `T` thumb
    - **Capitals** = right hand (`W`, `I`, `IM`, `R`, `T`).
    - **Small letters** = left hand (`w`, `i`, `im`, `r`, `p`, `t`).
    - Double flicks list both digits in order (`IM`, `im`, `pr`).
- **Regrip tile (`.ft-tile.rg`):** Dashed border (`1px dashed var(--line)`, matching `.scramble .m.rot`), top symbol `↺`, bottom label `regrip` (plus `R` or `L` in its `title` tooltip).
- **Start grip line:** Compact muted line directly under the strip (for example, `Start: right thumb on bottom, left home. Regrips: 0.`).
- **Compact legend (expandable or inline muted line):** `W wrist · I index · M middle · R ring · P pinky · T thumb · Capitals right, small letters left · ↺ regrip`.
- **Interaction:** Clicking any tile jumps the stage hands to the middle of that move (or regrip) and pauses playback, updating the spoken line.

### 4.2 Tricks sheet (`#ftTricks`) — R5, R6, R7, R8, R10

Top-to-bottom structure:

1. **Header & progress strip:**
   - Learned counter (`X of 26 learned`) and the standard status legend (`.legend`: `Not started`, `Learning`, `Learned`).
   - **Next to learn** banner (`.notice`): names the first trick in the learning order (R8) whose status is not `Learned`, with a `Show` button to load it immediately. When all 26 are `Learned`, shows a short completion line and suggests `Algorithm runs` (`D5`).
2. **Active trick player box (`.cl-box`):**
   - Active trick title + its `.stbtn` status button (`Not started` → `Learning` → `Learned`, via `cycleStatus('ft-' + id)`).
   - **Fingering strip** (R10) for the selected trick (for static grips like Home grip and Thumb-on-the-bottom grip, shows a short grip summary instead of move tiles).
   - **Spoken cue line** (`aria-live="polite"`): one or two short ASD-STE100 sentences describing the finger contact and push direction for the current step.
   - **Playback controls (R6):**
     - `‹ Back` (`←`)
     - `Play` / `Pause` (`P`, `.primary`)
     - `Next ›` (`→`)
     - `Speed` select (`Slow 0.5×`, `Normal 1×`, `Fast 2×`). **Decision:** Default speed is `Normal 1×`. *Reason: matches natural trick timing while keeping `Slow 0.5×` one click away for first learning.*
   - Quick link: `Drill this` button (loads the matching drill in `#ftDrill`, for example `D1` for single moves, `D2` for right triggers, `D3` for `U2`, `D7` for left triggers).
3. **Learning-order list (R5, R7, R8):**
   - Filter bar (`.status-sel`): `All`, `Not learned`, `Learning`, `Learned`.
   - Six ordered collapsible groups (`<details>`, styled cleanly with hairline borders; the first group containing an unlearned trick starts open, others start folded):
     1. **1 · Grips** — Home grip (`ft-home`), Thumb-on-the-bottom grip (`ft-td`), Regrip (`ft-regrip`)
     2. **2 · Wrist turns: R and L** — `R`, `R'`, `R2`, `L`, `L'`, `L2`
     3. **3 · Top flicks: U and U'** — `U`, `U'`
     4. **4 · Front and bottom: F and D** — `F`, `F'`, `D`, `D'`
     5. **5 · Triggers** — Sexy move (`R U R' U'`), Left sexy move (`L' U' L U`), Sledgehammer (`R' F R F'`), Left sledgehammer (`L F' L' F`), Sune (`R U R' U R U2 R'`), Left Sune (`L' U' L U' L' U2' L`), Anti-Sune (`R U2 R' U' R U' R'`), Left Anti-Sune (`L' U2' L U L' U L`)
     6. **6 · Double flicks, M moves, and algorithms** — `U2` (right double flick; notes `U2'` left mirror), `M'`, `M2`, followed by two action links (`Open Algorithm runs` → `D5`, `Open No regrips` → `D6`) to finish stage 6 of R8.
   - Each trick row contains: move/name button (loads trick on the stage, highlights with `--accent` left bar or `.on` border), short fingering tag in mono (e.g. `I`, `W`, `IM`, `W I W i`), and its `.stbtn` status pill (`Not started` / `Learning` / `Learned`).
4. **Check any algorithm box (R10):**
   - Form at the bottom of `#ftTricks` (same shape as `#labAlg`): mono input (`Type moves, e.g. R U R' U'`), `Pick…` select (loads any OLL or PLL algorithm from `js/algs.js`), and `Show hands` submit button.
   - Displays the compiled fingering strip, start grip, regrip count, and plays it on the stage. Invalid tokens show a short inline error in `--mod`.

### 4.3 Drill sheet (`#ftDrill`) — R9, R10, R11, R12, D1–D9

Top-to-bottom structure:

1. **Drill selector:**
   - `<select id="ftDrillPick">` listing all nine drills (`D1`–`D9`) in progression order, paired with `Next drill (N)` button.
   - **Decision (Select + Next button instead of 9 stacked tabs):** Use a `<select>` plus `Next drill (N)` (with an optional quick-jump list in the tooltip/menu). *Reason: nine drill buttons would wrap onto three crowded rows inside the 33vw column and push the active drill below the fold on phones.*
2. **Drill options row** (changes per drill):
   - `D1` One trick: variant selector (`U ×4`, `R ×4`, `L ×4`, `F ×4`, `D ×4`, `U U'`, `R R'`, `D D'`, `F F'`, `M' ×4`).
   - `D2` Trigger ×6: trigger selector (`Sexy move`, `Sledgehammer`, `Sune`, `Anti-Sune`).
   - `D3` Double flicks: hand selector (`Right U2`, `Left U2'`, `Alternate U2 U2'`).
   - `D4` Metronome: `Start BPM` stepper (`−5` / value `60` / `+5`, range `40–240`) + `Sound (M)` toggle.
   - `D5` Algorithm runs: shows count of selected OLL · PLL algorithms (`N selected in OLL · PLL`, or `All 16 two-look cases` if none selected) and current algorithm index (`1 of N`), with `Skip algorithm` button.
   - `D6` No regrips: `New LSLL scramble` button + `Reveal plan (H)` button (keeps the plan covered until pressed, matching Twistwright's spoiler rule).
   - `D7` Weak hand: left trigger selector (`Left sexy move`, `Left Sune`, `Left sledgehammer`, `Left Anti-Sune`).
   - `D8` Speed test: fixed (`10 s · R U R' U'`), no extra dropdown needed.
   - `D9` Slow solve: `BPM` stepper (`−5` / default `60` or half of recent smart-cube TPS×60 / `+5`) + `Sound (M)` toggle + `New scramble` button.
3. **Instruction & fingering box:**
   - One-to-two sentence ASD-STE100 instruction for the chosen drill.
   - Fingering strip (R10) for the drill's target moves (hidden until `Reveal plan (H)` in `D6`; omitted in `D4` and `D9` where moves depend on the user's own turning/solve).
4. **Cube-source notice (R11, R12):**
   - Always visible, compact `.notice` strip reflecting the active cube source:
     - **Regular cube:** explains clock/metronome + self-count confirmation.
     - **Virtual cube:** explains the virtual cube shows the drill's hands but cannot train fingers, with one-click buttons to switch to `Regular cube` or `Smart cube`.
     - **Smart cube:** explains the smart cube grades timing only, never which finger made a turn.
5. **State stage inside the sheet (changes across the 5 drill states — see Section 5):**
   - Primary action bar (`Start drill (G)`, `Show hands`, `Stop (Space)`, `Cancel (Esc)`, `Again (G)`).
   - Live readout (countdown, elapsed clock, rep counter, BPM beat dots).
   - Result card (primary metric + smart-cube timing breakdown or regular-cube count confirmation).
6. **Last results (R9, R13):**
   - Displayed right beside/below the result card in a two-column split when wide (`.ft-res-grid`) or stacked directly underneath in a narrow column, so the new result and previous results are visible side by side.
   - Reuses `.stats` (`Best`, `Last 5`, `Runs`) and `.times` chips (up to 10 most recent runs for this drill; personal best outlined in `--good`, smart-cube runs marked with a small dot and tooltip breakdown). Includes `Clear drill history` ghost button (with `askConfirm`).

### 4.4 Your turning sheet (`#ftStats`) — R13

Shows aggregate turning metrics collected from smart cube drill runs across `D1`–`D9`:

1. **Scope note:** Quiet line stating the numbers come from smart cube timing (never finger choice), plus the run count and date span (e.g., `Last 20 smart cube runs`).
2. **Four metric cards** (2×2 grid using `.panel2` tiles, `--rb` corners, `Azeret Mono` tabular numbers):
   - **Turns per second:** Average TPS across timed smart cube drills, with best 2 s burst beneath it.
   - **Evenness:** Percentage (`0–100%`) showing how steady the time gaps between turns are (`100%` = identical interval between every turn; computed from `max(0, round(100 * (1 - mad / median)))` and described in plain words with no math jargon).
   - **Pauses:** Average pauses per run (a pause is any gap over `350 ms` inside an algorithm or trigger), with longest recent stop beneath it.
   - **Slowest trick:** The move with the highest average move time across runs (for example, `D' · 240 ms`), paired with a `Drill this` button that opens `D1` set to that move.
3. **Per-move speed breakdown (optional collapsible `<details>`):** Horizontal bar list of average ms per move (`U`, `U'`, `R`, `R'`, `U2`, `F`, `F'`, `D`, `D'`, `M'`) using `--accent` for the slowest move and `--good` for the fastest.
4. **Empty / non-smart-cube states:**
   - **Smart cube connected, 0 runs:** Prompt explaining no timing runs are saved yet, with a `Start One trick` button.
   - **Regular or Virtual cube, 0 saved smart cube runs:** Explains `Your turning` reads timing from a smart cube, with `Connect a smart cube` button.
   - **Regular or Virtual cube, with past smart cube runs:** Still shows the saved numbers so history is never hidden, with a muted banner: `Saved from earlier smart cube runs. Connect a smart cube to add new runs.`

---

## 5. Drill state machine per cube source (R4, R9, R11, R12, R18)

Every drill moves through five explicit states:

`idle` → `showing` (Showing the hands) → `countin` (Counting in) → `running` (Running) → `result` (Result) → `idle` or `showing` (on `Again`).

### State transitions and visuals

| State | Stage & `#svBig` (Desktop) | Drill sheet (`#ftDrill`) | Reduced motion (R18) |
|---|---|---|---|
| **1. `idle`** | Stage shows the cube in home/start grip (still). Focus mode off. | Drill selector, options, instruction, fingering strip, cube-source notice, `Start drill (G)` (`.primary`), `Show hands`, and `Last results`. | Identical; nothing moves by itself. |
| **2. `showing`** *(Showing the hands)* | Stage animates one full cycle of the drill's target moves with the hands (for `D4`/`D9`, shows a 4-beat home-grip demo). Focus mode off so the user can read the fingering strip as it highlights. | Active move highlights on the fingering strip; spoken cue updates live; buttons: `Skip to count-in (Enter)` (`.primary`) and `Cancel (Esc)`. Automatically advances to `countin` when the demo cycle ends. | **No auto-play:** hands hold on step 1 as a still pose. Shows `Step through or press Play, then press Ready.` Buttons: `‹ Back`, `Play`, `Next ›`, `Ready (Enter)` (`.primary`), `Cancel (Esc)`. |
| **3. `countin`** *(Counting in)* | Focus mode on (`body[data-svfocus]`). `#svBig` shows a `.svinsp`-style card with `Get ready` and `3`, `2`, `1` (or 4 beats at the chosen BPM for `D4`/`D9`). | Shows `Get ready` + current beat number + `Cancel (Esc)`. Optional metronome ticks play if sound is on. | Instant number swap (`3`, `2`, `1`); no ring sweep or scale animation. |
| **4. `running`** *(Running)* | Focus mode on. `#svBig` sits at top center (`.svsolve`) showing the large tabular-numeral readout (countdown `10.00 → 0.00`, count-up `0.00 → …`, or `65 BPM · 0:42` + 4 beat dots). Cube stays clear below it. | Shows target fingering strip, live metric, beat bar (when metronome is active), and `Stop (Space)` (`.primary`) + `Cancel (Esc)`. | Beat indicator flips fill/border cleanly with no bounce or pulse animation. |
| **5. `result`** *(Result)* | Focus mode clears on close. `#svBig` (`.svsolved`) shows a `.svwin` summary card with the headline metric, `New best` pill if personal best, `Again (G)`, and `Close (Esc)` — omitted while waiting for a Regular cube count entry so the user enters the count in the sheet unobstructed. | Two-part Result area: **This run** (metric + Regular confirmation or Smart breakdown) beside **Last results** (`Best`, `Last 5`, `Runs`, recent chips), plus `Again (G)` and `Next drill (N)`. | Instant display; no hop or glow animation. |

### Behavior matrix by cube source (R4, R11, R12)

| State | Regular cube (`mine`) | Virtual cube (`screen`) | Smart cube (`smart`) |
|---|---|---|---|
| **`idle`** | `Start drill (G)` and `Show hands` both enabled. Notice explains clock/metronome and self-count. | **`Start drill` disabled.** `Show hands` enabled (`.primary`). Notice explicitly states: *"A virtual cube turns by keys. It shows the hands for a drill, but it cannot train your fingers."* Includes quick buttons: `Switch to regular cube`, `Connect a smart cube`. | `Start drill (G)` and `Show hands` both enabled. Notice explicitly states: *"Your smart cube grades timing only. It cannot tell which finger turned a face."* (If disconnected, `Start drill` prompts `Connect a smart cube` or `Run as regular cube`.) |
| **`showing`** | Plays one full demo cycle on the stage (paused if reduced motion), then advances to `countin`. | Plays the demo cycle on the stage (paused if reduced motion), then returns to **`idle`** (never enters `countin` or `running`). | Same as Regular cube. |
| **`countin`** | 3-second (or 4-beat) count-in, then starts `running`. | Not reachable. | Same count-in. Starts `running` on beat 0 (or on the user's first smart-cube move after `Go` for timed count-up drills `D2`, `D5`, `D6`, `D7`, so reaction time does not distort trigger speed). |
| **`running`** | **10 s drills (`D1`, `D3`, `D8`):** counts down `10.00 → 0.00` and ends automatically with a short tone (if sound on).<br>**Timed drills (`D2`, `D5`, `D6`, `D7`):** counts up until user presses `Stop (Space)`.<br>**`D4` Metronome:** ticks at BPM; every 60 s steps up `+5 BPM` with a clean-minute banner until user presses `Stop (Space)`.<br>**`D9` Slow solve:** ticks at half-speed BPM and counts up until user presses `Stop (Space)`. | Not reachable. | Streams every move from `cw:smartmoves`; stage hands mirror the moves.<br>**`D1`, `D3`, `D8`:** counts exact completed reps/moves during the 10 s countdown and stops at `0.00`.<br>**`D2`, `D7`:** counts completed triggers (`1/6` … `6/6`) and auto-stops on rep 6.<br>**`D5`:** counts `1/5` … `5/5` per algorithm and advances through the OLL · PLL selection.<br>**`D6`:** auto-stops when the cube reaches solved.<br>**`D4`:** compares each turn to the nearest beat (`early`, `on beat`, `late`), auto-raises `+5 BPM` after a clean minute, and stops if a beat is missed or user presses `Stop`.<br>**`D9`:** tracks the longest gap between turns and auto-stops when the cube reaches solved. |
| **`result`** | **Count drills (`D1`, `D3`, `D8`):** asks user to enter or confirm rep count (`−` / numeric input / `+`, `Enter` saves; `D8` calculates TPS as `reps × 4 ÷ 10`).<br>**`D4`:** confirms highest clean BPM held (pre-filled with last full minute's BPM).<br>**`D9`:** asks `Pass — no stops` or `Fail — I stopped` to save.<br>**Timed drills (`D2`, `D5`, `D6`, `D7`):** auto-saves time with a `Discard` button. | Not reachable. | Auto-saves immediately with primary metric AND the drill's smart-cube timing metrics (see table below), plus the R11/R12 reminder line. Never grades or labels finger choice (R12). |

### Per-drill metrics summary (`D1`–`D9`)

| Id | Drill | Primary metric (all cubes) | Smart cube additions |
|---|---|---|---|
| **D1** | One trick | Reps in 10 s | Average time per move (`ms`), Evenness (`%`) |
| **D2** | Trigger ×6 | Time for six (`s`) | Pauses (`count` over 350 ms), Slowest move (`move · ms`) |
| **D3** | Double flicks | Reps in 10 s | Average gap between the two quarter turns (`ms`) |
| **D4** | Metronome | Clean BPM held (`BPM`) | On-beat turns (`%`), Average offset (`±ms`), Early / late / missed counts |
| **D5** | Algorithm runs | Time per algorithm (`s`, mean of 5) | Hesitations (`count` over 350 ms), Turns per second (`TPS`) |
| **D6** | No regrips | Time from the last slot (`s`) | *(Later: tilt-sensor regrip count. Currently records smart-cube completion time with a muted "Regrip check coming later" note.)* |
| **D7** | Weak hand | Time for six (`s`) | Pauses (`count` over 350 ms), Slowest move (`move · ms`) |
| **D8** | Speed test | Turns per second (`TPS`) | Best two-second burst (`TPS`) |
| **D9** | Slow solve | Pass or Fail | Longest stop (`s`), Average pace (`BPM`) |

- **Decision (`D9` smart-cube pass rule):** A smart cube grades `D9` as `Pass` when the cube reaches solved and the longest stop between turns is at most `1.5` beats (for example, `1.50 s` at `60 BPM`). *Reason: gives a small allowance for human beat jitter while still catching genuine lookahead stalls.*
- **Decision (`D5` empty selection fallback):** If the user has selected no cases in OLL · PLL (`llState.sel.size === 0`), `D5` drills the 16 two-look OLL and PLL cases and tells the user how to narrow the list in OLL · PLL. *Reason: matches `llDeckPool` in `js/lltrain.js` so `D5` always works on a first visit.*

---

## 6. Keyboard shortcuts (R16)

Every control with a key carries `<span class="hk">KEY</span>` after its label (hidden automatically on touch/narrow screens by `css/app.css` line 208). Every control carries a `title` tooltip (read by `js/tips.js`).

### Existing keys reused (zero behavior conflict)

| Key | Where | Action on Fingers | Matches `helpHTML()`? |
|---|---|---|---|
| `1`–`6` | Rail | Switch CFOP section (`4` = Fingers, `5` = Lab, `6` = Reference) | Yes (updated from `1`–`5` to `1`–`6`) |
| `←` / `→` | Tricks player | One step back / forward in the loaded trick | Yes |
| `⇧ + ←` / `→` | Tricks player | Five steps back / forward | Yes |
| `Home` / `End` | Tricks player | First step / last step | Yes |
| `P` | Tricks player | Play or pause trick animation | Yes |
| `A` | Action bar | Animate moves on or off | Yes |
| `V` | Action bar (`#ftView`) | Cycle hand views: `Front` → `Isometric` → `Back` → `Under` | Yes (extends view toggle on Fingers) |
| `F` | Action bar | Fullscreen on or off | Yes |
| `N` | Drill sheet | Next drill (`nextForTab()`) | Yes (tab-scoped) |
| `H` | Drill sheet (`D6`) | Reveal or hide the plan in No regrips (`hintForTab()`) | Yes (tab-scoped) |
| `D` / `C` | Everywhere Timer | Delete last time / Clear all times (disabled while a drill or timer runs) | Yes |
| `Space` | Drill / Timer | While a drill is `running`: **Stop drill** (swallows Everywhere timer). While `idle` or `result`: Everywhere timer as usual | Yes (contextual like modals/dialogs) |
| `Enter` | Drill sheet | Skip demo to count-in (`showing`), or confirm/save count (`result`) | Yes |
| `Esc` | Drill sheet / Stage | Cancel count-in or running drill; close Result card | Yes |
| `?` | Top bar | Toggle Keys card | Yes |
| `Cmd+Z` / `Ctrl+Z` | Stage view | Undo | Yes |

### New keys added for Fingers (checked against `helpHTML()` and WASD+ `A W D X S E C`)

| Key | Control | Action | Clash check |
|---|---|---|---|
| `T` | Action bar: `See-through` | Toggle see-through hands on or off | Free in `helpHTML()` and WASD+ |
| `G` | Drill sheet: `Start drill` / `Again` | Start the selected drill (or run again from Result) | Free in `helpHTML()` and WASD+ |
| `M` | Drill sheet: `Sound` (`D4`, `D9`, count-in) | Toggle metronome click sound on or off | Free in `helpHTML()` and WASD+ |

- **Decision (No extra hotkey for `Hands` toggle or `Speed`):** Keep only `T`, `G`, and `M` as new hotkeys. *Reason: keeps the Keys card short and avoids clashing with `H` (Reveal) or `S` (Virtual cube F face).*

---

## 7. Saved data (`cw:` keys)

All data uses the `cw:` prefix so Settings > `Copy my data` / `Paste my data` (`js/transfer.js`) transfers Fingers history automatically without changes.

| Key | Type & schema | Purpose |
|---|---|---|
| `cw:ll` (`llState.status`) | Existing object, keys `ft-<id>`: `""` \| `"learning"` \| `"finished"` | Stores `Not started`, `Learning`, `Learned` for all 26 tricks (`ft-home`, `ft-td`, `ft-regrip`, `ft-R`, `ft-Rp`, `ft-R2`, `ft-L`, `ft-Lp`, `ft-L2`, `ft-U`, `ft-Up`, `ft-F`, `ft-Fp`, `ft-D`, `ft-Dp`, `ft-sexy`, `ft-lsexy`, `ft-sledge`, `ft-lsledge`, `ft-sune`, `ft-lsune`, `ft-antisune`, `ft-lantisune`, `ft-U2`, `ft-Mp`, `ft-M2`). |
| `cw:ftHands` | `{on: boolean, clear: boolean, view: "front"\|"iso"\|"back"\|"under", speed: 0.5\|1\|2}` | Remembers Hands on/off, See-through (default `false`), active hand view (default `"front"`), and trick playback speed (default `1`). |
| `cw:ftPrefs` | `{drill: "d1".."d9", variants: {d1, d2, d3, d7}, bpm: {d4, d9}, sound: boolean, phonePanel: "tricks"\|"drill"\|"stats"}` | Remembers the last picked drill, variant choices, starting BPMs, metronome sound toggle (default `true`), and phone sub-sheet. |
| `cw:ftDrills` | `{d1: Run[], ..., d9: Run[]}` (capped at 100 runs per drill) | Per-drill history. Each `Run`: `{t: epochMs, src: "mine"\|"smart", variant?: string, ms?: number, reps?: number, bpm?: number, tps?: number, pass?: boolean, smart?: {avgMoveMs?, evenness?, pauses?, slowest?: {move, ms}, gapMs?, beatPct?, offsetMs?, burstTps?, longestStopMs?, moves?: [{m, dt}]}}`. |
| `cw:times` (`ft` scope) | Existing timer lists | Stores solves timed with the Everywhere timer while on the Fingers tab (`Times: Fingers`). Drill runs stay in `cw:ftDrills` so rep counts and BPMs do not pollute solve times. |
| `cw:svSheets` | Existing stage-view sheet state | Adds `fingers:ftTricks`, `fingers:ftDrill`, `fingers:ftStats` fold/float positions. |

- **Decision (Keep drill runs in `cw:ftDrills` separate from `cw:times`):** Store drill results in `cw:ftDrills` and keep `cw:times` (`ft`) strictly for the Everywhere timer. *Reason: drills measure reps, BPM, TPS, and Pass/Fail rather than solve times, so mixing them into `ao5`/`ao12` would break the timer stats.*

---

## 8. Design decisions summary

| Choice left open by brief | Decision | One-line reason |
|---|---|---|
| Camera view control vs existing `#viewBtn` (`V`) | Replace the 2-way View chip on Fingers with the 4-way `View` pill group (`Front`, `Isometric`, `Back`, `Under`) cycled by `V` | Avoids two competing camera controls while keeping `V` consistent across CFOP. |
| Putting Tricks, Drill, and Your turning in the phone stage | Add a `.mobile-only` `.st-seg` sub-switch (`Tricks` \| `Drill` \| `Your turning`) inside the `Fingers` phone sheet | Preserves `js/phone.js`'s three-sheet model while letting phone users reach drills without scrolling past 26 tricks. |
| Drill selector layout for `D1`–`D9` | `<select>` dropdown plus `Next drill (N)` | Nine tab buttons would wrap into three rows in the 33vw column and push controls off-screen on phones. |
| Default trick playback speed | `Normal (1×)` with `Slow (0.5×)` and `Fast (2×)` | Shows natural motion first while keeping half-speed one click away for learning. |
| Hotkey for starting/stopping drills vs Everywhere timer | `G` starts a drill; `Space` stops a running drill (otherwise runs the Everywhere timer) | Prevents starting the Everywhere timer during a drill while leaving `Space` unchanged when idle. |
| New hotkeys (`T`, `G`, `M`) | Add only `T` (See-through), `G` (Start drill), `M` (Metronome sound) | Zero clashes with `helpHTML()` or WASD+ virtual cube keys, and keeps the Keys card concise. |
| Smart cube Pass/Fail threshold for `D9` (Slow solve) | Pass when solved with longest stop `≤ 1.5` beats | Allows small human beat jitter while still catching genuine lookahead stops. |
| `D5` (Algorithm runs) when no OLL · PLL cases are selected | Fall back to all 16 two-look OLL · PLL cases | Matches `llDeckPool` in `js/lltrain.js` so `D5` works immediately on a first visit. |
| Where drill results save vs Everywhere timer | Save drill runs in `cw:ftDrills`; keep `cw:times` (`ft`) for the Everywhere timer | Drill metrics (reps, BPM, TPS, Pass/Fail) are not solve times and would skew timer `ao5`/`ao12`. |
| Plain-language evenness metric in Your turning | Display `0–100%` (`100%` = every turn takes the same time) | Avoids math jargon like standard deviation or coefficient of variation per `CLAUDE.md`. |
