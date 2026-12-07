[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/QGYB/makefun-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/QGYB/makefun-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Comeback Kings

## Why this game works

Two goals down under the floodlights, every pass can bring Kingsford Park back to life. Find the runner, win the ball back early, and leave time to place your shot.

Comeback begins at 70:00 with Kingsford Athletic trailing Northgate United 0–2. Full Match starts level and swaps ends after 45 minutes.

Run `node serve.ts` and open http://localhost:8080. Click a mode to start.

| Input | Action |
| --- | --- |
| Arrows or WASD | Move and aim |
| Space or X | Send a ground pass toward a teammate |
| Hold Shift or Z, then release | Charge and strike |
| S | Close down and tackle out of possession, or move down with the ball |
| Tab or 1 / 2 | Freshen the most tired or second-most tired outfield player |
| M | Toggle sound |
| R or Play Again | Restart the current mode at full time |

Completed passes, tackles won, and shots on target build belief. Listen for the crowd as the meter climbs. Charge longer for more pace and lift, and aim up or down to pick a corner. A full charge from too close can carry the ball over the bar. Tired legs lose pace, so use the two changes when you need a fresh runner.

The four views in `shots.json` freeze a kickoff, a rising shot, a goal celebration, and full time. Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to collect the playable files, screenshots, and dossier.
