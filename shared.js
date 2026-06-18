const STORAGE_KEY = "videoPoker_v4";

const SUITS = ["s", "h", "d", "c"];
const SUIT_SYM = { s: "♠", h: "♥", d: "♦", c: "♣" };
const RANK_LABEL = { 11: "J", 12: "Q", 13: "K", 14: "A" };

const TOURNAMENT_HANDS = 10;
const REG_SECONDS = 30;
const HAND_SECONDS = 20;
const REG_START_BOTS = 8;
const ENTRY_FEE = 100;
const POOL_RATE = 0.9;
const PLATFORM_RATE = 0.1;
const WIN_RATE = 0.2;
const MAX_WINNERS = 10;
const DEMO_MIN_PLAYERS = 50;
const DEMO_MAX_PLAYERS = 100;

/** Super Double Bonus paytable — payouts per bet level 1–5 */
const PAYTABLE = [
  { key: "royal_flush", name: "Royal Flush", payouts: [250, 500, 750, 1000, 4000], category: 12 },
  { key: "straight_flush", name: "Straight Flush", payouts: [80, 160, 240, 320, 400], category: 11 },
  { key: "four_aces", name: "Four Aces", payouts: [160, 320, 480, 640, 800], category: 10 },
  { key: "four_jk", name: "Four J–K", payouts: [120, 240, 360, 480, 600], category: 9 },
  { key: "four_234", name: "Four 2–4", payouts: [80, 160, 240, 320, 400], category: 8 },
  { key: "four_510", name: "Four 5–10", payouts: [50, 100, 150, 200, 250], category: 7 },
  { key: "full_house", name: "Full House", payouts: [9, 18, 27, 36, 45], category: 6 },
  { key: "flush", name: "Flush", payouts: [5, 10, 15, 20, 25], category: 5 },
  { key: "straight", name: "Straight", payouts: [4, 8, 12, 16, 20], category: 4 },
  { key: "three_kind", name: "Three of a Kind", payouts: [3, 6, 9, 12, 15], category: 3 },
  { key: "two_pair", name: "Two Pair", payouts: [1, 2, 3, 4, 5], category: 2 },
  { key: "jacks_or_better", name: "Jacks or Better", payouts: [1, 2, 3, 4, 5], category: 1 },
];

/** Prize pool split (of the 90% distributable pool) — fixed tiers, not renormalized */
const PRIZE_TIERS = [
  { rank: "1st", medal: "🥇", share: 0.40, pctLabel: "40%" },
  { rank: "2nd", medal: "🥈", share: 0.20, pctLabel: "20%" },
  { rank: "3rd", medal: "🥉", share: 0.10, pctLabel: "10%" },
  { rank: "4th", medal: "", share: 0.05, pctLabel: "5%" },
  { rank: "5th", medal: "", share: 0.05, pctLabel: "5%" },
  { rank: "6th", medal: "", share: 0.05, pctLabel: "5%" },
  { rank: "7th", medal: "", share: 0.025, pctLabel: "2.5%" },
  { rank: "8th", medal: "", share: 0.025, pctLabel: "2.5%" },
  { rank: "9th", medal: "", share: 0.025, pctLabel: "2.5%" },
  { rank: "10th", medal: "", share: 0.025, pctLabel: "2.5%" },
];

const PRIZE_SHARES = PRIZE_TIERS.map((t) => t.share);
const RANK_ORDINALS = PRIZE_TIERS.map((t) => t.rank);
const MEDALS = ["🥇", "🥈", "🥉"];

const BOT_ROSTER = [
  { playerId: "bot1", name: "ShadowKing", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ShadowKing&backgroundColor=f5c842" },
  { playerId: "bot2", name: "LunaStar", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=LunaStar&backgroundColor=c0c8d8" },
  { playerId: "bot3", name: "NeonPulse", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NeonPulse&backgroundColor=cd7f4a" },
  { playerId: "bot4", name: "PixelFox", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=PixelFox" },
  { playerId: "bot5", name: "StormRider", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=StormRider" },
  { playerId: "bot6", name: "CyberWolf", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CyberWolf" },
  { playerId: "bot7", name: "BlazeKnight", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=BlazeKnight" },
  { playerId: "bot8", name: "FrostMage", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=FrostMage" },
  { playerId: "bot9", name: "ThunderBolt", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ThunderBolt" },
  { playerId: "bot10", name: "StarDust", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=StarDust" },
];

const DEFAULT_DRAW_HISTORY = [
  { roundId: 2846, handName: "Royal Flush", cards: [{ rank: 14, suit: "s" }, { rank: 13, suit: "s" }, { rank: 12, suit: "s" }, { rank: 11, suit: "s" }, { rank: 10, suit: "s" }] },
  { roundId: 2845, handName: "Full House", cards: [{ rank: 9, suit: "h" }, { rank: 9, suit: "d" }, { rank: 9, suit: "c" }, { rank: 5, suit: "s" }, { rank: 5, suit: "h" }] },
];

function cardLabel(rank) {
  return RANK_LABEL[rank] || String(rank);
}

function formatCard(c) {
  return cardLabel(c.rank) + SUIT_SYM[c.suit];
}

function formatCoins(n) {
  return Number(n).toLocaleString("en-US");
}

function formatScore(n) {
  return Number(n).toLocaleString("en-US");
}

function isRedSuit(suit) {
  return suit === "h" || suit === "d";
}

function defaultAvatar(seed) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) deck.push({ rank, suit });
  }
  return deck;
}

function shuffle(deck) {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function evaluateHand(cards) {
  const ranks = cards.map((c) => c.rank).sort((a, b) => a - b);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits.every((s) => s === suits[0]);

  let isStraight = false;
  let straightHigh = 0;
  const unique = [...new Set(ranks)];
  if (unique.length === 5) {
    if (unique[4] - unique[0] === 4) {
      isStraight = true;
      straightHigh = unique[4];
    } else if (unique.join(",") === "2,3,4,5,14") {
      isStraight = true;
      straightHigh = 5;
    }
  }

  const counts = {};
  ranks.forEach((r) => { counts[r] = (counts[r] || 0) + 1; });
  const groups = Object.entries(counts)
    .map(([r, c]) => ({ rank: +r, count: c }))
    .sort((a, b) => b.count - a.count || b.rank - a.rank);

  const kickers = ranks.slice().sort((a, b) => b - a);

  if (isFlush && isStraight && straightHigh === 14) {
    return { key: "royal_flush", name: "Royal Flush", category: 12, tiebreakers: [14] };
  }
  if (isFlush && isStraight) {
    return { key: "straight_flush", name: "Straight Flush", category: 11, tiebreakers: [straightHigh] };
  }
  if (groups[0].count === 4) {
    const quad = groups[0].rank;
    let key = "four_510";
    if (quad === 14) key = "four_aces";
    else if (quad >= 11) key = "four_jk";
    else if (quad >= 2 && quad <= 4) key = "four_234";
    const row = PAYTABLE.find((p) => p.key === key);
    return { key, name: row.name, category: row.category, tiebreakers: [quad, groups[1].rank] };
  }
  if (groups[0].count === 3 && groups[1].count === 2) {
    return { key: "full_house", name: "Full House", category: 6, tiebreakers: [groups[0].rank, groups[1].rank] };
  }
  if (isFlush) {
    return { key: "flush", name: "Flush", category: 5, tiebreakers: kickers };
  }
  if (isStraight) {
    return { key: "straight", name: "Straight", category: 4, tiebreakers: [straightHigh] };
  }
  if (groups[0].count === 3) {
    return { key: "three_kind", name: "Three of a Kind", category: 3, tiebreakers: [groups[0].rank, ...groups.slice(1).map((g) => g.rank).sort((a, b) => b - a)] };
  }
  if (groups[0].count === 2 && groups[1].count === 2) {
    const hi = Math.max(groups[0].rank, groups[1].rank);
    const lo = Math.min(groups[0].rank, groups[1].rank);
    return { key: "two_pair", name: "Two Pair", category: 2, tiebreakers: [hi, lo, groups[2].rank] };
  }
  if (groups[0].count === 2 && groups[0].rank >= 11) {
    return { key: "jacks_or_better", name: "Jacks or Better", category: 1, tiebreakers: [groups[0].rank, ...groups.slice(1).map((g) => g.rank).sort((a, b) => b - a)] };
  }
  return { key: "high_card", name: "High Card", category: 0, tiebreakers: kickers };
}

function compareHands(a, b) {
  if (a.category !== b.category) return a.category - b.category;
  const len = Math.max(a.tiebreakers.length, b.tiebreakers.length);
  for (let i = 0; i < len; i++) {
    const av = a.tiebreakers[i] || 0;
    const bv = b.tiebreakers[i] || 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function getPayout(handResult, betLevel) {
  if (!handResult || handResult.category === 0) return 0;
  const row = PAYTABLE.find((p) => p.key === handResult.key);
  if (!row) return 0;
  const level = Math.max(1, Math.min(5, betLevel || 1));
  return row.payouts[level - 1];
}

function handScore(handResult) {
  let score = handResult.category * 1000;
  handResult.tiebreakers.forEach((t, i) => {
    score += t * Math.pow(15, Math.max(0, 3 - i));
  });
  return Math.round(score);
}

function computeWinnerCount(count) {
  return Math.min(MAX_WINNERS, Math.max(1, Math.floor(count * WIN_RATE)));
}

function computePool(state) {
  const count = (state.registered || []).length;
  const gross = count * ENTRY_FEE;
  state.grossPool = gross;
  state.platformFee = Math.round(gross * PLATFORM_RATE);
  state.prizePool = Math.round(gross * POOL_RATE);
  state.winnerCount = computeWinnerCount(count);
  return state;
}

function buildPrizeTable(state) {
  const pool = state.prizePool || 0;
  const n = state.winnerCount || 1;
  const rows = [];
  const topPaid = Math.min(n, PRIZE_TIERS.length);

  for (let i = 0; i < topPaid; i++) {
    const t = PRIZE_TIERS[i];
    const amount = Math.round(pool * t.share);
    rows.push({
      rank: t.rank,
      medal: t.medal,
      share: t.share,
      pct: t.pctLabel,
      amount,
      bonus: `${formatCoins(amount)} Coins`,
    });
  }

  if (n > PRIZE_TIERS.length) {
    const allocated = PRIZE_TIERS.reduce((sum, t) => sum + Math.round(pool * t.share), 0);
    const remainder = Math.max(0, pool - allocated);
    const extra = n - PRIZE_TIERS.length;
    const perExtra = Math.round(remainder / extra);
    const pctEach = pool > 0 ? Math.round((perExtra / pool) * 1000) / 10 : 0;
    for (let i = 0; i < extra; i++) {
      const place = PRIZE_TIERS.length + i + 1;
      rows.push({
        rank: `${place}th`,
        medal: "",
        share: perExtra / pool,
        pct: `${pctEach}%`,
        amount: perExtra,
        bonus: `${formatCoins(perExtra)} Coins`,
      });
    }
  }

  return rows;
}

function createDefaultState(opts = {}) {
  const now = Date.now();
  const demoCount = opts.demo ? (opts.demoCount ?? randomDemoPlayerCount()) : null;
  const state = {
    tournamentId: 2847,
    phase: "registration",
    registrationEndsAt: now + REG_SECONDS * 1000,
    registrationStartedAt: now,
    handEndsAt: null,
    totalHands: TOURNAMENT_HANDS,
    currentHand: 0,
    grossPool: 0,
    platformFee: 0,
    prizePool: 0,
    winnerCount: 2,
    demo: !!opts.demo,
    demoPlayerTarget: demoCount,
    registered: seedBotRegistrations({ demo: opts.demo }),
    leaderboard: null,
    roundResults: null,
    liveTop10: null,
    drawHistory: structuredClone(DEFAULT_DRAW_HISTORY),
    deck: shuffle(createDeck()),
    tournamentHands: null,
    players: {},
  };
  computePool(state);
  return state;
}

function randomDemoPlayerCount() {
  return DEMO_MIN_PLAYERS + Math.floor(Math.random() * (DEMO_MAX_PLAYERS - DEMO_MIN_PLAYERS + 1));
}

function buildBotRoster(size) {
  const roster = [];
  for (let i = 0; i < size; i++) {
    if (i < BOT_ROSTER.length) roster.push(BOT_ROSTER[i]);
    else {
      roster.push({
        playerId: `bot${i + 1}`,
        name: `Player${i + 1}`,
        avatar: defaultAvatar(`vp-player-${i + 1}`),
      });
    }
  }
  return roster;
}

function seedBotRegistrations(opts = {}) {
  const count = opts.startCount ?? (opts.demo ? REG_START_BOTS : 0);
  if (count <= 0) return [];
  return buildBotRoster(count).map((b) => ({
    playerId: b.playerId,
    name: b.name,
    avatar: b.avatar,
    isBot: true,
    registeredAt: Date.now(),
    entryFee: ENTRY_FEE,
  }));
}

function tickRegistrationGrowth(state) {
  if (state.phase !== "registration") return false;

  const now = Date.now();
  const started = state.registrationStartedAt
    || (state.registrationEndsAt - REG_SECONDS * 1000);
  const total = Math.max(1, state.registrationEndsAt - started);
  const progress = Math.min(1, Math.max(0, (now - started) / total));

  let target;
  if (state.demoPlayerTarget) {
    target = Math.floor(REG_START_BOTS + (state.demoPlayerTarget - REG_START_BOTS) * progress);
  } else {
    const goal = 50;
    target = Math.floor(3 + (goal - 3) * progress);
  }

  let changed = false;
  while ((state.registered || []).length < target) {
    const i = state.registered.length;
    const b = buildBotRoster(i + 1)[i];
    state.registered.push({
      playerId: b.playerId,
      name: b.name,
      avatar: b.avatar,
      isBot: true,
      registeredAt: Date.now(),
      entryFee: ENTRY_FEE,
    });
    changed = true;
  }

  if (changed) {
    computePool(state);
    saveState(state);
  }
  return changed;
}

function ensureDemoPopulation(state) {
  if (!state.demoPlayerTarget) state.demoPlayerTarget = randomDemoPlayerCount();
  const target = state.demoPlayerTarget;
  if (!state.registered) state.registered = [];
  while (state.registered.length < target) {
    const i = state.registered.length;
    const b = buildBotRoster(i + 1)[i];
    state.registered.push({
      playerId: b.playerId,
      name: b.name,
      avatar: b.avatar,
      isBot: true,
      registeredAt: Date.now(),
      entryFee: ENTRY_FEE,
    });
  }
  computePool(state);
  state.prizeTable = buildPrizeTable(state);
  saveState(state);
  return state;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState({});
    const parsed = JSON.parse(raw);
    const state = { ...createDefaultState(), ...parsed };
    if (!state.registered?.length) state.registered = seedBotRegistrations();
    if (!state.drawHistory?.length) state.drawHistory = structuredClone(DEFAULT_DRAW_HISTORY);
    computePool(state);
    return state;
  } catch {
    return createDefaultState({});
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function isRegistered(state, playerId) {
  return (state.registered || []).some((r) => r.playerId === playerId);
}

function freshHandEntry() {
  return {
    cards: null,
    held: [false, false, false, false, false],
    phase: "idle",
    handResult: null,
    handHistory: [],
    totalScore: 0,
    bestHand: null,
    handsPlayed: 0,
    betLevel: 1,
    pendingPayout: 0,
    doubleDealerCard: null,
    doubleChoiceCards: [],
    doublePlayerCard: null,
    doublePickedIndex: null,
    gambleOutcome: null,
    name: null,
    avatar: null,
  };
}

function getPlayerEntry(state, playerId) {
  if (!state.players[playerId]) {
    state.players[playerId] = freshHandEntry();
  }
  return state.players[playerId];
}

function resetHandState(entry) {
  entry.cards = null;
  entry.held = [false, false, false, false, false];
  entry.phase = "idle";
  entry.handResult = null;
  entry.pendingPayout = 0;
  entry.doubleDealerCard = null;
  entry.doubleChoiceCards = [];
  entry.doublePlayerCard = null;
  entry.doublePickedIndex = null;
  entry.gambleOutcome = null;
}

function pullFromDeckRef(deck) {
  if (!deck.length) deck.push(...shuffle(createDeck()));
  return deck.shift();
}

function cloneCard(c) {
  return { rank: c.rank, suit: c.suit };
}

/** Pre-generate all 10 hands so every player in the room sees the same cards per hand */
function generateTournamentHands(deck) {
  const hands = [];
  const d = deck || shuffle(createDeck());
  for (let h = 0; h < TOURNAMENT_HANDS; h++) {
    const deal = [0, 1, 2, 3, 4].map(() => cloneCard(pullFromDeckRef(d)));
    const slotDraws = {};
    for (let i = 0; i < 5; i++) {
      slotDraws[i] = cloneCard(pullFromDeckRef(d));
    }
    hands.push({ deal, slotDraws });
  }
  return { hands, deck: d };
}

function ensureTournamentHands(state) {
  if (!state.tournamentHands?.length) {
    const generated = generateTournamentHands(state.deck);
    state.tournamentHands = generated.hands;
    state.deck = generated.deck;
  }
  return state.tournamentHands;
}

function getSharedHandDef(state) {
  const hands = ensureTournamentHands(state);
  const idx = Math.max(0, (state.currentHand || 1) - 1);
  return hands[idx] || hands[0];
}

function ensureDeck(state) {
  if (!state.deck?.length) state.deck = shuffle(createDeck());
}

function drawFromDeck(state) {
  ensureDeck(state);
  if (state.deck.length < 1) state.deck = shuffle(createDeck());
  return state.deck.shift();
}

function smartHold(cards) {
  const held = [false, false, false, false, false];
  const counts = {};
  cards.forEach((c, i) => {
    counts[c.rank] = counts[c.rank] || [];
    counts[c.rank].push(i);
  });
  let best = [];
  Object.values(counts).forEach((idxs) => {
    if (idxs.length > best.length) best = idxs;
    else if (idxs.length === best.length && cards[idxs[0]].rank > cards[best[0]]?.rank) best = idxs;
  });
  if (best.length >= 2) {
    best.forEach((i) => { held[i] = true; });
    return held;
  }
  cards.forEach((c, i) => {
    if (c.rank >= 11) held[i] = true;
  });
  return held;
}

function finalizeHandCredits(entry, state) {
  const credits = entry.pendingPayout;
  entry.totalScore += credits;
  entry.handHistory.push({
    handNum: state.currentHand,
    cards: [...entry.cards],
    handResult: { ...entry.handResult, tiebreakers: [...(entry.handResult?.tiebreakers || [])] },
    score: credits,
    betLevel: entry.betLevel,
    doubled: entry.doubledGamble || false,
    gambleOutcome: entry.gambleOutcome || null,
  });
  entry.handsPlayed = state.currentHand;
  if (entry.handResult && (!entry.bestHand || compareHands(entry.handResult, entry.bestHand.handResult) > 0)) {
    entry.bestHand = {
      cards: [...entry.cards],
      handResult: { ...entry.handResult, tiebreakers: [...(entry.handResult?.tiebreakers || [])] },
    };
  }
  entry.phase = "complete";
  entry.pendingPayout = 0;
  refreshLiveLeaderboard(state);
  return credits;
}

function simulateBotHandFromShared(handDef, handNum) {
  const betLevel = 1 + Math.floor(Math.random() * 5);
  const cards = handDef.deal.map(cloneCard);
  const held = smartHold(cards);
  for (let i = 0; i < 5; i++) {
    if (!held[i]) cards[i] = cloneCard(handDef.slotDraws[i]);
  }
  const handResult = evaluateHand(cards);
  let payout = getPayout(handResult, betLevel);
  let doubled = false;
  let gambleOutcome = null;
  if (payout > 0 && Math.random() < 0.25) {
    const ranks = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    const dealerRank = ranks[Math.floor(Math.random() * ranks.length)];
    const pickRank = ranks[Math.floor(Math.random() * ranks.length)];
    if (pickRank > dealerRank) {
      doubled = true;
      gambleOutcome = "win";
      payout *= 2;
    } else if (pickRank < dealerRank) {
      gambleOutcome = "lose";
      payout = 0;
    } else {
      gambleOutcome = "tie";
    }
  }
  return { handNum, cards, handResult, score: payout, betLevel, doubled, gambleOutcome };
}

function simulateBotTournament(bot, state) {
  const hands = ensureTournamentHands(state);
  const handHistory = [];
  let totalScore = 0;
  let bestHand = null;

  for (let n = 1; n <= TOURNAMENT_HANDS; n++) {
    const handDef = hands[n - 1];
    const result = simulateBotHandFromShared(handDef, n);
    handHistory.push({
      handNum: result.handNum,
      cards: result.cards,
      handResult: result.handResult,
      score: result.score,
      betLevel: result.betLevel,
      doubled: result.doubled,
      gambleOutcome: result.gambleOutcome,
    });
    totalScore += result.score;
    if (!bestHand || compareHands(result.handResult, bestHand.handResult) > 0) {
      bestHand = { cards: result.cards, handResult: result.handResult };
    }
  }

  return {
    playerId: bot.playerId,
    name: bot.name,
    avatar: bot.avatar,
    isBot: true,
    handHistory,
    totalScore,
    bestHand,
    handsPlayed: TOURNAMENT_HANDS,
  };
}

function recordZeroHand(entry, state) {
  entry.handHistory.push({
    handNum: state.currentHand,
    cards: entry.cards ? [...entry.cards] : [],
    handResult: entry.handResult,
    score: 0,
    betLevel: entry.betLevel || 1,
    doubled: false,
    gambleOutcome: null,
  });
  entry.handsPlayed = state.currentHand;
  entry.phase = "complete";
  entry.pendingPayout = 0;
  refreshLiveLeaderboard(state);
}

function autoPlayHandFromIdle(state, entry) {
  const shared = getSharedHandDef(state);
  entry.betLevel = entry.betLevel || 1;
  entry.cards = shared.deal.map(cloneCard);
  entry.held = smartHold(entry.cards);
  for (let i = 0; i < 5; i++) {
    if (!entry.held[i]) entry.cards[i] = cloneCard(shared.slotDraws[i]);
  }
  entry.handResult = evaluateHand(entry.cards);
  const payout = getPayout(entry.handResult, entry.betLevel);
  if (payout > 0) {
    entry.pendingPayout = payout;
    finalizeHandCredits(entry, state);
  } else {
    recordZeroHand(entry, state);
  }
}

function forceCompletePlayerHand(state, playerId) {
  const entry = getPlayerEntry(state, playerId);
  if (entry.handsPlayed >= state.currentHand) return;

  if (entry.phase === "idle") {
    autoPlayHandFromIdle(state, entry);
    return;
  }
  if (entry.phase === "dealt") {
    const shared = getSharedHandDef(state);
    for (let i = 0; i < 5; i++) {
      if (!entry.held[i]) entry.cards[i] = cloneCard(shared.slotDraws[i]);
    }
    entry.handResult = evaluateHand(entry.cards);
    const payout = getPayout(entry.handResult, entry.betLevel);
    if (payout > 0) {
      entry.pendingPayout = payout;
      finalizeHandCredits(entry, state);
    } else {
      recordZeroHand(entry, state);
    }
    return;
  }
  if (entry.phase === "doubleOffer") {
    if (entry.pendingPayout > 0) finalizeHandCredits(entry, state);
    else recordZeroHand(entry, state);
    return;
  }
  if (entry.phase === "doubleGamble") {
    saveState(state);
    pickDoubleCard(playerId, entry.doublePickedIndex ?? 0);
  }
}

function simulateBotCurrentHand(state, botPlayerId) {
  const reg = (state.registered || []).find((r) => r.playerId === botPlayerId);
  if (!reg?.isBot) return;
  const entry = getPlayerEntry(state, botPlayerId);
  entry.name = reg.name;
  entry.avatar = reg.avatar;
  if (entry.handsPlayed >= state.currentHand) return;

  const handDef = getSharedHandDef(state);
  const result = simulateBotHandFromShared(handDef, state.currentHand);
  entry.betLevel = result.betLevel;
  entry.cards = result.cards;
  entry.handResult = result.handResult;
  entry.handHistory.push({
    handNum: state.currentHand,
    cards: result.cards,
    handResult: result.handResult,
    score: result.score,
    betLevel: result.betLevel,
    doubled: result.doubled,
    gambleOutcome: result.gambleOutcome,
  });
  entry.totalScore += result.score;
  entry.handsPlayed = state.currentHand;
  if (!entry.bestHand || compareHands(result.handResult, entry.bestHand.handResult) > 0) {
    entry.bestHand = { cards: result.cards, handResult: result.handResult };
  }
  entry.phase = "complete";
  entry.pendingPayout = 0;
  refreshLiveLeaderboard(state);
}

function buildLiveLeaderboardRows(state) {
  const rows = [];
  for (const reg of state.registered || []) {
    const entry = state.players[reg.playerId];
    const handsPlayed = entry?.handsPlayed || 0;
    if (handsPlayed < 1) continue;
    const lastHand = entry?.handHistory?.length
      ? entry.handHistory[entry.handHistory.length - 1]
      : null;
    rows.push({
      playerId: reg.playerId,
      name: entry?.name || reg.name,
      avatar: entry?.avatar || reg.avatar || defaultAvatar(reg.name || reg.playerId),
      isBot: !!reg.isBot,
      totalScore: entry?.totalScore || 0,
      handsPlayed,
      lastHand,
    });
  }
  return rows.sort((a, b) => b.totalScore - a.totalScore || a.name.localeCompare(b.name));
}

function buildLiveTop10(state) {
  return buildLiveLeaderboardRows(state).slice(0, 10).map((h, i) => ({
    place: i + 1,
    ...h,
  }));
}

function getPlayerLiveRank(state, playerId) {
  const ranked = buildLiveLeaderboardRows(state);
  const idx = ranked.findIndex((r) => r.playerId === playerId);
  if (idx < 0) {
    return { place: null, totalScore: 0, inTop10: false, totalPlayers: ranked.length };
  }
  return {
    place: idx + 1,
    totalScore: ranked[idx].totalScore,
    inTop10: idx < 10,
    totalPlayers: ranked.length,
  };
}

function refreshLiveLeaderboard(state) {
  if (state.phase === "playing" || state.phase === "finished") {
    state.liveTop10 = buildLiveTop10(state);
  }
  return state;
}

function buildLiveTop3(state) {
  return buildLiveTop10(state).slice(0, 3);
}

function handMetaBadges(lastHand) {
  if (!lastHand) return [];
  const badges = [`Bet ×${lastHand.betLevel || 1}`];
  if (lastHand.gambleOutcome === "win") badges.push("×2 Won");
  else if (lastHand.gambleOutcome === "lose") badges.push("×2 Lost");
  else if (lastHand.gambleOutcome === "tie") badges.push("×2 Push");
  else if (lastHand.score > 0) badges.push("No ×2");
  return badges;
}

function isDemoTournament(state) {
  return !!(state?.demo || state?.demoPlayerTarget);
}

function afterHumanHandComplete(state, playerId) {
  if (!isDemoTournament(state) || state.phase !== "playing") return null;
  if (!isRegistered(state, playerId)) return null;
  const reg = (state.registered || []).find((r) => r.playerId === playerId);
  if (reg?.isBot) return null;
  const entry = getPlayerEntry(state, playerId);
  if (entry.phase !== "complete" || entry.handsPlayed !== state.currentHand) return null;
  return closeCurrentHand(state);
}

function closeCurrentHand(state) {
  if (state.phase !== "playing") return { closed: false };

  const handNum = state.currentHand;
  for (const reg of state.registered || []) {
    if (reg.isBot) simulateBotCurrentHand(state, reg.playerId);
    else forceCompletePlayerHand(state, reg.playerId);
  }

  saveState(state);
  state = loadState();
  refreshLiveLeaderboard(state);

  if (handNum >= state.totalHands) {
    computePool(state);
    const leaderboard = buildLeaderboard(state);
    state.leaderboard = leaderboard;
    state.roundResults = leaderboard;
    state.phase = "finished";
    state.prizeTable = buildPrizeTable(state);
    state.handEndsAt = null;
    saveState(state);
    return { closed: true, tournamentComplete: true, handNum };
  }

  startNextHand(state);
  saveState(state);
  return { closed: true, tournamentComplete: false, handNum };
}

function buildLeaderboard(state) {
  const rows = [];
  for (const reg of state.registered || []) {
    const entry = state.players[reg.playerId];
    if (entry?.handsPlayed > 0) {
      rows.push({
        playerId: reg.playerId,
        name: entry.name || reg.name,
        avatar: entry.avatar || reg.avatar,
        isBot: !!reg.isBot,
        handHistory: entry.handHistory || [],
        totalScore: entry.totalScore || 0,
        bestHand: entry.bestHand,
        handsPlayed: entry.handsPlayed || 0,
      });
      continue;
    }
    if (reg.isBot) {
      rows.push(simulateBotTournament(reg, state));
      continue;
    }
    if (!entry) continue;
    rows.push({
      playerId: reg.playerId,
      name: entry.name || reg.name,
      avatar: entry.avatar || reg.avatar,
      isBot: false,
      handHistory: entry.handHistory || [],
      totalScore: entry.totalScore || 0,
      bestHand: entry.bestHand,
      handsPlayed: entry.handsPlayed || 0,
    });
  }
  return rows.sort((a, b) => b.totalScore - a.totalScore);
}

function rankLeaderboard(leaderboard) {
  return [...leaderboard].sort((a, b) => b.totalScore - a.totalScore);
}

function registerPlayer(playerId, name, avatar) {
  const state = loadState();
  if (state.phase !== "registration") {
    return { ok: false, error: "Registration closed" };
  }
  if (isRegistered(state, playerId)) {
    return { ok: true, already: true, state };
  }

  state.registered.push({
    playerId,
    name,
    avatar,
    isBot: false,
    registeredAt: Date.now(),
    entryFee: ENTRY_FEE,
  });

  const entry = getPlayerEntry(state, playerId);
  entry.name = name;
  entry.avatar = avatar;
  computePool(state);
  saveState(state);
  return { ok: true, state };
}

function startTournament(state) {
  state.phase = "playing";
  state.currentHand = 1;
  state.handEndsAt = isDemoTournament(state) ? null : Date.now() + HAND_SECONDS * 1000;
  state.deck = shuffle(createDeck());
  const generated = generateTournamentHands(state.deck);
  state.tournamentHands = generated.hands;
  state.deck = generated.deck;
  computePool(state);

  for (const reg of state.registered) {
    if (reg.isBot) continue;
    const entry = getPlayerEntry(state, reg.playerId);
    Object.assign(entry, freshHandEntry(), { name: entry.name, avatar: entry.avatar });
  }
  refreshLiveLeaderboard(state);
}

function startNextHand(state) {
  if (state.currentHand >= state.totalHands) return false;
  state.currentHand += 1;
  state.handEndsAt = isDemoTournament(state) ? null : Date.now() + HAND_SECONDS * 1000;

  for (const reg of state.registered) {
    const entry = getPlayerEntry(state, reg.playerId);
    if (reg.isBot) {
      entry.name = entry.name || reg.name;
      entry.avatar = entry.avatar || reg.avatar;
    }
    resetHandState(entry);
  }
  saveState(state);
  return true;
}

function advanceToNextHand() {
  const state = loadState();
  return startNextHand(state);
}

function tickPhase() {
  const state = loadState();
  const now = Date.now();
  let changed = false;
  let handClosed = null;

  if (state.phase === "registration") {
    const grew = tickRegistrationGrowth(state);
    if (now >= state.registrationEndsAt) {
      if (state.demoPlayerTarget) ensureDemoPopulation(state);
      startTournament(state);
      saveState(state);
      changed = true;
    } else if (grew) {
      changed = true;
    }
  }

  if (state.phase === "playing" && state.handEndsAt && now >= state.handEndsAt) {
    handClosed = closeCurrentHand(state);
    changed = true;
  }

  if (changed && !handClosed) saveState(state);
  return { state: loadState(), changed, handClosed };
}

function setBetLevel(playerId, level) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  if (state.phase !== "playing" || entry.phase !== "idle") {
    return { ok: false, error: "Cannot change bet now" };
  }
  const lv = Math.max(1, Math.min(5, +level || 1));
  entry.betLevel = lv;
  saveState(state);
  return { ok: true, entry, state, betLevel: lv };
}

function dealHand(playerId) {
  const state = loadState();
  if (state.phase !== "playing") return { ok: false, error: "Tournament not started" };
  if (!isRegistered(state, playerId)) return { ok: false, error: "Not registered" };

  const entry = getPlayerEntry(state, playerId);
  if (entry.phase !== "idle") return { ok: false, error: "Already in progress" };
  if (entry.handsPlayed >= state.currentHand) return { ok: false, error: "Hand already completed" };

  const shared = getSharedHandDef(state);
  entry.cards = shared.deal.map(cloneCard);
  entry.held = [false, false, false, false, false];
  entry.phase = "dealt";
  entry.handResult = null;
  entry.pendingPayout = 0;

  saveState(state);
  return { ok: true, entry, state, betLevel: entry.betLevel, sharedHand: true };
}

function toggleHold(playerId, index) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  if (state.phase !== "playing" || entry.phase !== "dealt") {
    return { ok: false, error: "Cannot hold now" };
  }
  if (index < 0 || index > 4) return { ok: false, error: "Invalid card" };

  entry.held[index] = !entry.held[index];
  saveState(state);
  return { ok: true, entry, state };
}

function drawCards(playerId) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  if (state.phase !== "playing" || entry.phase !== "dealt") {
    return { ok: false, error: "Deal first" };
  }

  const shared = getSharedHandDef(state);
  for (let i = 0; i < 5; i++) {
    if (!entry.held[i]) entry.cards[i] = cloneCard(shared.slotDraws[i]);
  }

  entry.handResult = evaluateHand(entry.cards);
  const basePayout = getPayout(entry.handResult, entry.betLevel);

  if (basePayout > 0) {
    entry.pendingPayout = basePayout;
    entry.phase = "doubleOffer";
    saveState(state);
    return {
      ok: true,
      entry,
      state,
      score: 0,
      basePayout,
      canDouble: true,
      tournamentComplete: false,
      handNum: state.currentHand,
      needsDoubleChoice: true,
    };
  }

  finalizeHandCredits(entry, state);
  const completedHandNum = state.currentHand;
  const handClosed = afterHumanHandComplete(state, playerId);
  const tournamentComplete = handClosed
    ? handClosed.tournamentComplete
    : completedHandNum >= state.totalHands;
  saveState(state);
  return {
    ok: true,
    entry,
    state,
    score: 0,
    basePayout: 0,
    canDouble: false,
    tournamentComplete,
    handNum: handClosed ? handClosed.handNum : completedHandNum,
    needsDoubleChoice: false,
    handClosed,
  };
}

function collectWinnings(playerId) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  if (entry.phase !== "doubleOffer") return { ok: false, error: "Nothing to collect" };

  const credits = finalizeHandCredits(entry, state);
  const completedHandNum = state.currentHand;
  const handClosed = afterHumanHandComplete(state, playerId);
  const tournamentComplete = handClosed
    ? handClosed.tournamentComplete
    : completedHandNum >= state.totalHands;
  saveState(state);
  return {
    ok: true,
    entry,
    state,
    credits,
    tournamentComplete,
    handNum: handClosed ? handClosed.handNum : completedHandNum,
    handClosed,
  };
}

function startDoubleGamble(playerId) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  if (entry.phase !== "doubleOffer") return { ok: false, error: "No winnings to double" };

  entry.doubleDealerCard = drawFromDeck(state);
  entry.doubleChoiceCards = [];
  for (let i = 0; i < 4; i++) {
    entry.doubleChoiceCards.push(drawFromDeck(state));
  }
  entry.doublePickedIndex = null;
  entry.doublePlayerCard = null;
  entry.phase = "doubleGamble";
  saveState(state);
  return {
    ok: true,
    entry,
    state,
    dealerCard: entry.doubleDealerCard,
    choiceCards: [...entry.doubleChoiceCards],
  };
}

function pickDoubleCard(playerId, choiceIndex) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  if (entry.phase !== "doubleGamble") return { ok: false, error: "Not in double game" };
  if (choiceIndex < 0 || choiceIndex > 3) return { ok: false, error: "Invalid card" };
  if (!entry.doubleChoiceCards?.[choiceIndex]) return { ok: false, error: "No card" };
  if (entry.doublePickedIndex != null) return { ok: false, error: "Already picked" };

  const dealer = entry.doubleDealerCard;
  const playerCard = entry.doubleChoiceCards[choiceIndex];
  entry.doublePlayerCard = playerCard;
  entry.doublePickedIndex = choiceIndex;

  const playerRank = playerCard.rank;
  const dealerRank = dealer.rank;
  let outcome;

  if (playerRank > dealerRank) {
    outcome = "win";
    entry.doubledGamble = true;
    entry.pendingPayout *= 2;
  } else if (playerRank < dealerRank) {
    outcome = "lose";
    entry.doubledGamble = false;
    entry.pendingPayout = 0;
  } else {
    outcome = "tie";
    entry.doubledGamble = false;
  }
  entry.gambleOutcome = outcome;

  const credits = finalizeHandCredits(entry, state);
  const completedHandNum = state.currentHand;
  const handClosed = afterHumanHandComplete(state, playerId);
  const tournamentComplete = handClosed
    ? handClosed.tournamentComplete
    : completedHandNum >= state.totalHands;
  saveState(state);
  return {
    ok: true,
    entry,
    state,
    outcome,
    won: outcome === "win",
    tied: outcome === "tie",
    credits,
    dealerCard: dealer,
    playerCard,
    choiceIndex,
    choiceCards: [...entry.doubleChoiceCards],
    tournamentComplete,
    handNum: handClosed ? handClosed.handNum : completedHandNum,
    handClosed,
  };
}

function finishTournament() {
  const state = loadState();
  computePool(state);
  const leaderboard = buildLeaderboard(state);
  state.leaderboard = leaderboard;
  state.roundResults = leaderboard;
  state.phase = "finished";
  state.prizeTable = buildPrizeTable(state);

  const winner = leaderboard[0];
  if (winner?.bestHand) {
    state.drawHistory.unshift({
      roundId: state.tournamentId,
      handName: winner.bestHand.handResult.name,
      cards: winner.bestHand.cards,
      totalScore: winner.totalScore,
      winnerName: winner.name,
    });
    if (state.drawHistory.length > 20) state.drawHistory.length = 20;
  }

  saveState(state);
  return { state, leaderboard };
}

function prepareForDraw() {
  const state = loadState();
  const params = parseFlowParams();
  if (params.isDemo || params.preview === "draw") ensureDemoPopulation(state);
  if (state.phase !== "finished") finishTournament();
  const st = loadState();
  return { state: st, presentation: buildDrawPresentation(st) };
}

function rankOrdinal(n) {
  const last = n % 10;
  const last2 = n % 100;
  if (last2 >= 11 && last2 <= 13) return `${n}th`;
  if (last === 1) return `${n}st`;
  if (last === 2) return `${n}nd`;
  if (last === 3) return `${n}rd`;
  return `${n}th`;
}

function rankRangeLabel(start, end) {
  if (start === end) return rankOrdinal(start);
  return `${rankOrdinal(start)}-${rankOrdinal(end)}`;
}

function buildWinnerDisplayRows(rankedWinners, prizeTable, options = {}) {
  const { revealedPlaces, grouped = true, meId = "me" } = options;
  const rankClasses = ["r1", "r2", "r3"];
  const medals = ["🥇", "🥈", "🥉"];
  const n = rankedWinners.length;
  const rows = [];

  const isShown = (place) => !revealedPlaces || revealedPlaces.has(place);

  const mkEntry = (idx) => {
    const h = rankedWinners[idx];
    const place = idx + 1;
    const prize = prizeTable[idx] || {};
    return {
      place,
      name: h.name,
      avatar: h.avatar || defaultAvatar(h.name || h.playerId),
      playerId: h.playerId,
      totalScore: h.totalScore,
      scoreLabel: formatScore(h.totalScore),
      isMe: h.playerId === meId,
      medal: prize.medal || (place <= 3 ? medals[place - 1] : ""),
      rank: prize.rank || rankOrdinal(place),
      bonus: prize.bonus || "—",
      pct: prize.pct || "—",
      rankClass: rankClasses[place - 1] || "",
    };
  };

  const groupEndFor = (start) => {
    if (start <= 3) return start;
    if (start >= 4 && start <= 6) return Math.min(6, n);
    if (start >= 7 && start <= 10) return Math.min(10, n);
    const base = prizeTable[start - 1];
    let end = start;
    while (end < n && prizeTable[end]?.bonus === base?.bonus && prizeTable[end]?.pct === base?.pct) {
      end++;
    }
    return end;
  };

  const rangeFullyShown = (start, end) => {
    for (let p = start; p <= end; p++) {
      if (p > n) break;
      if (!isShown(p)) return false;
    }
    return true;
  };

  let place = 1;
  while (place <= n) {
    if (!isShown(place)) {
      place++;
      continue;
    }

    const rangeEnd = groupEndFor(place);
    const useGroup = grouped && place > 3 && rangeFullyShown(place, rangeEnd) && rangeEnd > place;

    if (!useGroup) {
      rows.push({ type: "single", ...mkEntry(place - 1) });
      place++;
      continue;
    }

    const players = [];
    for (let p = place; p <= rangeEnd; p++) players.push(mkEntry(p - 1));

    rows.push({
      type: "group",
      rankLabel: rankRangeLabel(place, rangeEnd),
      places: players.map((p) => p.place),
      players,
      scoresLabel: players.map((p) => p.scoreLabel).join("/"),
      bonus: players[0].bonus,
      pct: players[0].pct,
      hasMe: players.some((p) => p.isMe),
    });
    place = rangeEnd + 1;
  }

  return rows;
}

function buildDrawPresentation(state) {
  const prizeTable = state.prizeTable || buildPrizeTable(state);
  const winnerCount = state.winnerCount || prizeTable.length;
  const ranked = rankLeaderboard(state.leaderboard || buildLeaderboard(state)).slice(0, winnerCount);
  const revealOrder = [...ranked].sort((a, b) => a.totalScore - b.totalScore);
  const rankClasses = ["r1", "r2", "r3"];

  const top3 = ranked.slice(0, 3).map((h, i) => ({
    type: "single",
    rankClass: rankClasses[i] || "",
    medal: prizeTable[i]?.medal || "",
    rank: prizeTable[i]?.rank || `${i + 1}th`,
    place: i + 1,
    name: h.name,
    avatar: h.avatar || defaultAvatar(h.name || h.playerId),
    handName: `${formatScore(h.totalScore)} pts · Best: ${h.bestHand?.handResult?.name || "—"}`,
    cards: h.bestHand?.cards || [],
    bonus: prizeTable[i]?.bonus || "—",
    pct: prizeTable[i]?.pct || "—",
    playerId: h.playerId,
    totalScore: h.totalScore,
  }));

  return {
    top3,
    groups: [],
    ranked,
    revealOrder,
    prizePool: state.prizePool,
    grossPool: state.grossPool,
    platformFee: state.platformFee,
    winnerCount,
    roundId: state.tournamentId,
    prizeTable,
  };
}

function finalizeRound(rankedHands) {
  const state = loadState();
  state.roundResults = rankedHands;
  state.leaderboard = rankedHands;
  saveState(state);
  return state;
}

function getTournamentStatus(playerId) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  const registered = isRegistered(state, playerId);
  const now = Date.now();
  computePool(state);

  return {
    state,
    entry,
    registered,
    registeredCount: (state.registered || []).length,
    phase: state.phase,
    currentHand: state.currentHand,
    totalHands: state.totalHands,
    registrationSecondsLeft: Math.max(0, Math.ceil((state.registrationEndsAt - now) / 1000)),
    handSecondsLeft: state.handEndsAt ? Math.max(0, Math.ceil((state.handEndsAt - now) / 1000)) : 0,
    handSecondsTotal: state.handEndsAt ? HAND_SECONDS : 0,
    demoMode: isDemoTournament(state),
    liveTop10: (state.phase === "playing" || state.phase === "finished")
      ? (state.liveTop10 || buildLiveTop10(state))
      : null,
    playerRank: getPlayerLiveRank(state, playerId),
    prizePool: state.prizePool,
    grossPool: state.grossPool,
    platformFee: state.platformFee,
    winnerCount: state.winnerCount,
    entryFee: ENTRY_FEE,
    prizeTable: state.prizeTable || buildPrizeTable(state),
  };
}

function getPlayerStatus(playerId) {
  return getTournamentStatus(playerId);
}

function getPlayerOutcome(playerId) {
  const state = loadState();
  const entry = getPlayerEntry(state, playerId);
  const leaderboard = state.leaderboard || buildLeaderboard(state);
  const ranked = rankLeaderboard(leaderboard);
  const place = ranked.findIndex((h) => h.playerId === playerId);
  const winnerCount = state.winnerCount || computeWinnerCount((state.registered || []).length);
  const prizeTable = state.prizeTable || buildPrizeTable(state);
  const participated = isRegistered(state, playerId) && entry.handsPlayed > 0;
  const wins = [];

  if (participated && place >= 0 && place < winnerCount) {
    const prize = prizeTable[place];
    if (prize) {
      wins.push({
        ...prize,
        handName: entry.bestHand?.handResult?.name || "—",
        place: place + 1,
        totalScore: entry.totalScore,
      });
    }
  }

  return {
    won: wins.length > 0,
    cards: entry.bestHand?.cards || entry.cards || [],
    handResult: entry.bestHand?.handResult || entry.handResult,
    handName: entry.bestHand?.handResult?.name || entry.handResult?.name,
    totalScore: entry.totalScore,
    handsPlayed: entry.handsPlayed,
    handHistory: entry.handHistory,
    wins,
    participated,
    place: place >= 0 ? place + 1 : null,
    winnerCount,
  };
}

function restartTournament(playerId, opts = {}) {
  const prev = loadState();
  const state = createDefaultState({ demo: opts.demo });
  state.tournamentId = (prev.tournamentId || 2847) + 1;
  if (opts.demo) state.registrationEndsAt = Date.now() + 12000;
  saveState(state);
  return state;
}

function startNewTournament(playerId, opts = {}) {
  return restartTournament(playerId, opts);
}

function parseFlowParams(search) {
  const p = new URLSearchParams(search ?? (typeof location !== "undefined" ? location.search : ""));
  return {
    isNew: p.get("new") === "1" || p.get("restart") === "1",
    isDemo: p.get("demo") === "1",
    replayDraw: p.get("replay") === "1",
    preview: p.get("preview"),
  };
}

function buildRestartUrl(demo = false) {
  return demo ? "index.html?new=1&demo=1" : "index.html?new=1";
}

function markDrawCeremonyDone() {
  const state = loadState();
  state.drawCeremonyDone = true;
  saveState(state);
  return state;
}

function shouldRedirectToDraw(state) {
  const st = state || loadState();
  return st.phase === "finished" && !st.drawCeremonyDone;
}

function handleFlowBootstrap(playerId) {
  const params = parseFlowParams();
  if (params.isNew) {
    restartTournament(playerId, { demo: params.isDemo });
    if (typeof history !== "undefined") {
      const clean = params.isDemo ? "?demo=1" : "";
      history.replaceState(null, "", location.pathname + clean);
    }
    return { restarted: true, params };
  }
  return { restarted: false, params };
}

if (typeof window !== "undefined") {
  window.LuckyDraw = {
    STORAGE_KEY,
    TOURNAMENT_HANDS,
    REG_SECONDS,
    HAND_SECONDS,
    ENTRY_FEE,
    POOL_RATE,
    PLATFORM_RATE,
    WIN_RATE,
    MAX_WINNERS,
    computeWinnerCount,
    PAYTABLE,
    PRIZE_TIERS,
    ensureTournamentHands,
    getSharedHandDef,
    PRIZE_SHARES,
    cardLabel,
    formatCard,
    formatCoins,
    formatScore,
    defaultAvatar,
    handScore,
    getPayout,
    isRedSuit,
    createDeck,
    shuffle,
    evaluateHand,
    compareHands,
    loadState,
    saveState,
    registerPlayer,
    setBetLevel,
    dealHand,
    toggleHold,
    drawCards,
    collectWinnings,
    startDoubleGamble,
    pickDoubleCard,
    tickPhase,
    finishTournament,
    getPlayerOutcome,
    finalizeRound,
    rankLeaderboard,
    buildDrawPresentation,
    prepareForDraw,
    ensureDemoPopulation,
    randomDemoPlayerCount,
    buildLiveTop10,
    buildLiveTop3,
    getPlayerLiveRank,
    refreshLiveLeaderboard,
    tickRegistrationGrowth,
    handMetaBadges,
    closeCurrentHand,
    buildLeaderboard,
    buildPrizeTable,
    buildWinnerDisplayRows,
    rankRangeLabel,
    computePool,
    getTournamentStatus,
    getPlayerStatus,
    restartTournament,
    startNewTournament,
    parseFlowParams,
    buildRestartUrl,
    markDrawCeremonyDone,
    shouldRedirectToDraw,
    handleFlowBootstrap,
    advanceToNextHand,
    isRegistered: (state, id) => isRegistered(state, id),
  };
}
