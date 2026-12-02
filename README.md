# WORDWELD — Weld Two Words Into One

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mrsaepudin40/wordweld-word-game/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mrsaepudin40/wordweld-word-game/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A 2D word-forge game, built for the [make.fun word game bounty](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Pure canvas, no engine, no network — two words go on the anvil, and you weld them into one real compound word.

## The loop

- **Weld** — two words appear, e.g. SUN + FLOWER. Type the ONE real word they make (SUNFLOWER) and press Enter. The seam letters — the two either side of the join — flash gold and sparks fly.
- **Chain** — every weld in a row raises the multiplier, up to ×9. A long word on a hot chain is the big score; a short safe weld is the small one.
- **Rivets** — 3 per run. A wrong weld or a cold timer cracks one. At zero rivets, the run is over.
- **Timer** — each pair has its own clock (30s for short welds, 25s, then 20s for long ones), trimmed as the rounds climb.
- **Hint** — H reveals the seam letters, for −15 points. Never a full answer.
- **173 pairs** — a hand-written bank of real compound words (BUTTERFLY, KEYBOARD, RAINBOW, THUNDERBOLT, HUMMINGBIRD…), dealt by a seeded RNG so no run repeats itself.

## Controls

| Key | Action |
| --- | --- |
| Type letters | Fill the answer slots |
| Enter | Strike the weld |
| Backspace | Fix a letter |
| H | Hint — reveals the seam (−15) / how to play on the title screen |
| P / Esc | Pause |
| R / N | Instant new run |

Mouse: click the HINT and NEW RUN buttons, or click anywhere on the title / end screens to start.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in any desktop browser. Screenshots in `screenshots/` are real renders of the game itself (`?shot=weld|howto|chain|end` stages each scene).

## License

MIT — see [LICENSE](LICENSE).
