# Live Video Poker Tournament

Mobile-first prototype for a live-room Video Poker championship: register → 10 shared-deal hands → live prize draw → personal result → leaderboard.

**Version:** 1.0.0

## Start

```bash
cd game-winners-page
ruby -run -e httpd . -p 8888
```

Open **http://localhost:8888/hub.html**

Recommended first run: **http://localhost:8888/index.html?demo=1&new=1**

## User Flow

```
hub.html          Navigation & rules
    ↓
index.html        Register → play 10 hands (shared cards, gamble on win)
    ↓
draw.html         Live draw — reverse reveal, grouped winner board
    ↓
outcome.html      Personal win / lose result
    ↓
results.html      Prize split + room chat
```

## Pages

| File | Purpose |
|------|---------|
| `hub.html` | Entry hub, demo links, prize rules |
| `index.html` | Live room UI + gameplay |
| `draw.html` | Winner ceremony & full standings |
| `outcome.html` | Individual result with suspense reveal |
| `results.html` | Final leaderboard & chat |
| `shared.js` | Game logic, state, prize math, bot simulation |
| `game.js` | Gameplay UI (`index.html`) |
| `draw.js` | Draw ceremony UI (`draw.html`) |
| `outcome.js` | Personal result UI (`outcome.html`) |
| `results.js` | Leaderboard UI (`results.html`) |
| `ui.js` | Transitions, confetti, navigation helpers |

## Key Rules

- **Entry:** 100 Coins · **Pool:** 90% to winners, 10% platform
- **Winners:** Top 20% by 10-hand cumulative score
- **Prizes:** 1st 40% · 2nd 20% · 3rd 10% · 4–6th 5% each · 7–10th 2.5% each
- **Cards:** Same deal per hand for all players in the room
- **Gamble:** Only after a winning hand (not before deal)

See [RULES.md](RULES.md) for full details.

## URL Parameters

| Param | Effect |
|-------|--------|
| `demo=1` | 50–100 bots, 12s registration |
| `new=1` | Reset tournament state |
| `preview=draw` | Draw page demo (skip gameplay) |
| `preview=win` / `preview=lose` | Outcome page previews |

## State

Persisted in `localStorage` key `videoPoker_v4`. Reset via hub **Reset State**, `?new=1`, or:

```js
localStorage.removeItem('videoPoker_v4')
```

## Tech Notes

- Static HTML/CSS/JS — no build step
- External scripts used instead of large inline `<script>` blocks (browser reliability)
- Cache-bust query strings on script tags (`?v=18`, etc.)
