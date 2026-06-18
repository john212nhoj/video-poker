# Video Poker Tournament — Rules

## Overview

Live-room **Super Double Bonus** tournament. All players receive the **same cards** each hand. After **10 hands**, rankings are decided by **cumulative score**. The top **20%** of players win prizes from the **90% distributable pool**.

---

## Entry & Pool

| Item | Value |
|------|-------|
| Entry fee | **100 Coins** per player |
| Platform fee | **10%** of gross pool |
| Prize pool | **90%** of gross pool |
| Win rate | Top **20%** by total score |

**Example:** 100 players → gross 10,000 → platform 1,000 → **prize pool 9,000** → 1st wins **3,600** (40%).

---

## Prize Split (of prize pool)

| Rank | Share |
|------|-------|
| 1st | 40% |
| 2nd | 20% |
| 3rd | 10% |
| 4th–6th | 5% each |
| 7th–10th | 2.5% each |
| 11th+ | Equal split of remainder (when >10 winners) |

---

## Gameplay

1. **Register** before the countdown ends (100 Coins).
2. Play **10 hands** of Video Poker (Bet 1–5).
3. **Hold/discard** cards, then draw.
4. On a **winning hand**, choose **Collect** or **Gamble ×2** (higher card doubles payout; tie returns stake).
5. Scores **accumulate** across all 10 hands.
6. When the tournament ends → **Live Draw** → **Your Result** → **Leaderboard**.

---

## Live Draw

- Winners are revealed in **reverse score order** (lowest winning score first, **1st place last**).
- Final board shows **1st–3rd** individually, **4th–6th** and **7th–10th** grouped (same bonus tier).
- Full standings list shows every player's 10-hand total.

---

## Demo Mode

Add `?demo=1` for testing:

- **50–100** simulated players
- **12-second** registration window
- Use `?new=1` to reset saved state

---

## Quick URLs

| Page | URL |
|------|-----|
| Hub | `hub.html` |
| Play | `index.html?demo=1` |
| Draw preview | `draw.html?preview=draw&demo=1` |
| Win preview | `outcome.html?preview=win` |
| Lose preview | `outcome.html?preview=lose` |
| Leaderboard | `results.html` |

Local server: `ruby -run -e httpd . -p 8888` → http://localhost:8888/hub.html
