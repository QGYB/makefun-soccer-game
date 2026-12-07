[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/QGYB/makefun-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/QGYB/makefun-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Harbour Lights FC

Take the amber shirts of Harbour Lights into a six-a-side match against Dockside Rovers at Quayside Ground. Each half lasts 90 real seconds, with the match clock counting up to 90:00. The teams swap ends at half-time.

## Play

Run `node serve.ts` with Node 22 or newer and visit http://localhost:8080. With another static server, open the served `game/index.html`. Choose Amateur or Pro, then click Start Match or press Enter.

| Input | Action |
| --- | --- |
| WASD or arrows | Move the selected player |
| Space or click | Pass to a teammate with room |
| Shift or hold and release click | Chip a shot toward goal. Hold Shift while moving to sprint. |
| J or right-click | Tackle. Hold J to close down the ball carrier. |
| P or Esc | Pause or resume |
| R | Play again at full-time |

## Why this game works

The ring and stamina bar tell you who you control and how long they can keep sprinting. Teammates run into space as you carry the ball, and Pro gives Rovers more pace when closing you down. The raised ball and its ground shadow show when a chip is out of reach. Shot URLs in `shots.json` freeze the regular renderer at four match moments.

### Test run

- Headless Chrome rendered the kickoff title, action at 34:12, a 2–1 goal celebration, and a 3–2 full-time result at 90:00. The four 1280 × 720 JPEGs are each under 256 KiB.
- A browser playtest selected Pro with the mouse, started the match, paused with P, and resumed with the button. The clock stopped during pause and advanced after resume. Chrome reported zero page errors or external requests.
- A scripted simulation checked movement, sprint stamina, passing, chipping, tackling, post rebounds, scoring, the conceding team's kickoff, the halftime switch, and the 90:00 finish.
