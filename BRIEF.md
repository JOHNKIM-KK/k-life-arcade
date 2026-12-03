# 민망한 순간 게임 모음 — 공통 제작 지침

Inspiration: vole.wtf "Kick the Ball Back" — a tiny web game about an everyday socially-awkward moment.
A ball rolls to you, kids stare, you drag your foot to kick it back; fail and they walk up and say "We're still waiting".
Why it works: (1) instantly relatable micro-anxiety, (2) ONE gesture input, 30-second rounds,
(3) failure is funnier than success — NPCs react, judge, comment, (4) cheap, slightly absurd ("병맛") presentation.

## Hard rules
- Each game lives in `games/<slug>/` with exactly `index.html` + `game.js` (more files only if truly needed).
- No build, no npm, no external network requests. Must work when opened via `file://` AND via `http://localhost`.
- `index.html` loads `../shared/kit.css`, `../shared/kit.js`, then `game.js` (plain scripts, no ES modules).
- Read `games/shared/kit.js` fully before writing code. Use it; do NOT modify `shared/`. If something is missing, write it locally in your game.js.
- All visible text is Korean, casual and funny. Short NPC lines, 병맛 tone, never mean-spirited toward real groups.
- Logical canvas is 960x600 (Kit.W/Kit.H). Draw everything in canvas; use Kit.titleScreen / Kit.resultScreen / Kit.toast for DOM UI.
- Characters: always via `Kit.drawPerson` (sticker-outline style) so photo cutouts can be swapped in later via `o.images`.
  Put any per-NPC image hooks in one place: a `CAST` array at the top of game.js with fields like
  `{ name, skin, shirt, pants, hair, longHair, images: null }`.
- Backgrounds: one `drawBackground(ctx)` function, flat illustrated shapes, bold colors.
- Sound: Kit.sfx.play('pop'|'thud'|'whoosh'|'ding'|'good'|'bad'|'tick'|'splash'|'click').
- Must work with mouse AND touch (Kit.pointer handles both). Keyboard (Space) is a nice extra for timing games.

## Game structure (every game)
1. Title screen: `hook` (e.g. "저기요…"), title, 1–2 line how-to.
2. 5–7 short rounds, each with a different NPC / variation (randomized parameters) so replays differ.
3. Each round: setup tension (NPC stares / timer / something approaching) → one player action → outcome.
4. Outcome reaction is the payoff: NPC mood change, speech bubble (Kit.bubble), big caption (Kit.caption), sfx.
   Write MANY varied fail lines (≥ 8 per fail type) and some success lines. Failure must be the funniest part.
   Include at least one "too perfect / overdoing it" outcome that is also awkward (e.g. holding the door for someone 30m away).
5. Result screen: headline judging the player ("눈치 레벨: 화석"), stats, and `shareText` like
   "엘리베이터에서 7명 중 5명한테 욕먹음 🛗".
6. Retry restarts cleanly (no duplicated listeners/loops — create stage/loop/pointer ONCE, reset state).

## Quality bar
- Readable game state at a glance; animate with easing, little squash/bounce. 60fps, no allocations per frame beyond trivial.
- Tuned so a first-timer succeeds ~40–60% of rounds.
- Before finishing: `node -e "new (require('vm').Script)(require('fs').readFileSync('games/<slug>/game.js','utf8'))"` must pass,
  and re-read your code once for runtime errors (undefined vars, wrong Kit API names). Do NOT use a browser — the lead will playtest.
- Final report (short): how to play, the rounds/variations, list of fail types, any Kit gaps you worked around.
