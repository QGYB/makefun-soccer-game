[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/QGYB/makefun-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/QGYB/makefun-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Comeback Kings

Kingsford Athletic are two goals down against Northgate United. The floodlights are on, the stand is packed, and there are twenty minutes left.

## How to play

Run `node serve.ts` and open the local URL it prints. Choose **Comeback** to start at 70:00, or **Full Match** for a 0–0 kickoff and a change of ends at half-time. Both modes end at 90:00. A full match takes about seven and a half minutes of live play.

The gold ring marks your player. Follow completed passes with the receiving player and hold press to close down if Northgate take the ball. Aim toward either side of the goal with up or down as you release a shot. The touchlines and end boards keep the ball in play.

| Action | Control |
| --- | --- |
| Move | WASD or arrows |
| Pass | Space or click the pitch |
| Shoot | Hold and release Shift or hold and release a click on the pitch |
| Sprint | Hold Shift while moving |
| Press and tackle | Hold J or right-click |
| Substitute the most tired eligible outfielder | X or the Sub button, twice per match |
| Pause or resume | P or Esc |
| Start Comeback or continue at half-time | Enter |
| Start Full Match from the title | F |
| Play again | R |

## Why this game works

At 70:00, the quickest way to change the match is to move Northgate's press. Carry the ball across the pitch and pass into the space the press leaves open. A completed pass builds belief, which helps Kingsford cover the next run more quickly and brings the crowd up with them.

A charged shot gives you more pace and lift, but charging on the move uses sprint stamina. Create room before winding up, and use your two substitutions to refresh the most tired outfield players.

## Test run

- Headless Chromium rendered the title and verified movement, a completed pass, substitution, the running clock and pause/resume. A controlled position produced a charged goal for 1–2. Advancing the clock to the final minute verified full-time at 90:00 and restart. Full Match started 0–0, reached half-time and switched ends.
- Headed Chromium verified a mouse start, P to pause and a mouse resume. Both browser runs logged zero console errors and zero external requests.
- Two packaging runs into `out` produced byte-identical output. The dossier was 774,645 bytes. All four browser captures decoded as 1280×720 JPEGs under 256 KiB.

