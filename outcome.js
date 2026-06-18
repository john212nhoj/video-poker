(function () {
  "use strict";

  const ME_ID = "me";
  const SUIT_SYM = { s: "♠", h: "♥", d: "♦", c: "♣" };
  const app = document.getElementById("app");
  const winScreen = document.getElementById("winScreen");
  const loseScreen = document.getElementById("loseScreen");
  const confettiEl = document.getElementById("confetti");
  const primaryBtn = document.getElementById("primaryBtn");
  const secondaryBtn = document.getElementById("secondaryBtn");
  const roundTag = document.getElementById("roundTag");
  const suspenseScreen = document.getElementById("suspenseScreen");
  const suspenseTitle = document.getElementById("suspenseTitle");
  const suspenseSub = document.getElementById("suspenseSub");
  const rankReveal = document.getElementById("rankReveal");
  const claimToast = document.getElementById("claimToast");

  let claimed = false;

  function renderSummary(outcome, containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div><strong style="color:var(--gold)">${LuckyDraw.formatScore(outcome.totalScore || 0)} pts</strong> · 10-hand total</div>
      <div>${outcome.handsPlayed || 0} / ${LuckyDraw.TOURNAMENT_HANDS} hands played</div>
      ${outcome.place ? `<div>Final rank: <strong>#${outcome.place}</strong></div>` : ""}`;
  }

  function burstConfetti() {
    confettiEl.classList.remove("hidden");
    UI.burstConfetti(confettiEl, 60);
  }

  function renderCards(container, cards, highlight) {
    if (!cards?.length) {
      container.innerHTML = `<span style="color:var(--text-muted);font-size:0.8rem">No hand played</span>`;
      return;
    }
    container.innerHTML = cards.map((c, i) => {
      const red = c.suit === "h" || c.suit === "d";
      return `<div class="poker-chip stagger${red ? " red" : ""}${highlight ? " hit" : ""}" style="animation-delay:${i * 0.07}s"><span>${LuckyDraw.cardLabel(c.rank)}</span><span>${SUIT_SYM[c.suit]}</span></div>`;
    }).join("");
  }

  function renderWinList(outcome) {
    const el = document.getElementById("winList");
    el.innerHTML = outcome.wins.map((w) => `
      <div class="win-row">
        <span class="medal">${w.medal || "🎖️"}</span>
        <div class="detail">
          <div class="rank">${w.rank} · ${LuckyDraw.formatScore(outcome.totalScore)} pts (10 hands)</div>
          <div class="prize">${w.bonus}</div>
          <div class="meta">Pool share ${w.pct}</div>
        </div>
      </div>`).join("");
  }

  function showWin(outcome) {
    app.classList.add("win-bg");
    winScreen.classList.remove("hidden");
    winScreen.classList.add("enter");
    primaryBtn.classList.add("win");
    primaryBtn.textContent = "Claim Prize · View Leaderboard";

    renderWinList(outcome);
    renderSummary(outcome, "winSummary");
    document.getElementById("winHandName").textContent = outcome.handName || "—";
    renderCards(document.getElementById("winCards"), outcome.cards, true);

    const w = outcome.wins[0];
    if (w) {
      document.getElementById("winSubtitle").textContent =
        `${LuckyDraw.formatScore(outcome.totalScore)} pts over 10 hands · Rank ${w.rank} · Won ${w.bonus}`;
    }
    burstConfetti();
  }

  function showLose(outcome) {
    app.classList.add("lose-bg");
    loseScreen.classList.remove("hidden");
    loseScreen.classList.add("enter");
    primaryBtn.textContent = "View Full Leaderboard";

    renderSummary(outcome, "loseSummary");
    document.getElementById("loseHandName").textContent = outcome.handName || "—";
    renderCards(document.getElementById("loseCards"), outcome.cards, false);

    const loseSub = document.getElementById("loseSubtitle");
    if (!outcome.participated) {
      loseSub.textContent = "You didn't play this tournament. Register for the next one!";
    } else {
      loseSub.textContent = `${LuckyDraw.formatScore(outcome.totalScore)} pts over 10 hands · Rank #${outcome.place || "—"} — outside the top ${outcome.winnerCount || "—"} (20%).`;
      if (outcome.place && outcome.winnerCount && outcome.place > outcome.winnerCount) {
        const gapEl = document.createElement("div");
        gapEl.className = "gap-note";
        gapEl.textContent = `Top ${outcome.winnerCount} players (20%) share the pool: 1st 40% · 2nd 20% · 3rd 10% · 4–6th 5% each · 7–10th 2.5% each. You finished #${outcome.place}.`;
        loseSub.after(gapEl);
      }
    }
  }

  async function suspenseReveal(outcome) {
    const steps = [
      { title: "Tallying your 10-hand score…", sub: "Comparing against all players", ms: 1200 },
      { title: "Matching prize tier…", sub: "1st 40% · 2nd 20% · 3rd 10% · 4–6th 5% each · 7–10th 2.5% each", ms: 1100 },
      { title: "Building your result…", sub: "Almost there", ms: 800 },
    ];

    for (const step of steps) {
      suspenseTitle.textContent = step.title;
      suspenseSub.textContent = step.sub;
      await UI.sleep(step.ms);
    }

    if (outcome.participated && outcome.place) {
      rankReveal.textContent = `#${outcome.place}`;
      rankReveal.classList.remove("hidden");
      suspenseTitle.textContent = outcome.won ? "🎉 You won!" : "Result confirmed";
      suspenseSub.textContent = outcome.won
        ? `${outcome.wins[0]?.rank} · Pool share ${outcome.wins[0]?.pct || outcome.wins[0]?.pctLabel || ""}`
        : `${LuckyDraw.formatScore(outcome.totalScore)} pts · Rank #${outcome.place}`;
      await UI.sleep(1400);
    }

    suspenseScreen.classList.add("hidden");
    if (outcome.won) showWin(outcome);
    else showLose(outcome);
  }

  function showClaimToast() {
    claimToast.classList.add("show");
    setTimeout(() => claimToast.classList.remove("show"), 2500);
  }

  async function init() {
    if (!window.LuckyDraw || !window.UI) return;

    const boot = LuckyDraw.handleFlowBootstrap(ME_ID);
    if (boot.restarted) {
      UI.navigate(LuckyDraw.buildRestartUrl(boot.params.isDemo));
      return;
    }

    const state = LuckyDraw.loadState();
    roundTag.textContent = `Tournament #${state.tournamentId} · Your Result`;
    secondaryBtn.href = LuckyDraw.buildRestartUrl(boot.params.isDemo);

    const preview = boot.params.preview;
    let outcome = LuckyDraw.getPlayerOutcome(ME_ID);

    if (preview === "win") {
      outcome = {
        won: true, participated: true, handName: "Full House",
        cards: [{ rank: 10, suit: "c" }, { rank: 10, suit: "h" }, { rank: 10, suit: "d" }, { rank: 4, suit: "s" }, { rank: 4, suit: "c" }],
        wins: [{ rank: "4th", medal: "", bonus: "2,500 Coins", pct: "5%", handName: "Full House" }],
        totalScore: 18500, handsPlayed: 10, place: 4,
      };
    } else if (preview === "lose") {
      outcome = {
        won: false, participated: true, handName: "High Card",
        cards: [{ rank: 2, suit: "s" }, { rank: 5, suit: "h" }, { rank: 8, suit: "d" }, { rank: 11, suit: "c" }, { rank: 3, suit: "s" }],
        wins: [], totalScore: 4200, handsPlayed: 10, place: 55, winnerCount: 15,
      };
    }

    if (state.drawCeremonyDone && !preview) {
      suspenseScreen.classList.add("hidden");
      if (outcome.won) showWin(outcome);
      else showLose(outcome);
      return;
    }

    if (!state.drawCeremonyDone && !preview) {
      UI.navigate(boot.params.isDemo ? "draw.html?demo=1" : "draw.html");
      return;
    }

    await suspenseReveal(outcome);
  }

  if (primaryBtn) {
    primaryBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (primaryBtn.classList.contains("win") && !claimed) {
        claimed = true;
        primaryBtn.textContent = "✓ Claimed · View Leaderboard";
        showClaimToast();
        setTimeout(() => UI.navigate("results.html"), 1200);
        return;
      }
      UI.navigate("results.html");
    });
  }

  if (secondaryBtn) {
    secondaryBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const demo = LuckyDraw.parseFlowParams().isDemo;
      LuckyDraw.restartTournament(ME_ID, { demo });
      UI.navigate(LuckyDraw.buildRestartUrl(demo));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
