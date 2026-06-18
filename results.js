(function () {
  "use strict";

  const ME_ID = "me";
  const winnersMini = document.getElementById("winnersMini");
  const hostStatus = document.getElementById("hostStatus");
  const poolVal = document.getElementById("poolVal");
  const prizePoolVal = document.getElementById("prizePoolVal");
  const startGameSub = document.getElementById("startGameSub");
  const startGameBtn = document.getElementById("startGameBtn");

  const flowParams = LuckyDraw.parseFlowParams();
  const isDemo = flowParams.isDemo;
  if (startGameBtn) startGameBtn.href = LuckyDraw.buildRestartUrl(isDemo);

  const boot = LuckyDraw.handleFlowBootstrap(ME_ID);
  if (boot.restarted) {
    UI.navigate(LuckyDraw.buildRestartUrl(boot.params.isDemo));
  }

  function bonusShort(bonus) {
    return (bonus || "—").replace(" Coins", "").replace(/,/g, "");
  }

  function renderWinners(state) {
    if (!winnersMini) return;
    const prizeTable = state.prizeTable || LuckyDraw.buildPrizeTable(state);
    const winnerCount = state.winnerCount || prizeTable.length;
    const ranked = (state.roundResults || LuckyDraw.buildLeaderboard(state)).slice(0, winnerCount);
    const head = winnersMini.querySelector(".w-head");
    winnersMini.innerHTML = "";
    if (head) winnersMini.appendChild(head);

    const displayRows = LuckyDraw.buildWinnerDisplayRows(ranked, prizeTable, {
      grouped: true,
      meId: ME_ID,
    });

    displayRows.forEach((row) => {
      if (row.type === "single") {
        const el = document.createElement("div");
        el.className = `w-row ${row.rankClass}${row.isMe ? " is-me" : ""}`;
        const medalPrefix = row.medal ? `${row.medal} ` : "";
        el.innerHTML = `
          <div class="w-player">
            <img src="${row.avatar}" alt="" />
            <div class="info"><div class="name">${row.name}${row.isMe ? " (You)" : ""}</div><div class="rk">${medalPrefix}${row.rank}</div></div>
          </div>
          <div class="w-num">${row.scoreLabel}</div>
          <div class="w-bonus">${bonusShort(row.bonus)}</div>
          <div class="w-pct">${row.pct}</div>`;
        winnersMini.appendChild(el);
        return;
      }

      const group = document.createElement("div");
      group.className = `w-group-row${row.hasMe ? " is-me" : ""}`;
      group.innerHTML = `
        <div class="g-player">
          <div class="avatars">${row.players.map((p) => `<img src="${p.avatar}" alt="" />`).join("")}</div>
          <div class="g-rank">${row.rankLabel}</div>
        </div>
        <div class="w-num">${row.scoresLabel}</div>
        <div class="w-bonus">${bonusShort(row.bonus)}</div>
        <div class="w-pct">${row.pct}</div>`;
      winnersMini.appendChild(group);
    });
  }

  function renderPageMeta() {
    const state = LuckyDraw.loadState();
    if (hostStatus) {
      hostStatus.textContent = `🏆 Tournament Over · #${state.tournamentId} · Top ${state.winnerCount} win`;
    }
    const pool = LuckyDraw.formatCoins(state.prizePool);
    if (poolVal) poolVal.textContent = `${pool} Coins`;
    if (prizePoolVal) prizePoolVal.textContent = pool;
    if (startGameSub) startGameSub.textContent = `Join · ${LuckyDraw.ENTRY_FEE} Coins · #${state.tournamentId + 1}`;
    renderWinners(state);
  }

  if (startGameBtn) {
    startGameBtn.addEventListener("click", (e) => {
      e.preventDefault();
      LuckyDraw.restartTournament(ME_ID, { demo: isDemo });
      UI.navigate(LuckyDraw.buildRestartUrl(isDemo));
    });
  }

  document.querySelectorAll(".panel-link a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const href = a.getAttribute("href") || "";
      if (href.includes("new=1") || href.includes("restart=1")) {
        LuckyDraw.restartTournament(ME_ID, { demo: isDemo });
        UI.navigate(LuckyDraw.buildRestartUrl(isDemo));
        return;
      }
      UI.navigate(href);
    });
  });

  function initChat() {
    const chatMsgs = document.getElementById("chatMsgs");
    const chatInput = document.getElementById("chatInput");
    const sendBtn = document.getElementById("sendBtn");
    if (!chatMsgs) return;

    const state = LuckyDraw.loadState();
    const ME = { user: "You", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=You&backgroundColor=6c5ce7" };
    const seedMessages = [
      { user: "System", text: `🏆 Tournament #${state.tournamentId} ended. Final rankings by total score.`, sys: true },
      ...(state.roundResults || []).slice(0, 3).map((h, i) => ({
        user: h.name,
        avatar: h.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(h.name)}`,
        text: i === 0 ? `${LuckyDraw.formatScore(h.totalScore)} pts! 🎉` : "GG everyone!",
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
      })),
    ];

    function esc(s) {
      const d = document.createElement("div");
      d.textContent = s;
      return d.innerHTML;
    }

    function addMsg(m) {
      const el = document.createElement("div");
      el.className = "msg" + (m.own ? " own" : "") + (m.sys ? " sys" : "");
      if (m.sys) {
        el.innerHTML = `<div class="msg-bubble">${esc(m.text)}</div>`;
      } else {
        el.innerHTML = `
          <img src="${m.avatar}" alt="" />
          <div>
            <div class="msg-meta"><strong>${esc(m.user)}</strong>${m.time ? " · " + m.time : ""}</div>
            <div class="msg-bubble">${esc(m.text)}</div>
          </div>`;
      }
      chatMsgs.appendChild(el);
      chatMsgs.scrollTop = chatMsgs.scrollHeight;
    }

    function send() {
      const t = chatInput?.value.trim();
      if (!t) return;
      addMsg({
        ...ME,
        text: t,
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
        own: true,
      });
      if (chatInput) chatInput.value = "";
    }

    seedMessages.forEach(addMsg);
    if (sendBtn) sendBtn.addEventListener("click", send);
    if (chatInput) chatInput.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
  }

  function boot() {
    if (!window.LuckyDraw || !window.UI) return;
    renderPageMeta();
    initChat();
    window.addEventListener("storage", renderPageMeta);
    window.addEventListener("focus", renderPageMeta);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
