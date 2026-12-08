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
