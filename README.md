# PROPWASH: Last Season

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/helloESA/propwash-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/helloESA/propwash-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

[Bounty: Make the best flight game](https://make.fun/bounty/best-flight-game-20261219-1200)

A crop-duster flight game over a patchwork valley. Spray, seed and
pollinate through target gates, aim upwind because the wind bends
your plume, mind tank, fuel and hull, take Mabel's radio calls from
the silo tower, and land on RWY 27 before the locust front crosses
the valley.

- 10 harvest sorties, from First Swath to the Locust Front final
- 3 biplanes: PW-7 Moth, PW-9 Kite, PW-12 Ox
- 18 refits in 6 slots x 3 tiers, each changing a real flight number
- 24 feats with code-drawn icons
- Interactive opening menu, season map, hangar, feats, settings
- Chase and cockpit cameras, functional minimap, dynamic decision
  cards priced from live state (tank bingo, wind, hives, fuel,
  landing — bonus and costs move with rows, combo and the locust
  clock), stall, flaps, bird strikes,
- Live score ledger: spray on the target row trickles points,
  clipped rings pay partial, clean swath combos pay most; the
  debrief breaks down the same ledger the HUD showed
  hive penalties, landing grades and a graded debrief

## Controls

WASD / arrows or mouse to fly, SPACE or click to spray, SHIFT/CTRL
throttle, F flaps, C camera, M season map, P pause, H control guide,
1/2 to choose on a decision card.

## Run

Open `game/index.html` in a desktop browser, or serve `game/` with
any static server. No network requests; everything is local.

Entry hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the
dossier from `game/` and `screenshots/`.

MIT licensed. Font: Fredoka (SIL OFL, see game/assets/FREDOKA-OFL.txt).
