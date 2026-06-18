/** Shared high-fidelity UI helpers */
const UI = (() => {
  const style = document.createElement("style");
  style.textContent = `
    .ui-confetti-host { position: relative; overflow: hidden; pointer-events: none; }
    .ui-confetti-host span {
      position: absolute; width: 6px; height: 6px; border-radius: 1px;
      top: 0; animation: ui-fall 1.2s ease-out forwards;
    }
    @keyframes ui-fall {
      0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
      100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
    }
    .pulse-hit { animation: ui-pulse 0.5s ease !important; }
    @keyframes ui-pulse {
      0% { box-shadow: 0 0 0 0 rgba(255, 213, 74, 0.45); }
      70% { box-shadow: 0 0 0 10px rgba(255, 213, 74, 0); }
      100% { box-shadow: 0 0 14px rgba(255, 213, 74, 0.4); }
    }
  `;
  if (typeof document !== "undefined") document.head.appendChild(style);

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function ensureTransitionEl() {
    let el = document.getElementById("pageTransition");
    if (el) return el;
    el = document.createElement("div");
    el.id = "pageTransition";
    el.className = "page-transition";
    document.body.appendChild(el);
    return el;
  }

  function navigate(url, { delay = 380 } = {}) {
    const el = ensureTransitionEl();
    el.classList.add("active");
    setTimeout(() => {
      window.location.href = url;
    }, delay);
  }

  function burstConfetti(container, count = 40) {
    if (!container) return;
    container.classList.add("ui-confetti-host");
    const colors = ["#ffd54a", "#00e5ff", "#00d68f", "#6c5ce7", "#ff4757"];
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.style.left = Math.random() * 100 + "%";
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = Math.random() * 0.5 + "s";
      container.appendChild(s);
      setTimeout(() => s.remove(), 2000);
    }
  }

  function pulse(el) {
    if (!el) return;
    el.classList.remove("pulse-hit");
    void el.offsetWidth;
    el.classList.add("pulse-hit");
  }

  return { sleep, navigate, burstConfetti, pulse };
})();

if (typeof window !== "undefined") window.UI = UI;
