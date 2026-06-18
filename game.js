(function () {
  "use strict";

  const ME = {
      id: "me",
      name: "Nickname04",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=You&backgroundColor=6c5ce7",
    };

    const registrationZone = document.getElementById("registrationZone");
    const endedZone = document.getElementById("endedZone");
    const endedScore = document.getElementById("endedScore");
    const endedStatus = document.getElementById("endedStatus");
    const viewDrawBtn = document.getElementById("viewDrawBtn");
    const playAgainBtn = document.getElementById("playAgainBtn");
    const gamePlayZone = document.getElementById("gamePlayZone");
    const joinBtn = document.getElementById("joinBtn");
    const regCount = document.getElementById("regCount");
    const regStatus = document.getElementById("regStatus");
    const slotLabel = document.getElementById("slotLabel");
    const handResultEl = document.getElementById("handResult");
    const handToast = document.getElementById("handToast");
    const pokerHandEl = document.getElementById("pokerHand");
    const pokerActions = document.getElementById("pokerActions");
    const drawBtn = document.getElementById("drawBtn");
    const pickError = document.getElementById("pickError");
    const pickHint = document.getElementById("pickHint");
    const gameSub = document.getElementById("gameSub");
    const totalScoreEl = document.getElementById("totalScore");
    const handProgressEl = document.getElementById("handProgress");
    const roadmapEl = document.getElementById("roadmap");
    const roadCount = document.getElementById("roadCount");
    const chatInput = document.getElementById("chatInput");
    const sendBtn = document.getElementById("sendBtn");
    const chatToast = document.getElementById("chatToast");
    const timerEl = document.getElementById("timer");
    const handTimerMeta = document.getElementById("handTimerMeta");
    const handStepLabel = document.getElementById("handStepLabel");
    const handTimerBarFill = document.getElementById("handTimerBarFill");
    const liveLeaderboard = document.getElementById("liveLeaderboard");
    const liveLbHead = document.getElementById("liveLbHead");
    const liveLbMyRank = document.getElementById("liveLbMyRank");
    const liveLbMyScore = document.getElementById("liveLbMyScore");
    const liveLbGrid = document.getElementById("liveLbGrid");
    const myRankBadge = document.getElementById("myRankBadge");
    const hostStatus = document.getElementById("hostStatus");
    const poolValFloat = document.getElementById("poolValFloat");
    const regPoolInfo = document.getElementById("regPoolInfo");
    const paytableBody = document.getElementById("paytableBody");
    const betPanel = document.getElementById("betPanel");
    const betLevels = document.getElementById("betLevels");
    const dealHandBtn = document.getElementById("dealHandBtn");
    const doubleOverlay = document.getElementById("doubleOverlay");
    const doubleHandPreview = document.getElementById("doubleHandPreview");
    const doubleHandResult = document.getElementById("doubleHandResult");
    const doubleTitle = document.getElementById("doubleTitle");
    const doubleSub = document.getElementById("doubleSub");
    const gambleCardsRow = document.getElementById("gambleCardsRow");
    const doubleActionsStack = doubleOverlay?.querySelector(".double-actions-stack");
    const btnCollect = document.getElementById("btnCollect");
    const btnGamble = document.getElementById("btnGamble");

    let lastHandNum = null;
    let lastDisplayedPool = 0;

    function handStepText(entry) {
      if (!entry) return "";
      if (entry.phase === "idle") return "Step 1/3 · Set bet & Deal";
      if (entry.phase === "dealt") return "Step 2/3 · Hold & Draw";
      if (entry.phase === "doubleOffer" || entry.phase === "doubleGamble") {
        return "Step 3/3 · Collect or Gamble ×2";
      }
      if (entry.phase === "complete") return "Hand complete";
      return "";
    }

    function badgeClass(label) {
      if (label.includes("Won")) return "gamble-win";
      if (label.includes("Lost")) return "gamble-lose";
      if (label === "No ×2") return "no-gamble";
      return "";
    }

    function renderLiveLeaderboard(state, status) {
      if (!liveLeaderboard || !liveLbGrid) return;

      if (state.phase !== "playing" && state.phase !== "finished") {
        liveLeaderboard.classList.add("hidden");
        return;
      }

      liveLeaderboard.classList.remove("hidden");
      const top10 = status.liveTop10 || state.liveTop10 || [];
      const hand = status.currentHand || state.currentHand || 1;

      if (liveLbHead) {
        liveLbHead.textContent = `🏆 Top 10 · Hand ${hand}`;
      }

      const pr = status.playerRank || LuckyDraw.getPlayerLiveRank(state, ME.id);
      const rankLabel = pr.place
        ? `#${pr.place}${pr.inTop10 ? "" : " (outside top 10)"}`
        : "—";
      const scoreLabel = `${LuckyDraw.formatScore(pr.totalScore || 0)} pts`;

      const liveLbMe = document.getElementById("liveLbMe");
      const hasScores = top10.length > 0;
      if (liveLbMe) liveLbMe.classList.toggle("hidden", !status.registered || !hasScores);

      if (liveLbMyRank) liveLbMyRank.textContent = hasScores ? rankLabel : "—";
      if (liveLbMyScore) liveLbMyScore.textContent = hasScores ? scoreLabel : "0 pts";
      if (myRankBadge && status.registered) {
        myRankBadge.textContent = hasScores && pr.place ? `Rank #${pr.place}` : "Rank —";
      }

      const medals = ["🥇", "🥈", "🥉"];
      const rankLabels = ["1st", "2nd", "3rd"];

      function renderPodiumRow(p) {
        const rankTxt = p.place <= 3
          ? `${medals[p.place - 1]} ${rankLabels[p.place - 1]}`
          : `#${p.place}`;
        return `
          <div class="live-lb-row p${Math.min(p.place, 3)}${p.playerId === ME.id ? " is-me" : ""}">
            <span class="col-rank">${rankTxt}</span>
            <span class="col-player">
              <img src="${p.avatar}" alt="" />
              <span class="name">${p.name}${p.playerId === ME.id ? " ★" : ""}</span>
            </span>
            <span class="col-score">${LuckyDraw.formatScore(p.totalScore)}</span>
          </div>`;
      }

      function renderRestItem(p) {
        return `
          <div class="live-lb-rest-item${p.playerId === ME.id ? " is-me" : ""}">
            <span class="r">#${p.place}</span>
            <span class="n">${p.name}${p.playerId === ME.id ? " ★" : ""}</span>
            <span class="s">${LuckyDraw.formatScore(p.totalScore)}</span>
          </div>`;
      }

      if (!top10.length) {
        liveLbGrid.innerHTML = `<div class="live-lb-empty">Hand ${hand} · Rankings appear after first scores</div>`;
        return;
      }

      const top3 = top10.slice(0, 3);
      const rest = top10.slice(3, 10);
      liveLbGrid.innerHTML = `
        <div class="live-lb-podium">${top3.map(renderPodiumRow).join("")}</div>
        ${rest.length ? `
          <div class="live-lb-rest-box">
            <div class="live-lb-rest-head">4th – 10th</div>
            <div class="live-lb-rest-grid">${rest.map(renderRestItem).join("")}</div>
          </div>` : ""}`;
    }

    function updateHandTimer(status, entry) {
      const total = status.handSecondsTotal || LuckyDraw.HAND_SECONDS || 20;
      const left = status.handSecondsLeft || 0;
      if (handTimerBarFill) {
        const pct = Math.max(0, Math.min(100, (left / total) * 100));
        handTimerBarFill.style.width = pct + "%";
        handTimerBarFill.classList.toggle("urgent", left <= 10);
      }
      if (handTimerMeta && status.phase === "playing") {
        handTimerMeta.innerHTML = `Hand ${status.currentHand}/${status.totalHands} · Room timer <strong>${formatTime(total)} max</strong> · same for all`;
      }
      if (handStepLabel && status.phase === "playing" && entry) {
        handStepLabel.textContent = handStepText(entry);
      }
    }
    let animPhase = null;
    let animProgress = 0;
    let flipSlots = new Set();
    let isAnimating = false;
    let lastPhase = null;
    let navigating = false;
    let pendingBasePayout = 0;

    const isDemo = new URLSearchParams(location.search).get("demo") === "1";
    const SUIT_SYM = { s: "♠", h: "♥", d: "♦", c: "♣" };

    function buildMiniCard(card, w = 52, h = 72) {
      if (!card) return `<div class="poker-card empty" style="width:${w}px;height:${h}px">?</div>`;
      const red = LuckyDraw.isRedSuit(card.suit);
      return `<div class="poker-card${red ? " red" : ""}" style="width:${w}px;height:${h}px"><span>${LuckyDraw.cardLabel(card.rank)}</span><span class="suit">${SUIT_SYM[card.suit]}</span></div>`;
    }

    let lastDoubleHandKey = "";

    function doubleHandPreviewKey(entry) {
      if (!entry?.cards?.length) return "";
      const cards = entry.cards.map((c) => `${c.rank}${c.suit}`).join(",");
      return `${entry.phase}|${cards}|${entry.handResult?.name || ""}`;
    }

    function renderDoubleHandPreview(entry) {
      if (!doubleHandPreview) return;
      const show = entry?.cards?.length
        && (entry.phase === "doubleOffer" || entry.phase === "doubleGamble");
      if (!show) {
        lastDoubleHandKey = "";
        doubleHandPreview.innerHTML = "";
        doubleHandPreview.classList.add("hidden");
        if (doubleHandResult) doubleHandResult.textContent = "";
        return;
      }

      const key = doubleHandPreviewKey(entry);
      if (doubleHandResult) {
        doubleHandResult.textContent = entry.handResult?.name || "";
      }
      if (key === lastDoubleHandKey && doubleHandPreview.children.length === 5) {
        doubleHandPreview.classList.remove("hidden");
        return;
      }
      lastDoubleHandKey = key;

      const playing = document.querySelector(".app")?.classList.contains("is-playing");
      const w = playing ? 42 : 48;
      const h = playing ? 58 : 66;
      doubleHandPreview.innerHTML = entry.cards.map((c) => buildMiniCard(c, w, h)).join("");
      doubleHandPreview.classList.remove("hidden");
    }

    function renderPaytable(activeLevel) {
      if (!paytableBody || !window.LuckyDraw?.PAYTABLE) return;
      paytableBody.innerHTML = LuckyDraw.PAYTABLE.map((row) => {
        const cells = row.payouts.map((p, i) => `<span class="val">${p}</span>`).join("");
        return `<div class="paytable-row${row.payouts[activeLevel - 1] ? "" : ""}"><span class="name">${row.name}</span>${cells}</div>`;
      }).join("");
    }

    function renderBetChips(entry) {
      betLevels.innerHTML = "";
      for (let lv = 1; lv <= 5; lv++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bet-chip" + (entry.betLevel === lv ? " active" : "");
        btn.textContent = lv;
        btn.disabled = entry.phase !== "idle";
        btn.addEventListener("click", () => {
          LuckyDraw.setBetLevel(ME.id, lv);
          renderUI();
        });
        betLevels.appendChild(btn);
      }
      dealHandBtn.disabled = entry.phase !== "idle" || isAnimating;
    }

    function updatePoolDisplay(status) {
      if (!poolValFloat || !regPoolInfo) return;
      const poolNum = status.prizePool || 0;
      const pool = LuckyDraw.formatCoins(poolNum);
      poolValFloat.textContent = `${pool} Coins`;
      if (poolNum > lastDisplayedPool && lastDisplayedPool > 0) {
        poolValFloat.classList.remove("pool-pop");
        void poolValFloat.offsetWidth;
        poolValFloat.classList.add("pool-pop");
      }
      lastDisplayedPool = poolNum;
      regPoolInfo.innerHTML = `Entry <strong>${status.entryFee} Coins</strong> · Pool <strong>${pool}</strong> (90%) · Top <strong>${status.winnerCount}</strong> win · 1st <strong>40%</strong>`;
    }

    function renderCardEl(card, index, entry) {
      const el = document.createElement("div");
      const showDealAnim = animPhase === "dealing" && index >= animProgress;
      const showFlipAnim = animPhase === "drawing" && flipSlots.has(index);

      if (!card || showDealAnim) {
        el.className = "poker-card empty";
        el.textContent = "?";
        return el;
      }
      const red = LuckyDraw.isRedSuit(card.suit);
      const held = entry.held[index];
      const tappable = entry.phase === "dealt" && !isAnimating;
      let cls = "poker-card" + (red ? " red" : "") + (held ? " held" : "") + (tappable ? " tappable" : "");
      if (animPhase === "dealing") cls += " deal-in";
      if (showFlipAnim) cls += " flip-in";
      el.className = cls;
      el.style.animationDelay = animPhase === "dealing" ? `${index * 0.07}s` : "0s";
      el.innerHTML = `<span>${LuckyDraw.cardLabel(card.rank)}</span><span class="suit">${SUIT_SYM[card.suit]}</span>`;
      if (tappable) {
        el.addEventListener("click", () => {
          const r = LuckyDraw.toggleHold(ME.id, index);
          if (r.ok) {
            el.classList.add("hold-pop");
            UI.pulse(el);
            renderUI();
          }
        });
      }
      return el;
    }

    function renderPokerHand(entry) {
      pokerHandEl.innerHTML = "";
      for (let i = 0; i < 5; i++) {
        const card = entry.cards ? entry.cards[i] : null;
        pokerHandEl.appendChild(renderCardEl(card, i, entry));
      }
    }

    async function animateDeal() {
      isAnimating = true;
      animPhase = "dealing";
      animProgress = 0;
      renderUI();
      for (let i = 1; i <= 5; i++) {
        await UI.sleep(120);
        animProgress = i;
        renderUI();
      }
      animPhase = null;
      isAnimating = false;
      renderUI();
    }

    function buildFaceDownCard(large) {
      const sz = large ? "width:58px;height:80px" : "width:52px;height:72px";
      return `<div class="poker-card face-down" style="${sz}"></div>`;
    }

    let resolvingHand = false;
    let doubleOverlayOpen = false;

    function setDoubleOverlayOpen(open) {
      if (doubleOverlayOpen === open) return;
      doubleOverlayOpen = open;
      const gm = document.querySelector(".game-machine");
      const appEl = document.querySelector(".app");
      if (gm) gm.classList.toggle("double-active", open);
      if (appEl) appEl.classList.toggle("double-active", open);
      if (open) {
        const pz = document.querySelector(".picker-zone");
        if (pz) pz.scrollTop = 0;
      }
    }

    function syncDoubleOverlay(entry, currentHand, totalHands) {
      if (!doubleOverlay) return;
      if (entry.phase === "doubleOffer") {
        doubleOverlay.classList.remove("hidden");
        if (entry.pendingPayout > 0) {
          doubleTitle.textContent = `Won ${LuckyDraw.formatScore(entry.pendingPayout)} Credits!`;
        }
        doubleSub.textContent = "Collect now, or Gamble ×2 — beat dealer to double";
        gambleCardsRow.classList.add("hidden");
        if (btnCollect) btnCollect.classList.remove("hidden");
        if (btnGamble) btnGamble.classList.remove("hidden");
        if (doubleActionsStack) doubleActionsStack.classList.remove("is-hidden");
        renderDoubleHandPreview(entry);
      } else if (entry.phase === "doubleGamble") {
        doubleOverlay.classList.remove("hidden");
        if (doubleActionsStack) doubleActionsStack.classList.add("is-hidden");
        renderDoubleHandPreview(entry);
      } else if (!resolvingHand) {
        doubleOverlay.classList.add("hidden");
        renderDoubleHandPreview(null);
      }

      if (
        entry.phase === "complete"
        && entry.handsPlayed === currentHand
        && !doubleOverlay.classList.contains("hidden")
        && !resolvingHand
      ) {
        doubleOverlay.classList.add("hidden");
      }

      setDoubleOverlayOpen(!doubleOverlay.classList.contains("hidden"));
    }

    async function handleCollect() {
      if (resolvingHand || isAnimating) return;
      const status = LuckyDraw.getTournamentStatus(ME.id);
      const { entry, state, currentHand, totalHands } = status;

      if (entry.phase === "complete" && entry.handsPlayed === currentHand) {
        await finishHandFlow(currentHand >= totalHands);
        return;
      }
      if (entry.phase !== "doubleOffer") {
        showChatToast("Can't collect — refresh or use ?new=1 to reset");
        return;
      }

      resolvingHand = true;
      try {
        const r = LuckyDraw.collectWinnings(ME.id);
        if (!r.ok) {
          showChatToast(r.error || "Collect failed");
          return;
        }
        handToast.textContent = `Collected +${LuckyDraw.formatScore(r.credits)} credits`;
        renderUI();
        await UI.sleep(isDemo ? 200 : 600);
        await finishHandFlow(r.tournamentComplete);
      } catch (err) {
        console.error("handleCollect", err);
        showChatToast("Collect error — advancing to next hand…");
        await finishHandFlow(currentHand >= totalHands);
      } finally {
        resolvingHand = false;
      }
    }

    function handleGamble() {
      if (resolvingHand || isAnimating) return;
      const { entry } = LuckyDraw.getTournamentStatus(ME.id);
      if (entry.phase !== "doubleOffer") {
        showChatToast("Gamble ×2 not available");
        return;
      }
      const r = LuckyDraw.startDoubleGamble(ME.id);
      if (!r.ok) {
        showChatToast(r.error || "Can't start gamble");
        return;
      }
      showDoubleGamble(r.dealerCard, r.choiceCards);
    }

    window.__gameCollect = handleCollect;
    window.__gameGamble = handleGamble;

    function showDoubleOffer(basePayout, entry) {
      pendingBasePayout = basePayout;
      doubleOverlay.classList.remove("hidden");
      setDoubleOverlayOpen(true);
      doubleTitle.textContent = `Won ${LuckyDraw.formatScore(basePayout)} Credits!`;
      doubleSub.textContent = "Collect now, or Gamble ×2 — beat dealer to double";
      gambleCardsRow.classList.add("hidden");
      gambleCardsRow.innerHTML = "";
      btnCollect.classList.remove("hidden");
      btnGamble.classList.remove("hidden");
      if (doubleActionsStack) doubleActionsStack.classList.remove("is-hidden");
      renderDoubleHandPreview(entry);
    }

    function showDoubleGamble(dealerCard, choiceCards) {
      gambleCardsRow.innerHTML = "";
      gambleCardsRow.classList.remove("hidden");
      if (doubleActionsStack) doubleActionsStack.classList.add("is-hidden");
      doubleSub.textContent = "Pick a face-down card — beat dealer to double";

      const dealerSlot = document.createElement("div");
      dealerSlot.className = "gamble-card dealer-slot";
      dealerSlot.innerHTML = `<div class="lbl">Dealer</div>${buildMiniCard(dealerCard, 58, 80)}`;
      gambleCardsRow.appendChild(dealerSlot);

      choiceCards.forEach((card, i) => {
        const slot = document.createElement("div");
        slot.className = "gamble-card pickable";
        slot.dataset.index = String(i);
        slot.innerHTML = `<div class="lbl">Pick</div>${buildFaceDownCard(false)}`;
        slot.addEventListener("click", () => runDoubleCardPick(i));
        gambleCardsRow.appendChild(slot);
      });
    }

    function revealGamblePick(index, playerCard, choiceCards) {
      const slots = gambleCardsRow.querySelectorAll(".gamble-card.pickable");
      slots.forEach((slot, i) => {
        if (i === index) {
          slot.classList.add("selected", "revealed");
          slot.innerHTML = `<div class="lbl">You</div>${buildMiniCard(playerCard)}`;
        } else {
          slot.classList.add("dimmed");
          const card = choiceCards[i];
          if (card) {
            slot.innerHTML = `<div class="lbl">—</div>${buildMiniCard(card)}`;
          }
        }
      });
    }

    async function finishHandFlow(tournamentComplete) {
      doubleOverlay.classList.add("hidden");
      setDoubleOverlayOpen(false);
      handResultEl.classList.remove("reveal-pop");
      pendingBasePayout = 0;

      if (isDemo) {
        handToast.textContent = handToast.textContent || "Hand complete";
        renderUI();
        return;
      }

      const status = LuckyDraw.getTournamentStatus(ME.id);
      const left = status.handSecondsLeft || 0;

      if (tournamentComplete) {
        slotLabel.textContent = left > 0
          ? `Final hand done · room closes in ${formatTime(left)}`
          : "All 10 hands complete!";
        handToast.textContent = handToast.textContent || "Hand complete";
        renderUI();
        return;
      }

      slotLabel.textContent = left > 0
        ? `Hand done · next hand in ${formatTime(left)}`
        : "Hand done · waiting for room timer…";
      handToast.textContent = handToast.textContent || "Hand complete";
      renderUI();
    }

    function handleJoin() {
      pickError.textContent = "";
      const status = LuckyDraw.getTournamentStatus(ME.id);

      if (status.phase !== "registration") {
        const msg = status.phase === "playing"
          ? "Registration closed — wait for results or Play Again"
          : "Tournament ended — tap Play Again for a new round";
        regStatus.textContent = msg;
        showChatToast(msg);
        return;
      }

      if (status.registrationSecondsLeft <= 0) {
        regStatus.textContent = "Registration time expired";
        showChatToast("Registration expired — refresh with ?new=1");
        return;
      }

      const r = LuckyDraw.registerPlayer(ME.id, ME.name, ME.avatar);
      if (!r.ok) {
        regStatus.textContent = r.error || "Could not join";
        showChatToast(r.error || "Could not join");
        return;
      }

      showChatToast("✓ Joined — 100 Coins");
      renderUI();
    }

    function bindEvents() {
      if (bindEvents.done) return;
      bindEvents.done = true;

      if (joinBtn) {
        joinBtn.addEventListener("click", handleJoin);
        window.__gameJoin = handleJoin;
      } else {
        console.error("bindEvents: joinBtn not found");
      }

      if (btnCollect) {
        btnCollect.addEventListener("click", () => { handleCollect(); });
      }
      if (btnGamble) {
        btnGamble.addEventListener("click", () => { handleGamble(); });
      }

      if (!dealHandBtn || !drawBtn) {
        console.warn("bindEvents: gameplay controls missing", { dealHandBtn, drawBtn });
        return;
      }

      dealHandBtn.addEventListener("click", async () => {
        if (isAnimating) return;
        pickError.textContent = "";
        const r = LuckyDraw.dealHand(ME.id);
        if (!r.ok) {
          pickError.textContent = r.error || "Could not deal";
          return;
        }
        await animateDeal();
      });

      drawBtn.addEventListener("click", async () => {
        if (isAnimating) return;
        pickError.textContent = "";
        handToast.textContent = "";
        const { entry: before } = LuckyDraw.getTournamentStatus(ME.id);
        const heldBefore = [...before.held];
        const r = LuckyDraw.drawCards(ME.id);
        if (!r.ok) {
          pickError.textContent = r.error || "Could not draw";
          return;
        }

        isAnimating = true;
        drawBtn.disabled = true;
        flipSlots = new Set([0, 1, 2, 3, 4].filter((i) => !heldBefore[i]));
        animPhase = "drawing";
        renderUI();
        await UI.sleep(380);
        animPhase = null;
        flipSlots = new Set();
        handResultEl.classList.add("reveal-pop");
        isAnimating = false;

        const name = r.entry.handResult?.name || "—";
        if (r.needsDoubleChoice) {
          handToast.textContent = `Hand ${r.handNum}: ${name} — ${LuckyDraw.formatScore(r.basePayout)} credits`;
          if (r.entry.handResult?.category >= 3) UI.burstConfetti(document.getElementById("pageTransition"), 20);
          renderUI();
          showDoubleOffer(r.basePayout, r.entry);
          return;
        }

        handToast.textContent = `Hand ${r.handNum}: ${name} — no win`;
        renderUI();
        await UI.sleep(isDemo ? 200 : 1000);
        await finishHandFlow(r.tournamentComplete);
      });

      if (sendBtn && chatInput) {
        sendBtn.addEventListener("click", () => {
          const t = chatInput.value.trim();
          if (!t) return;
          showChatToast("You: " + t);
          chatInput.value = "";
        });
        chatInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendBtn.click(); });
      }

      if (playAgainBtn) {
        playAgainBtn.addEventListener("click", () => {
          LuckyDraw.restartTournament(ME.id, { demo: isDemo });
          navigating = false;
          lastPhase = null;
          endedZone.classList.add("hidden");
          history.replaceState(null, "", location.pathname + (isDemo ? "?demo=1" : ""));
          renderUI();
        });
      }

      if (viewDrawBtn) {
        viewDrawBtn.addEventListener("click", () => {
          UI.navigate("draw.html");
        });
      }
    }

    async function runDoubleCardPick(index) {
      if (isAnimating || resolvingHand) return;
      isAnimating = true;
      resolvingHand = true;
      try {
        const r = LuckyDraw.pickDoubleCard(ME.id, index);
        if (!r.ok) {
          showChatToast(r.error || "Gamble failed");
          return;
        }

        revealGamblePick(index, r.playerCard, r.choiceCards);

        if (r.outcome === "win") {
          doubleTitle.textContent = "Double Win! ×2";
          doubleSub.textContent = `Higher than dealer — +${LuckyDraw.formatScore(r.credits)} credits`;
          UI.burstConfetti(doubleOverlay, 24);
        } else if (r.outcome === "tie") {
          doubleTitle.textContent = "Push — Tie";
          doubleSub.textContent = `Same rank — stake returned · ${LuckyDraw.formatScore(r.credits)} credits · profit 0`;
        } else {
          doubleTitle.textContent = "Double Lost";
          doubleSub.textContent = "Lower than dealer — hand payout forfeited";
        }

        await UI.sleep(isDemo ? 300 : 1000);
        await finishHandFlow(r.tournamentComplete);
      } catch (err) {
        console.error("runDoubleCardPick", err);
        showChatToast("Gamble error — advancing…");
        const st = LuckyDraw.getTournamentStatus(ME.id);
        await finishHandFlow(st.currentHand >= st.totalHands);
      } finally {
        isAnimating = false;
        resolvingHand = false;
      }
    }

    function renderRoadmap(entry) {
      if (!roadmapEl) return;
      roadmapEl.innerHTML = "";
      const history = entry.handHistory || [];
      roadCount.textContent = history.length + " hands";
      history.slice().reverse().forEach((rec) => {
        const row = document.createElement("div");
        row.className = "road-row";
        const cardStr = (rec.cards || []).map((c) => LuckyDraw.formatCard(c)).join(" ");
        row.innerHTML = `
          <div class="road-round">#${rec.handNum}<em>Bet ${rec.betLevel || 1}</em></div>
          <div class="road-nums">
            <span class="icon">🃏</span>
            <span class="n main">${rec.handResult?.name || "—"}</span>
            <span class="sep">·</span>
            <span class="n" style="font-size:0.62rem;color:var(--success)">+${LuckyDraw.formatScore(rec.score)}</span>
            ${rec.doubled ? '<span class="sep">·</span><span class="n" style="font-size:0.55rem;color:var(--gold)">Gamble ×2</span>' : ""}
            ${rec.gambleOutcome === "tie" ? '<span class="sep">·</span><span class="n" style="font-size:0.55rem;color:var(--text-muted)">Push</span>' : ""}
          </div>`;
        roadmapEl.appendChild(row);
      });
    }

    function formatTime(secs) {
      const m = String(Math.floor(secs / 60)).padStart(2, "0");
      const s = String(secs % 60).padStart(2, "0");
      return m + ":" + s;
    }

    function renderUI() {
      try {
        if (!window.LuckyDraw) return;
        const tick = LuckyDraw.tickPhase();
        const status = LuckyDraw.getTournamentStatus(ME.id);
        const { state, entry, phase, registered, registeredCount, currentHand, totalHands } = status;

        const appEl = document.querySelector(".app");
        if (appEl) appEl.classList.toggle("is-playing", phase === "playing");

        if (tick.handClosed?.closed) {
          const closed = tick.handClosed;
          const st = tick.state || LuckyDraw.loadState();
          if (closed.tournamentComplete) {
            showChatToast("🏆 All 10 hands complete — entering draw");
          } else {
            showChatToast(`Hand ${closed.handNum} closed · Hand ${st.currentHand} starting`);
          }
        }

        if (lastHandNum != null && currentHand !== lastHandNum && phase === "playing" && !isDemo) {
          showChatToast(`Hand ${currentHand} · ${formatTime(status.handSecondsTotal || LuckyDraw.HAND_SECONDS)} on the clock`);
        }
        if (phase === "playing") lastHandNum = currentHand;

        renderLiveLeaderboard(state, status);

        gameSub.textContent = `Tournament #${state.tournamentId} · Super Double Bonus · Top ${status.winnerCount} win`;
        regCount.textContent = `${registeredCount.toLocaleString()} players · ${LuckyDraw.formatCoins(status.grossPool)} gross`;
        updatePoolDisplay(status);
        if (paytableBody) renderPaytable(entry?.betLevel || 1);

      if (phase === "registration") {
        endedZone.classList.add("hidden");
        registrationZone.classList.remove("hidden");
        gamePlayZone.classList.add("hidden");
        timerEl.textContent = formatTime(status.registrationSecondsLeft);
        timerEl.style.color = status.registrationSecondsLeft <= 10 ? "var(--live-red)" : "var(--cyan)";
        hostStatus.textContent = "Registration Open · Super Double Bonus";

        const regTotal = isDemo ? 12 : LuckyDraw.REG_SECONDS;
        if (handTimerMeta) {
          handTimerMeta.innerHTML = `Live registration · <strong>${registeredCount.toLocaleString()} players</strong> · prize pool grows as they join`;
        }
        if (handStepLabel) handStepLabel.textContent = "";
        if (handTimerBarFill) {
          const left = status.registrationSecondsLeft;
          const pct = Math.max(0, Math.min(100, (left / regTotal) * 100));
          handTimerBarFill.style.width = pct + "%";
          handTimerBarFill.classList.toggle("urgent", left <= 5);
        }

        if (registered) {
          joinBtn.textContent = "✓ Joined · 100 Coins";
          joinBtn.disabled = true;
          joinBtn.classList.add("joined");
          regStatus.textContent = `Pool ${LuckyDraw.formatCoins(status.prizePool)} · Top ${status.winnerCount} win`;
        } else {
          joinBtn.textContent = `Join · ${status.entryFee} Coins`;
          joinBtn.disabled = false;
          joinBtn.classList.remove("joined");
          regStatus.textContent = `${totalHands} hands · cumulative credits decide rank`;
        }
        pickHint.textContent = "Register before the timer ends";
      } else if (phase === "playing") {
        endedZone.classList.add("hidden");
        registrationZone.classList.add("hidden");
        hostStatus.textContent = `Hand ${currentHand}/${totalHands} · Live · Same cards for all`;

        if (!registered) {
          gamePlayZone.classList.add("hidden");
          pickError.textContent = "You didn't register — spectating only";
          if (isDemo) {
            timerEl.textContent = `H${currentHand}`;
            if (handTimerMeta) handTimerMeta.innerHTML = `Demo · Hand ${currentHand}/${totalHands} · no room timer`;
            if (handStepLabel) handStepLabel.textContent = "";
            if (handTimerBarFill) handTimerBarFill.style.width = "100%";
          } else {
            timerEl.textContent = formatTime(status.handSecondsLeft);
            updateHandTimer(status, null);
          }
          if (myRankBadge) myRankBadge.textContent = "";
          pickHint.textContent = "Join the next tournament after results";
        } else {
          gamePlayZone.classList.remove("hidden");
          totalScoreEl.textContent = `${LuckyDraw.formatScore(entry.totalScore)} pts`;
          if (myRankBadge) {
            const pr = status.playerRank || LuckyDraw.getPlayerLiveRank(state, ME.id);
            myRankBadge.textContent = pr.place ? `Rank #${pr.place}` : "Rank —";
          }
          handProgressEl.textContent = `Hand ${currentHand} / ${totalHands}`;
          if (isDemo) {
            timerEl.textContent = `H${currentHand}`;
            timerEl.style.color = "var(--cyan)";
            if (handTimerMeta) {
              handTimerMeta.innerHTML = `Demo · Hand ${currentHand}/${totalHands} · <strong>finish at your pace</strong>`;
            }
            if (handStepLabel && entry) handStepLabel.textContent = handStepText(entry);
            if (handTimerBarFill) {
              handTimerBarFill.style.width = "100%";
              handTimerBarFill.classList.remove("urgent");
            }
            pickHint.textContent = "No countdown in demo · Bet → Deal → Hold → Draw → Collect/Gamble ×2";
          } else {
            timerEl.textContent = formatTime(status.handSecondsLeft);
            timerEl.style.color = status.handSecondsLeft <= 10 ? "var(--live-red)" : "var(--cyan)";
            updateHandTimer(status, entry);
            pickHint.textContent = "Same clock for everyone · Bet → Deal → Hold → Draw → Collect/Gamble ×2";
          }

          renderBetChips(entry);
          const inDouble = entry.phase === "doubleOffer" || entry.phase === "doubleGamble";
          if (!inDouble) renderPokerHand(entry);

          betPanel.classList.toggle("hidden", entry.phase !== "idle");
          pokerActions.classList.toggle("hidden", entry.phase !== "dealt");

          if (entry.handResult && entry.phase !== "idle" && !inDouble) {
            handResultEl.textContent = entry.handResult.name;
          } else if (entry.phase === "dealt") {
            handResultEl.textContent = "Tap cards to HOLD";
          } else {
            handResultEl.textContent = "";
          }

          if (entry.phase === "complete" && entry.handsPlayed === currentHand && !isDemo) {
            const left = status.handSecondsLeft;
            slotLabel.textContent = left > 0
              ? `Hand complete · next hand in ${formatTime(left)}`
              : "Hand complete · advancing…";
            drawBtn.disabled = true;
          } else if (entry.phase === "dealt") {
            slotLabel.textContent = `Bet ${entry.betLevel} · Hold cards, then Draw`;
            drawBtn.disabled = isAnimating;
          } else if (entry.phase === "idle") {
            slotLabel.textContent = "Choose bet level · then Deal (room-shared cards)";
            drawBtn.disabled = true;
          } else if (inDouble) {
            slotLabel.textContent = "Collect winnings or Gamble ×2";
            drawBtn.disabled = true;
          } else {
            slotLabel.textContent = "—";
            drawBtn.disabled = true;
          }
          syncDoubleOverlay(entry, currentHand, totalHands);
        }
        renderRoadmap(entry);
      } else if (phase === "finished") {
        registrationZone.classList.add("hidden");
        gamePlayZone.classList.add("hidden");
        timerEl.textContent = "END";
        hostStatus.textContent = "Tournament Over";

        const meEntry = state.players[ME.id];
        if (meEntry?.handsPlayed) {
          endedScore.textContent = `Your score: ${LuckyDraw.formatScore(meEntry.totalScore)} pts`;
        } else {
          endedScore.textContent = "You didn't play this round";
        }

        if (LuckyDraw.shouldRedirectToDraw(state) && !navigating) {
          navigating = true;
          UI.navigate("draw.html");
          return;
        }

        endedZone.classList.remove("hidden");
        endedStatus.textContent = state.drawCeremonyDone
          ? `Tournament #${state.tournamentId} ended — play again or review results`
          : "Entering live draw…";
      }

      lastPhase = phase;
      } catch (err) {
        console.error("renderUI", err);
        if (pickError) pickError.textContent = "UI error — try ?new=1";
      }
    }

    let toastTimer;
    function showChatToast(text) {
      chatToast.textContent = text;
      chatToast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => chatToast.classList.remove("show"), 2200);
    }

    function ensurePlayableState() {
      const st = LuckyDraw.loadState();
      const meEntry = st.players?.[ME.id];
      const inProgress = meEntry?.handsPlayed > 0 && st.phase === "playing";
      if (inProgress) return;

      if (st.phase !== "registration") {
        LuckyDraw.restartTournament(ME.id, { demo: isDemo });
        return;
      }
      if (Date.now() >= st.registrationEndsAt) {
        st.registrationEndsAt = Date.now() + (isDemo ? 12000 : LuckyDraw.REG_SECONDS * 1000);
        st.registrationStartedAt = Date.now();
        LuckyDraw.saveState(st);
      }
    }

    function initGame() {
      if (!window.LuckyDraw) {
        pickError.textContent = "Failed to load game — please refresh";
        return;
      }
      const boot = LuckyDraw.handleFlowBootstrap(ME.id);
      if (boot.restarted) {
        navigating = false;
        lastPhase = null;
      } else {
        ensurePlayableState();
      }
      if (isDemo) {
        const bar = document.querySelector(".notice-bar");
        if (bar) bar.textContent = "Demo · 12s registration · no hand timer · Super Double Bonus";
      }
      bindEvents();
      if (paytableBody) renderPaytable(1);
      renderUI();
      if (!window.__gameTick) {
        window.__gameTick = setInterval(() => renderUI(), 1000);
      }
    }

    function boot() {
      try {
        initGame();
      } catch (err) {
        console.error("initGame failed", err);
        if (pickError) pickError.textContent = "Load error — refresh with ?new=1";
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  })();