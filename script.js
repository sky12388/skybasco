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
