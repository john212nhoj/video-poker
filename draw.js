(function () {
  "use strict";

  const ME_ID = "me";

  const statusText = document.getElementById("statusText");
  const phaseLabel = document.getElementById("phaseLabel");
  const progressFill = document.getElementById("progressFill");
  const bottomNote = document.getElementById("bottomNote");
  const revealLabel = document.getElementById("revealLabel");
  const winnersList = document.getElementById("winnersList");
  const standingsPanel = document.getElementById("standingsPanel");
  const standingsList = document.getElementById("standingsList");
  const confettiEl = document.getElementById("confetti");
  const roundInfo = document.getElementById("roundInfo");
  const prizeVal = document.getElementById("prizeVal");
  const skipBtn = document.getElementById("skipBtn");
  const countdownOverlay = document.getElementById("countdownOverlay");
  const countdownNum = document.getElementById("countdownNum");
  const gotoOutcomeBar = document.getElementById("gotoOutcomeBar");
  const gotoOutcomeBtn = document.getElementById("gotoOutcomeBtn");
  const flowActions = document.getElementById("flowActions");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const viewResultsBtn = document.getElementById("viewResultsBtn");

  const flowParams = LuckyDraw.parseFlowParams();
  const isDemo = flowParams.isDemo;
  const isPreviewDraw = flowParams.preview === "draw";

  let skipped = false;
  let ceremonyDone = false;
  let playerOutcome = null;
  let ceremonyRanked = [];
  let ceremonyPrizeTable = [];
  const headRow = winnersList?.querySelector(".wc-head-row");

  function sleep(ms) {
    if (skipped) return Promise.resolve();
    return UI.sleep(ms);
  }

  function setProgress(pct, label) {
    if (progressFill) progressFill.style.width = pct + "%";
    if (label && phaseLabel) phaseLabel.textContent = label;
  }

  function revealDelay(w, total) {
    if (w.place === 1) return 2800;
    if (w.place === 2) return 2200;
    if (w.place === 3) return 1800;
    if (w.isMe) return 700;
    return Math.max(200, Math.min(340, Math.floor(5500 / total)));
  }

  async function topThreePrelude(w) {
    if (w.place > 3 || skipped) return;

    const cfg = {
      3: {
        status: "🥉 And now… third place",
        phase: "Bronze medal · 3rd place",
        reveal: "Who earns the bronze?",
        pause: 1400,
      },
      2: {
        status: "🥈 Next… second place",
        phase: "Silver medal · 2nd place",
        reveal: "The runner-up is…",
        pause: 1700,
      },
      1: {
        status: "🏆 Grand finale… first place",
        phase: "Champion · Grand prize",
        reveal: "The tournament champion is…",
        pause: 1700,
      },
    }[w.place];

    if (statusText) {
      statusText.classList.remove("done");
      statusText.classList.add("podium-pulse");
      statusText.textContent = cfg.status;
    }
    setProgress(w.place === 1 ? 90 : w.place === 2 ? 84 : 78, cfg.phase);
    if (revealLabel) revealLabel.textContent = cfg.reveal;
    if (bottomNote) bottomNote.textContent = "…";

    await sleep(cfg.pause);

    if (statusText) statusText.classList.remove("podium-pulse");
  }

  function highlightRevealedCard(w) {
    if (!winnersList || w.place > 3) return;
    const card = winnersList.lastElementChild;
    if (!card || card === headRow) return;
    card.classList.add("ceremony-reveal");
    if (w.place === 1) card.classList.add("champion-flash");
  }

  function buildRevealList(ranked, prizeTable) {
    return ranked.map((h, i) => ({
      place: i + 1,
      rank: prizeTable[i]?.rank || LuckyDraw.rankOrdinal(i + 1),
      medal: prizeTable[i]?.medal || "",
      name: h.name,
      playerId: h.playerId,
      avatar: h.avatar || LuckyDraw.defaultAvatar(h.name || h.playerId),
      totalScore: h.totalScore || 0,
      scoreLabel: `${LuckyDraw.formatScore(h.totalScore)}`,
      bonus: prizeTable[i]?.bonus || "—",
      pct: prizeTable[i]?.pct || prizeTable[i]?.pctLabel || "—",
      isMe: h.playerId === ME_ID,
    }));
  }

  function bonusShort(bonus) {
    return (bonus || "—").replace(" Coins", "").replace(/,/g, "");
  }

  function renderSingleRow(row) {
    const youTag = row.isMe ? `<span class="you-badge">YOU</span>` : "";
    const medalPrefix = row.medal ? `${row.medal} ` : "";
    return `
      <div class="winner-card ${row.rankClass}${row.isMe ? " is-me" : ""}">
        <div class="wc-top">
          <div class="wc-player">
            <img src="${row.avatar}" alt="" />
            <div class="info">
              <div class="name">${row.name}${youTag}</div>
              <div class="rank">${medalPrefix}${row.rank}</div>
            </div>
          </div>
          <div class="wc-num">${row.scoreLabel}</div>
          <div class="wc-bonus">${bonusShort(row.bonus)}</div>
          <div class="wc-pct">${row.pct}</div>
        </div>
      </div>`;
  }

  function renderGroupRow(row) {
    return `
      <div class="winner-card wc-group${row.hasMe ? " is-me" : ""}">
        <div class="wc-top">
          <div class="wc-player">
            <div class="avatars" style="display:flex">${row.players.map((p) => `<img src="${p.avatar}" alt="" style="width:16px;height:16px;border-radius:50%;margin-left:-4px;border:1px solid var(--bg-card);object-fit:cover" />`).join("")}</div>
            <div class="info"><div class="rank">${row.rankLabel}</div></div>
          </div>
          <div class="wc-num">${row.scoresLabel}</div>
          <div class="wc-bonus">${bonusShort(row.bonus)}</div>
          <div class="wc-pct">${row.pct}</div>
        </div>
      </div>`;
  }

  function renderWinnerBoard(ranked, prizeTable, revealedPlaces, grouped) {
    if (!winnersList || !headRow) return;
    const rows = LuckyDraw.buildWinnerDisplayRows(ranked, prizeTable, {
      revealedPlaces,
      grouped,
      meId: ME_ID,
    });

    winnersList.innerHTML = "";
    winnersList.appendChild(headRow);

    rows.forEach((row) => {
      const wrap = document.createElement("div");
      wrap.innerHTML = row.type === "group" ? renderGroupRow(row) : renderSingleRow(row);
      const card = wrap.firstElementChild;
      if (card) winnersList.appendChild(card);
    });

    const last = winnersList.lastElementChild;
    if (last && last !== headRow) {
      const scroll = document.getElementById("drawScroll");
      if (scroll) scroll.scrollTop = scroll.scrollHeight;
      else last.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function renderFullStandings(state, allRanked, prizeTable) {
    if (!standingsList || !standingsPanel) return;
    const winnerCount = state.winnerCount || prizeTable.length;
    standingsList.innerHTML = allRanked.map((h, i) => {
      const isWinner = i < winnerCount;
      const prize = isWinner ? prizeTable[i] : null;
      return `
        <div class="stand-row${h.playerId === ME_ID ? " is-me" : ""}${isWinner ? " is-winner" : ""}">
          <span class="place">#${i + 1}</span>
          <span class="name">${h.name}${h.playerId === ME_ID ? " (You)" : ""}</span>
          <span class="score">${LuckyDraw.formatScore(h.totalScore)}</span>
          <span class="prize">${isWinner ? `${prize?.pct || ""} · ${prize?.bonus || ""}` : "—"}</span>
        </div>`;
    }).join("");
    standingsPanel.classList.add("show");
  }

  async function introCountdown() {
    if (!countdownOverlay) return;
    countdownOverlay.classList.remove("hidden");
    for (const n of [3, 2, 1]) {
      if (skipped) break;
      countdownNum.textContent = n;
      countdownNum.style.animation = "none";
      void countdownNum.offsetWidth;
      countdownNum.style.animation = "";
      await sleep(800);
    }
    if (!skipped) {
      countdownNum.textContent = "GO!";
      await sleep(500);
    }
    countdownOverlay.classList.add("hidden");
  }

  async function revealPlace(w, idx, total, revealedPlaces) {
    if (w.place <= 3) await topThreePrelude(w);

    const pct = Math.round(((idx + 1) / total) * 75);
    const isGrandPrize = w.place === 1;
    const isPodium = w.place <= 3;
    setProgress(
      pct,
      isGrandPrize ? "🏆 Champion crowned" : isPodium ? `${w.rank} revealed` : `Revealing ${w.rank} (${idx + 1}/${total})`,
    );
    if (statusText) {
      statusText.classList.remove("podium-pulse");
      statusText.textContent = isGrandPrize
        ? `🏆 CHAMPION — ${w.name}`
        : isPodium
          ? `${w.medal || ""} ${w.rank} — ${w.name}`.trim()
          : `Announcing ${w.rank} · ${w.scoreLabel} pts`;
    }
    if (revealLabel) {
      revealLabel.textContent = isGrandPrize
        ? `🎉 ${w.name} wins ${w.bonus}!`
        : `${w.name} · ${w.scoreLabel} pts total (10 hands)`;
    }
    if (bottomNote) {
      bottomNote.textContent = w.isMe
        ? "⭐ That's you!"
        : `Prize ${w.bonus} · Pool share ${w.pct}`;
    }

    revealedPlaces.add(w.place);
    renderWinnerBoard(ceremonyRanked, ceremonyPrizeTable, revealedPlaces, false);
    highlightRevealedCard(w);

    if (w.place === 1) UI.burstConfetti(confettiEl, 65);
    else if (w.place === 2) UI.burstConfetti(confettiEl, 40);
    else if (w.place === 3) UI.burstConfetti(confettiEl, 28);
    else if (w.isMe) UI.burstConfetti(confettiEl, 22);

    await sleep(revealDelay(w, total));
  }

  function showGotoOutcome() {
    if (gotoOutcomeBar) gotoOutcomeBar.classList.add("show");
    if (flowActions) flowActions.classList.remove("hidden");
    if (skipBtn) skipBtn.style.display = "none";
    if (!ceremonyDone) {
      ceremonyDone = true;
      LuckyDraw.markDrawCeremonyDone();
    }
  }

  function goOutcome() {
    UI.navigate(isDemo ? "outcome.html?demo=1" : "outcome.html");
  }

  function showDrawCompleteState() {
    skipped = true;
    const { state } = LuckyDraw.prepareForDraw();
    const allRanked = LuckyDraw.rankLeaderboard(LuckyDraw.buildLeaderboard(state));
    const ranked = allRanked.slice(0, state.winnerCount || 10);
    const prizeTable = state.prizeTable || LuckyDraw.buildPrizeTable(state);
    playerOutcome = LuckyDraw.getPlayerOutcome(ME_ID);

    roundInfo.textContent = `Tournament #${state.tournamentId}`;
    prizeVal.textContent = `${LuckyDraw.formatCoins(state.prizePool)} Coins`;
    statusText.textContent = "Draw complete";
    statusText.classList.add("done");
    setProgress(100, "Final standings locked");
    revealLabel.textContent = "🏆 Final winner list";

    renderWinnerBoard(ranked, prizeTable, null, false);
    renderFullStandings(state, allRanked, prizeTable);
    showGotoOutcome();
    bottomNote.textContent = playerOutcome?.won
      ? "You won! Tap below for your personal result"
      : "Tap below to see if you won";
  }

  async function finishCeremony(state, allRanked, prizeTable) {
    renderWinnerBoard(ceremonyRanked, ceremonyPrizeTable, null, false);
    statusText.textContent = "Draw complete!";
    statusText.classList.add("done");
    setProgress(95, "Full 10-hand standings published");
    revealLabel.textContent = "📊 All-player cumulative scores";
    renderFullStandings(state, allRanked, prizeTable);
    bottomNote.textContent = "Winners announced · Next: your personal result";
    UI.burstConfetti(confettiEl, 40);
    await sleep(800);
    showGotoOutcome();
  }

  async function runDraw() {
    const { state, presentation } = LuckyDraw.prepareForDraw();
    const allRanked = LuckyDraw.rankLeaderboard(LuckyDraw.buildLeaderboard(state));
    const ranked = presentation.ranked?.length
      ? presentation.ranked
      : allRanked.slice(0, state.winnerCount || 10);
    LuckyDraw.finalizeRound(allRanked);
    playerOutcome = LuckyDraw.getPlayerOutcome(ME_ID);

    ceremonyRanked = ranked;
    const prizeTable = presentation.prizeTable || LuckyDraw.buildPrizeTable(state);
    ceremonyPrizeTable = prizeTable;

    const totalPlayers = (state.registered || []).length;
    roundInfo.textContent = `Tournament #${state.tournamentId}`;
    prizeVal.textContent = `${LuckyDraw.formatCoins(state.prizePool)} Coins`;

    if (winnersList && headRow) {
      winnersList.innerHTML = "";
      winnersList.appendChild(headRow);
    }

    statusText.textContent = "Live draw starting…";
    bottomNote.textContent = `Top ${Math.min(state.winnerCount, 10)} winners · Prize tiers below`;
    setProgress(5, "Preparing draw");
    await sleep(300);

    if (!skipped) await introCountdown();

    const revealList = buildRevealList(ranked, prizeTable)
      .sort((a, b) => a.totalScore - b.totalScore);
    const revealedPlaces = new Set();

    if (!revealList.length) {
      statusText.textContent = "No winner data";
      bottomNote.textContent = "Complete all 10 hands first";
      showGotoOutcome();
      return;
    }

    statusText.textContent = "Reverse reveal · lowest winner first";
    setProgress(10, `${revealList[0].rank} → … → 1st place`);

    for (let i = 0; i < revealList.length; i++) {
      if (skipped) break;
      await revealPlace(revealList[i], i, revealList.length, revealedPlaces);
    }

    if (skipped) {
      showDrawCompleteState();
      return;
    }

    await finishCeremony(state, allRanked, prizeTable);
  }

  if (gotoOutcomeBtn) {
    gotoOutcomeBtn.addEventListener("click", goOutcome);
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      skipped = true;
      showDrawCompleteState();
    });
  }

  if (playAgainBtn) {
    playAgainBtn.addEventListener("click", () => {
      LuckyDraw.restartTournament(ME_ID, { demo: isDemo });
      UI.navigate(LuckyDraw.buildRestartUrl(isDemo));
    });
  }

  if (viewResultsBtn) {
    viewResultsBtn.addEventListener("click", () => {
      UI.navigate("results.html");
    });
  }

  function bootDraw() {
    if (!window.LuckyDraw) {
      if (statusText) statusText.textContent = "Load failed — please refresh";
      return;
    }

    const boot = LuckyDraw.handleFlowBootstrap(ME_ID);
    if (boot.restarted) {
      UI.navigate(LuckyDraw.buildRestartUrl(boot.params.isDemo));
      return;
    }

    if (isPreviewDraw) {
      LuckyDraw.prepareForDraw();
    }

    const state = LuckyDraw.loadState();
    if (state.drawCeremonyDone && !boot.params.replayDraw && !isPreviewDraw) {
      showDrawCompleteState();
      return;
    }

    if (isPreviewDraw && state.drawCeremonyDone) {
      state.drawCeremonyDone = false;
      LuckyDraw.saveState(state);
    }

    runDraw().catch((err) => {
      console.error("runDraw", err);
      if (statusText) statusText.textContent = "Draw error — please refresh";
      showDrawCompleteState();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootDraw);
  } else {
    bootDraw();
  }
})();
