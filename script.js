// SkyWalkerBasco Official Website — Interactive RGB Theme & Live Stage Preview

const root = document.documentElement;
const themeButtons = document.querySelectorAll("[data-set-theme]");
const modeToggle = document.getElementById("modeToggle");
const demoPlayBtn = document.getElementById("demoPlayBtn");
const demoVocalBtn = document.getElementById("demoVocalBtn");
const demoKeyDown = document.getElementById("demoKeyDown");
const demoKeyUp = document.getElementById("demoKeyUp");
const demoKeyChip = document.getElementById("demoKeyChip");
const lyricTrack = document.getElementById("lyricTrack");
const leadDots = document.querySelectorAll("#leadDots .beat-dot");
const mixerStrips = document.getElementById("mixerStrips");

// Theme Switching
themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const theme = btn.getAttribute("data-set-theme");
    root.setAttribute("data-theme", theme);
    themeButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

// Dark / Light Stage Mode Toggle
modeToggle.addEventListener("click", () => {
  const isLight = root.getAttribute("data-mode") === "light";
  root.setAttribute("data-mode", isLight ? "dark" : "light");
  modeToggle.querySelector(".mode-icon").textContent = isLight ? "☀" : "☾";
});

// Interactive Demo State
let playing = true;
let vocalMuted = false;
let transpose = 0;

const demoLyrics = [
  "Turn up the stage lights, feel the bassline glow",
  "Sixteen live MIDI channels ready for the show",
  "Smooth teleprompter lyrics rising crystal clear",
  "Every singer's key and tempo saved right here",
  "SkyWalkerBasco lighting up the night",
  "From classic KAR files to studio sound delight"
];

const channels = [
  { ch: "CH1", name: "Grand Piano", muted: false, energy: 0.72 },
  { ch: "CH2", name: "Synth Pad", muted: false, energy: 0.55 },
  { ch: "CH3", name: "Electric Bass", muted: false, energy: 0.85 },
  { ch: "CH4", name: "Vocal Guide", muted: false, energy: 0.80, isVocal: true },
  { ch: "CH5", name: "Clean Guitar", muted: false, energy: 0.62 },
  { ch: "CH6", name: "Brass Section", muted: false, energy: 0.48 },
  { ch: "CH7", name: "Strings Ens", muted: false, energy: 0.65 },
  { ch: "CH10", name: "Stage Drums", muted: false, energy: 0.94 }
];

// Render Mixer Strips
function renderMixer() {
  mixerStrips.innerHTML = channels
    .map(
      (c, i) => `
      <div class="channel-card ${c.muted ? "muted" : ""}" id="ch-card-${i}">
        <span class="ch-num">${c.ch}</span>
        <span class="ch-name" title="${c.name}">${c.name}</span>
        <div class="vu-track">
          <div class="vu-fill" id="vu-${i}" style="height: 12%"></div>
        </div>
        <div class="ch-btns">
          <button class="ch-pill ${c.muted ? "active-m" : ""}" data-mute="${i}">M</button>
        </div>
      </div>`
    )
    .join("");

  mixerStrips.querySelectorAll("[data-mute]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-mute"));
      channels[idx].muted = !channels[idx].muted;
      if (channels[idx].isVocal) {
        vocalMuted = channels[idx].muted;
        updateVocalButton();
      }
      renderMixer();
    });
  });
}

function updateVocalButton() {
  demoVocalBtn.textContent = vocalMuted ? "🔇 Vocal Guide: MUTED" : "🎤 Vocal Guide: ON";
  demoVocalBtn.classList.toggle("active", vocalMuted);
}

demoPlayBtn.addEventListener("click", () => {
  playing = !playing;
  demoPlayBtn.textContent = playing ? "⏸ Playing" : "▶ Paused";
  demoPlayBtn.classList.toggle("active", playing);
});

demoVocalBtn.addEventListener("click", () => {
  vocalMuted = !vocalMuted;
  const v = channels.find((c) => c.isVocal);
  if (v) v.muted = vocalMuted;
  updateVocalButton();
  renderMixer();
});

demoKeyDown.addEventListener("click", () => {
  transpose = Math.max(-12, transpose - 1);
  demoKeyChip.textContent = `KEY ${transpose >= 0 ? "+" : ""}${transpose}`;
});

demoKeyUp.addEventListener("click", () => {
  transpose = Math.min(12, transpose + 1);
  demoKeyChip.textContent = `KEY ${transpose >= 0 ? "+" : ""}${transpose}`;
});

// Render & Animate Teleprompter
let lineIdx = 0;
let sweepPct = 0;
let beatTick = 0;

function renderLyrics() {
  const prev = demoLyrics[(lineIdx - 1 + demoLyrics.length) % demoLyrics.length];
  const curr = demoLyrics[lineIdx];
  const next = demoLyrics[(lineIdx + 1) % demoLyrics.length];

  lyricTrack.innerHTML = `
    <div class="lyric-line">${prev}</div>
    <div class="lyric-line active">
      <span>${curr}</span>
      <span class="lyric-sweep" id="activeSweep" style="--progress: ${sweepPct}%">${curr}</span>
    </div>
    <div class="lyric-line">${next}</div>
  `;
}

renderMixer();
renderLyrics();

// Smooth 60ms animation loop for Lyrics Sweep + Live 16-Ch VU Meters
setInterval(() => {
  if (!playing) return;

  // Sweep active lyric smoothly
  sweepPct += 1.65;
  if (sweepPct >= 105) {
    sweepPct = 0;
    lineIdx = (lineIdx + 1) % demoLyrics.length;
    renderLyrics();
  } else {
    const el = document.getElementById("activeSweep");
    if (el) el.style.setProperty("--progress", `${Math.min(100, sweepPct)}%`);
  }

  // Beat countdown dots
  beatTick = (beatTick + 1) % 32;
  const activeBeat = Math.floor(beatTick / 8);
  leadDots.forEach((dot, i) => dot.classList.toggle("active", i <= activeBeat));

  // Animate VU meters
  channels.forEach((c, i) => {
    const vu = document.getElementById(`vu-${i}`);
    const card = document.getElementById(`ch-card-${i}`);
    if (!vu || !card) return;
    if (c.muted) {
      vu.style.height = "4%";
      card.classList.remove("hot");
    } else {
      const level = Math.max(12, Math.min(98, Math.round((c.energy * 65 + Math.random() * 42))));
      vu.style.height = `${level}%`;
      card.classList.toggle("hot", level > 74);
    }
  });
}, 75);

// Interactive 6-Stem MP3 Channel Strip Mockup (Spotlight Section)
const stemMockupStrips = document.getElementById("stemMockupStrips");
if (stemMockupStrips) {
  const stemsDemo = [
    { code: "CH1 VOCALS", sub: "Lead & Backing", color: "#f59e0b", muted: true, solo: false, energy: 0.82 },
    { code: "CH2 DRUMS", sub: "Kick, Snare & Hats", color: "#f43f5e", muted: false, solo: false, energy: 0.94 },
    { code: "CH3 BASS", sub: "Electric & Sub Bass", color: "#22d3ee", muted: false, solo: false, energy: 0.86 },
    { code: "CH4 GUITAR", sub: "Lead & Rhythm", color: "#10b981", muted: true, solo: false, energy: 0.78 },
    { code: "CH5 PIANO", sub: "Keys & Rhodes", color: "#a855f7", muted: false, solo: false, energy: 0.68 },
    { code: "CH6 OTHER", sub: "Strings & Synths", color: "#38bdf8", muted: false, solo: false, energy: 0.58 },
  ];

  function renderStemMockup() {
    const anySolo = stemsDemo.some((s) => s.solo);
    stemMockupStrips.innerHTML = stemsDemo
      .map((s, i) => {
        const audible = anySolo ? s.solo && !s.muted : !s.muted;
        return `
          <div class="stem-card ${!audible ? "is-muted" : ""}" style="border-color:${audible ? s.color + "66" : "rgba(148,163,184,0.2)"}">
            <div class="stem-card-top">
              <span class="stem-code" style="color:${s.color}">${s.code}</span>
              <span class="stem-dot" style="background:${audible ? s.color : "#334155"};box-shadow:${audible ? "0 0 8px " + s.color : "none"}"></span>
            </div>
            <div class="stem-sub">${s.sub}</div>
            <div class="stem-vu-track">
              <div class="stem-vu-fill" id="stem-vu-${i}" style="width:${audible ? "45%" : "0%"};background:${s.color}"></div>
            </div>
            <div class="stem-btn-row">
              <button type="button" class="stem-ms-btn ${s.muted ? "active-m" : ""}" data-stem-m="${i}">M</button>
              <button type="button" class="stem-ms-btn ${s.solo ? "active-s" : ""}" data-stem-s="${i}">S</button>
            </div>
          </div>
        `;
      })
      .join("");

    stemMockupStrips.querySelectorAll("[data-stem-m]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-stem-m"));
        stemsDemo[idx].muted = !stemsDemo[idx].muted;
        renderStemMockup();
      });
    });
    stemMockupStrips.querySelectorAll("[data-stem-s]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-stem-s"));
        stemsDemo[idx].solo = !stemsDemo[idx].solo;
        renderStemMockup();
      });
    });
  }

  renderStemMockup();
  setInterval(() => {
    const anySolo = stemsDemo.some((s) => s.solo);
    stemsDemo.forEach((s, i) => {
      const el = document.getElementById(`stem-vu-${i}`);
      if (!el) return;
      const audible = anySolo ? s.solo && !s.muted : !s.muted;
      if (!audible) {
        el.style.width = "0%";
      } else {
        const pct = Math.max(14, Math.min(98, Math.round(s.energy * 62 + Math.random() * 40)));
        el.style.width = `${pct}%`;
      }
    });
  }, 95);
}

// Copy CLI Install Command Buttons
document.querySelectorAll(".copy-cli-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cmd = btn.getAttribute("data-copy");
    if (!cmd) return;
    const done = () => {
      const prev = btn.textContent;
      btn.textContent = "✓ Copied";
      btn.classList.add("active");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("active");
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).then(done).catch(() => {});
    }
  });
});

// Safe Unlock Email Request Modal (works on all OSes even without a desktop mail client)
(function initUnlockRequestModal() {
  const modal = document.getElementById("unlockRequestModal");
  if (!modal) return;

  const closeBtn = document.getElementById("closeUnlockModal");
  const badgeEl = document.getElementById("unlockModalBadge");
  const titleEl = document.getElementById("unlockModalTitle");
  const hwidInput = document.getElementById("modalHwidInput");
  const waInput = document.getElementById("modalWaInput");
  const previewEl = document.getElementById("unlockModalPreview");
  const copyBtn = document.getElementById("modalCopyBtn");
  const gmailBtn = document.getElementById("modalGmailBtn");
  const mailtoBtn = document.getElementById("modalMailtoBtn");

  const SUPPORT_EMAIL = "skywalker.co@protonmail.me";
  const PLANS = {
    midi_pro: {
      badge: "TIER 1 • MIDI PRO (MYR 50.00)",
      title: "Request MIDI Pro Key (MYR 50.00)",
      subject: "Request Unlock Code - RM50 MIDI Pro",
      amount: "MYR 50.00",
      tierText: "MIDI Pro (MYR 50.00 — SWK1-STD-...)",
    },
    mp3_pro: {
      badge: "TIER 2 • MP3 PRO (MYR 100.00)",
      title: "Request MP3 Pro Key (MYR 100.00)",
      subject: "Request Unlock Code - RM100 MP3 Pro",
      amount: "MYR 100.00",
      tierText: "MP3 Pro Full Unlock (MYR 100.00 — SWK1-PRO-...)",
    },
    upgrade_topup: {
      badge: "EXISTING MIDI PRO HOLDERS • MYR 50.00 TOP-UP",
      title: "Upgrade to MP3 Pro (MYR 50.00 Top-Up)",
      subject: "Upgrade to MP3 Pro",
      amount: "MYR 50.00 Top-Up",
      tierText: "Upgrade from MIDI Pro (SWK1-STD) to MP3 Pro (SWK1-PRO)",
    },
  };

  let activePlanKey = "midi_pro";

  function updateModalContent() {
    const p = PLANS[activePlanKey] || PLANS.midi_pro;
    const hwid = (hwidInput.value || "").trim().toUpperCase() || "[e.g. SWK-BEBE-4E61]";
    const wa = (waInput.value || "").trim() || "[Enter your WhatsApp number]";
    const body =
      `Hello Sky Walker Consortium,\n\n` +
      `I have completed the ${p.amount} Bank Islam transfer (14247010065307 — Sky Walker Consortium) for SkyBasco — ${p.tierText}.\n\n` +
      `- Hardware ID (HWID): ${hwid}\n` +
      `- WhatsApp Number: ${wa}\n` +
      `- Payment Slip: [Attach Bank Islam receipt]\n\n` +
      `Please send my Unlock Code. Thank you!`;

    const fullText = `To: ${SUPPORT_EMAIL}\nSubject: ${p.subject}\n\n${body}`;
    badgeEl.textContent = p.badge;
    titleEl.textContent = p.title;
    previewEl.textContent = fullText;
    copyBtn.dataset.copyText = fullText;

    gmailBtn.href =
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SUPPORT_EMAIL)}` +
      `&su=${encodeURIComponent(p.subject)}&body=${encodeURIComponent(body)}`;
    mailtoBtn.href =
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(p.subject)}&body=${encodeURIComponent(body)}`;
  }

  document.querySelectorAll(".open-unlock-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePlanKey = btn.getAttribute("data-plan") || "midi_pro";
      updateModalContent();
      modal.hidden = false;
    });
  });

  hwidInput.addEventListener("input", updateModalContent);
  waInput.addEventListener("input", updateModalContent);

  copyBtn.addEventListener("click", () => {
    const text = copyBtn.dataset.copyText || previewEl.textContent || "";
    const done = () => {
      const prev = copyBtn.textContent;
      copyBtn.textContent = "✓ Copied Email Details!";
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
    }
  });

  closeBtn.addEventListener("click", () => {
    modal.hidden = true;
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });
})();

// Live Footer Stats: Real-Time GitHub Releases Downloads + Session-Guarded Visitor Counter
(function initFooterStats() {
  const visitorsEl = document.getElementById("statVisitors");
  const downloadsEl = document.getElementById("statDownloads");
  const breakdownEl = document.getElementById("statDownloadsBreakdown");
  const downloadsPill = document.getElementById("statDownloadsPill");

  const fmt = (n) => Number(n || 0).toLocaleString();

  // 1. Live Page Visitors Counter (CounterAPI — increments once per browser session)
  if (visitorsEl) {
    const VISIT_KEY = "swk_visit_counted_v1";
    const VISIT_CACHE = "swk_visit_count_cache";
    const alreadyCounted = sessionStorage.getItem(VISIT_KEY) === "1";
    const endpoint = alreadyCounted
      ? "https://api.counterapi.dev/v1/skybasco-smartassist-asia/visits/"
      : "https://api.counterapi.dev/v1/skybasco-smartassist-asia/visits/up";

    const cachedVisits = localStorage.getItem(VISIT_CACHE);
    if (cachedVisits) visitorsEl.textContent = fmt(cachedVisits);

    fetch(endpoint)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("counter err"))))
      .then((data) => {
        const count = typeof data.count === "number" ? data.count : Number(data.count || 0);
        if (!alreadyCounted) sessionStorage.setItem(VISIT_KEY, "1");
        localStorage.setItem(VISIT_CACHE, String(count));
        visitorsEl.textContent = fmt(count);
      })
      .catch(() => {
        if (!cachedVisits) visitorsEl.textContent = "1";
      });
  }

  // 2. Real-Time Total Downloads Counter (GitHub Releases API with 5-minute localStorage cache)
  if (downloadsEl) {
    const DL_CACHE_KEY = "swk_gh_downloads_cache_v1";
    const TTL_MS = 5 * 60 * 1000;

    const renderDownloads = (stats) => {
      downloadsEl.textContent = fmt(stats.total);
      const parts = [];
      if (stats.win > 0) parts.push(`Win ${fmt(stats.win)}`);
      if (stats.linux > 0) parts.push(`Linux ${fmt(stats.linux)}`);
      if (stats.other > 0) parts.push(`Other ${fmt(stats.other)}`);
      if (breakdownEl && parts.length > 0) {
        breakdownEl.textContent = `(${parts.join(" • ")})`;
      }
      if (downloadsPill && parts.length > 0) {
        downloadsPill.title = `Total Installer Downloads: ${fmt(stats.total)} — ${parts.join(", ")}`;
      }
    };

    let cached = null;
    try {
      cached = JSON.parse(localStorage.getItem(DL_CACHE_KEY) || "null");
    } catch {}

    if (cached && typeof cached.total === "number") {
      renderDownloads(cached);
      if (Date.now() - cached.ts < TTL_MS) return;
    }

    fetch("https://api.github.com/repos/sky12388/skybasco/releases", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("gh rate limit"))))
      .then((releases) => {
        if (!Array.isArray(releases)) return;
        let total = 0;
        let win = 0;
        let linux = 0;
        let other = 0;
        for (const rel of releases) {
          if (!Array.isArray(rel.assets)) continue;
          for (const asset of rel.assets) {
            const name = String(asset.name || "").toLowerCase();
            const count = Number(asset.download_count || 0);
            if (name.endsWith(".exe") || name.endsWith(".msi")) {
              win += count;
              total += count;
            } else if (name.endsWith(".deb")) {
              linux += count;
              total += count;
            } else if (name.endsWith(".apk") || name.endsWith(".zip")) {
              other += count;
              total += count;
            }
          }
        }
        const stats = { total, win, linux, other, ts: Date.now() };
        try {
          localStorage.setItem(DL_CACHE_KEY, JSON.stringify(stats));
        } catch {}
        renderDownloads(stats);
      })
      .catch(() => {
        if (!cached) downloadsEl.textContent = "0";
      });
  }
})();

// Feature Request & Suggestions — Zero-Backend FormSubmit AJAX Submission
(function initSuggestionForm() {
  const form = document.getElementById("suggestionForm");
  if (!form) return;

  const submitBtn = document.getElementById("sugSubmitBtn");
  const feedbackEl = document.getElementById("sugFeedback");
  const nameInput = document.getElementById("sugName");
  const emailInput = document.getElementById("sugEmail");
  const platformInput = document.getElementById("sugPlatform");
  const typeInput = document.getElementById("sugType");
  const messageInput = document.getElementById("sugMessage");

  function showFeedback(type, text) {
    if (!feedbackEl) return;
    feedbackEl.hidden = false;
    feedbackEl.className = `suggestion-feedback ${type}`;
    feedbackEl.textContent = text;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const honey = form.querySelector('input[name="_honey"]');
    if (honey && honey.value) return;

    const message = (messageInput?.value || "").trim();
    if (!message) {
      showFeedback("error", "Please enter your suggestion or feature idea before sending.");
      messageInput?.focus();
      return;
    }

    const originalHtml = submitBtn ? submitBtn.innerHTML : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = "<span>Sending...</span>";
    }
    if (feedbackEl) feedbackEl.hidden = true;

    try {
      const res = await fetch("https://formsubmit.co/ajax/skywalker.co@protonmail.me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: "SkyBasco Feature Request",
          _template: "table",
          _captcha: "false",
          name: (nameInput?.value || "").trim() || "Anonymous Musician",
          email: (emailInput?.value || "").trim() || "Not provided",
          platform: platformInput?.value || "General / All Platforms",
          request_type: typeInput?.value || "New Stage Feature",
          message,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      showFeedback(
        "success",
        "✓ Thank you! Your suggestion has been sent directly to the SkyBasco dev team."
      );
    } catch {
      showFeedback(
        "error",
        "Could not send right now — please email skywalker.co@protonmail.me directly."
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
      }
    }
  });
})();

// Glowing RGB Music Note Cursor + Top Nav Musical Equalizer Hover
(function initMusicCursorAndNav() {
  const isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NOTES = ["♪", "♫", "♬", "♩"];
  const RGB_COLORS = ["#38bdf8", "#e879f9", "#facc15", "#34d399"];

  function spawnFloatingNote(x, y) {
    if (reducedMotion) return;
    const el = document.createElement("span");
    el.className = "swk-float-note";
    el.textContent = NOTES[Math.floor(Math.random() * NOTES.length)];
    const color = RGB_COLORS[Math.floor(Math.random() * RGB_COLORS.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    el.style.textShadow = `0 0 10px ${color}, 0 0 18px ${color}`;
    el.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 28)}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 860);
  }

  // Inject mini 3-bar RGB equalizer & floating note hover on every top navbar link
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const eq = document.createElement("span");
    eq.className = "nav-eq-bars";
    eq.setAttribute("aria-hidden", "true");
    eq.innerHTML = "<i></i><i></i><i></i>";
    link.appendChild(eq);

    link.addEventListener("mouseenter", () => {
      const rect = link.getBoundingClientRect();
      spawnFloatingNote(Math.round(rect.left + rect.width / 2 - 6), Math.round(rect.top - 2));
    });
  });

  if (!isFinePointer || reducedMotion) return;

  document.body.classList.add("swk-music-cursor");

  const aura = document.createElement("div");
  aura.className = "swk-cursor-aura";
  document.body.appendChild(aura);

  const cursor = document.createElement("div");
  cursor.className = "swk-cursor-note";
  cursor.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/>' +
    "</svg>";
  document.body.appendChild(cursor);

  let mx = -100;
  let my = -100;
  let ax = -100;
  let ay = -100;
  let visible = false;

  const INTERACTIVE_SEL = "a, button, summary, select, [role='button'], .theme-dot";

  window.addEventListener(
    "mousemove",
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (!visible) {
        visible = true;
        ax = mx;
        ay = my;
        cursor.classList.add("visible");
        aura.classList.add("visible");
      }
      const isInteractive = Boolean(e.target && e.target.closest && e.target.closest(INTERACTIVE_SEL));
      cursor.classList.toggle("hovering", isInteractive);
      aura.classList.toggle("hovering", isInteractive);
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    visible = false;
    cursor.classList.remove("visible");
    aura.classList.remove("visible");
  });

  window.addEventListener("mousedown", (e) => {
    cursor.classList.add("clicking");
    spawnFloatingNote(e.clientX, e.clientY - 6);
  });

  window.addEventListener("mouseup", () => {
    cursor.classList.remove("clicking");
  });

  function animateAura() {
    ax += (mx - ax) * 0.22;
    ay += (my - ay) * 0.22;
    aura.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
    requestAnimationFrame(animateAura);
  }
  requestAnimationFrame(animateAura);
})();
