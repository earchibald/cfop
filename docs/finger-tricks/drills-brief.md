# Finger drills page: requirements

Requirements only. The design and the text of the page are not written yet: this brief is the input for them.

## Where it lives

- R1. A CFOP section named Fingers, key 4 on the rail, orange sticker, after OLL · PLL. Lab moves to key 5, Reference to key 6.
- R2. It must work in the stage view (desktop: the cube is the stage, panels are sheets in the right column) and in the phone stage (cube on top, one of three sheets under it).
- R3. The stage shows the page's one cube with two gray, solid hands drawn on it. The hands animate each trick. A See-through switch shows the cube through the hands. Views: front, isometric, back, under.
- R4. Three cube sources exist: a regular cube, the virtual cube (keys), a smart cube (reports each move and its time; it cannot tell which finger made a turn).

## What the user must be able to do

- R5. See every trick with its hands: home grip, thumb-on-the-bottom grip, regrip, R, R', R2, L, L', L2, U, U', U2, D, D', F, F', M', M2, and the triggers (R U R' U', R' F R F', Sune, Antisune, the left-hand mirrors).
- R6. Step through a trick slowly: play, pause, back, next, speed.
- R7. Mark each trick Not started, Learning or Learned (the site's status words).
- R8. Follow a learning order: grip, then R and L, then U and U'; then F, F', D, D'; then triggers; then double flicks, M moves and regrip-free algorithms.
- R9. Start a drill, see what to do, see the count or the clock while it runs, stop, and see a result with the last results beside it.
- R10. See, under any algorithm, which finger makes each move (W wrist; I M R P T index, middle, ring, pinky, thumb; capitals right hand, small letters left) and where a regrip falls.

## The drills

Each drill shows the hands first; then the user does it.

| Id | Drill | The user does | Measured | A smart cube adds |
|---|---|---|---|---|
| D1 | One trick | One move ×4, then a pair (U U', R R', D D') | Reps in 10 s | Time per move, evenness |
| D2 | Trigger ×6 | A trigger six times (the cube comes back to solved) | Time for six | Pauses, the slowest move |
| D3 | Double flicks | U2 then U2', each hand | Reps in 10 s | The gap between the two quarter turns |
| D4 | Metronome | One turn per beat from 60 BPM; +5 after a clean minute; never stop | BPM held | Each turn against its beat |
| D5 | Algorithm runs | Each algorithm of the OLL · PLL selection ×5 | Time per algorithm | Hesitations, turns per second |
| D6 | No regrips | Last-slot-plus-last-layer scrambles; the plan marks the regrips | Time from the last slot | (later) |
| D7 | Weak hand | Left-hand mirrors: L' U' L U, the left Sune | Time for six | As D2 |
| D8 | Speed test | 10 s of R U R' U' | Turns per second | The best two-second burst |
| D9 | Slow solve | A full solve at half speed with the metronome | Pass or fail | The longest stop |

- R11. Regular cube: a metronome and a clock; the user counts and enters or confirms the count. Virtual cube: it shows a drill but cannot train fingers; say so. Smart cube: it grades timing, not fingering; say so.
- R12. A drill never grades which finger was used.
- R13. Results are kept per drill. A "Your turning" view shows smart cube numbers: turns per second, evenness, pauses, the slowest trick.

## Rules for the design and the text

- R14. Follow `CLAUDE.md` (Conventions), `docs/design-language.md`, `docs/stage-view.md`, `docs/phone-stage.md`, and the tokens in `css/app.css` and `css/stageview.css`. No new font, color or component where one exists.
- R15. Text: ASD-STE100 style (short sentences, active voice, one idea per sentence), American spelling. One word per idea: "player", "Reveal", "details", "solved", "plan". Cubing jargon only if `js/glossary.js` defines it, or with a new glossary entry in the deliverable.
- R16. Every control has a `title` tooltip. Every key has a `.hk` badge. Keys must not clash with the ones in `helpHTML()` in `js/app.js`.
- R17. Never name a cube brand or its solution guides.
- R18. Reduced motion: no animation plays by itself.
- R19. The sheets, in the stage view: Tricks, Drill, Your turning, plus the Everywhere sheets every tab has.

## Deliverable

Write only inside `docs/finger-tricks/drills-page/`:

- `design.md`: the layout of the section in the stage view and in the phone stage, each sheet and its parts, each state of a drill (idle, showing the hands, counting in, running, result), per cube source, the keys, and what is saved.
- `text.md`: every string on the page: headings, button labels, tooltips, the line said for each trick, the instructions and result lines of each drill, empty states, notes for each cube source, glossary entries.
- `mock.html`: one static page that shows the design with the site's tokens (light and dark). Placeholders for the cube and the hands are fine.

Do not change any other file. Do not commit.
