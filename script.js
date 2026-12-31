const scene = document.getElementById("scene");
const petalLayer = document.getElementById("petals");
const starsLayer = document.getElementById("stars");
const wish = document.getElementById("wish");
const wishButton = document.getElementById("wishButton");
const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");
const muteButton = document.getElementById("muteButton");
const musicWidget = document.getElementById("musicWidget");
const photoFrame = document.getElementById("photoFrame");
const heart = document.getElementById("heart");
const balloonLeft = document.getElementById("balloonLeft");
const balloonLeft2 = document.getElementById("balloonLeft2");
const balloonRight = document.getElementById("balloonRight");
const cake = document.getElementById("cake");
const blowHint = document.getElementById("blowHint");
const activateSensorBtn = document.getElementById("activateSensorBtn");
const micMeter = document.getElementById("micMeter");
const micLevel = document.getElementById("micLevel");

/* ============ MUSIK ============ */
async function playMusic() {
  try {
    await music.play();
    musicButton.textContent = "♫ Pause music";
  } catch {
    musicButton.textContent = "♫ Play music";
  }
}
musicButton.addEventListener("click", async (e) => {
  e.stopPropagation();
  if (music.paused) await playMusic();
  else { music.pause(); musicButton.textContent = "♫ Play music"; }
});
muteButton.addEventListener("click", (e) => {
  e.stopPropagation();
  music.muted = !music.muted;
  muteButton.textContent = music.muted ? "🔇" : "🔊";
});

/* ============ DRAGGABLE MUSIC WIDGET ============ */
(function makeDraggable(el) {
  let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
  const saved = localStorage.getItem("rika_music_pos");
  if (saved) {
    try { const { left, top } = JSON.parse(saved); clamp(left, top); } catch {}
  }
  function clamp(left, top) {
    const w = el.offsetWidth, h = el.offsetHeight;
    const maxL = window.innerWidth - w - 8, maxT = window.innerHeight - h - 8;
    el.style.left = Math.min(Math.max(8, left), Math.max(8, maxL)) + "px";
    el.style.top  = Math.min(Math.max(8, top), Math.max(8, maxT)) + "px";
    el.style.right = "auto"; el.style.bottom = "auto";
  }
  function getPoint(e) {
    if (e.touches?.[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches?.[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  }
  function onDown(e) {
    if (e.target.closest("button")) return;
    dragging = true;
    const p = getPoint(e);
    startX = p.x; startY = p.y;
    const r = el.getBoundingClientRect();
    origLeft = r.left; origTop = r.top;
    el.classList.add("dragging");
    el.style.left = origLeft + "px";
    el.style.top = origTop + "px";
    el.style.right = "auto"; el.style.bottom = "auto";
    e.preventDefault();
  }
  function onMove(e) {
    if (!dragging) return;
    const p = getPoint(e);
    clamp(origLeft + p.x - startX, origTop + p.y - startY);
    e.preventDefault();
  }
  function onUp() {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("dragging");
    const r = el.getBoundingClientRect();
    localStorage.setItem("rika_music_pos", JSON.stringify({ left: r.left, top: r.top }));
  }
  el.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  el.addEventListener("touchstart", onDown, { passive: false });
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onUp);
  window.addEventListener("touchcancel", onUp);
  window.addEventListener("resize", () => {
    const r = el.getBoundingClientRect(); clamp(r.left, r.top);
  });
})(musicWidget);

/* ============ KELOPAK & BINTANG ============ */
function addFallingPetals(count = 34) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "falling";
    const size = 6 + Math.random() * 9;
    p.style.left = `${Math.random() * 100}%`;
    p.style.setProperty("--s", `${size}px`);
    p.style.setProperty("--d", `${9 + Math.random() * 13}s`);
    p.style.setProperty("--delay", `${-Math.random() * 20}s`);
    p.style.setProperty("--drift", `${-100 + Math.random() * 200}px`);
    p.style.setProperty("--spin", `${180 + Math.random() * 720}deg`);
    p.style.setProperty("--o", `${.3 + Math.random() * .5}`);
    petalLayer.appendChild(p);
  }
}
function addStars(count = 70) {
  for (let i = 0; i < count; i++) {
    const s = document.createElement("i");
    s.className = "sparkle";
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.setProperty("--t", `${1.5 + Math.random() * 3}s`);
    s.style.animationDelay = `${Math.random() * 3}s`;
    starsLayer.appendChild(s);
  }
}
addFallingPetals();
addStars();

/* ============ EFEK KLIK ============ */
function createRipple(x, y) {
  const r = document.createElement("span");
  r.className = "ripple";
  r.style.left = x + "px";
  r.style.top = y + "px";
  scene.appendChild(r);
  setTimeout(() => r.remove(), 900);
}
function createBurst(x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "burst-petal";
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 90;
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.setProperty("--tx", Math.cos(angle) * dist + "px");
    p.style.setProperty("--ty", Math.sin(angle) * dist + "px");
    p.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
    scene.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }
}
function createConfetti(x, y, count = 24) {
  const colors = ["#ff7aa2", "#ffb6d9", "#ffe4f0", "#ffd166", "#c2306b", "#fff"];
  for (let i = 0; i < count; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.style.left = x + "px";
    c.style.top = y + "px";
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    const angle = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.2;
    const dist = 120 + Math.random() * 160;
    c.style.setProperty("--tx", Math.cos(angle) * dist + "px");
    c.style.setProperty("--ty", Math.sin(angle) * dist + 120 + "px");
    c.style.setProperty("--rot", Math.random() * 900 - 450 + "deg");
    scene.appendChild(c);
    setTimeout(() => c.remove(), 1700);
  }
}

/* ============ SUARA POP & WHOOSH ============ */
let audioCtx = null;
function ensureAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function playPopSound() {
  try {
    const ctx = ensureAudioCtx();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(600, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + .18);
    g.gain.setValueAtTime(.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .22);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + .24);
  } catch {}
}
function playWhooshSound() {
  try {
    const ctx = ensureAudioCtx();
    const bufferSize = ctx.sampleRate * 0.6;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 500;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  } catch {}
}

/* ============ DETEKSI TIUPAN & GOYANGAN (DIPERBAIKI) ============ */
let sensorActive = false;
let micStream = null;
let micAnalyser = null;
let micDataTime = null;
let micDataFreq = null;
let baselineVolume = 0;
let calibrating = true;
let calibrateStart = 0;
let candleOff = false;

const BLOW_RATIO = 2.2;       // suara harus 2.2x lebih kuat dari baseline
const BLOW_ABS_MIN = 25;      // minimal absolut agar tidak salah trigger
let lastExtinguish = 0;

async function activateSensors() {
  if (sensorActive) return;
  try {
    // 1) Minta izin mikrofon
    if (navigator.mediaDevices?.getUserMedia) {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      const ctx = ensureAudioCtx();
      const src = ctx.createMediaStreamSource(micStream);
      micAnalyser = ctx.createAnalyser();
      micAnalyser.fftSize = 1024;
      micAnalyser.smoothingTimeConstant = 0.3;
      src.connect(micAnalyser);
      micDataTime = new Uint8Array(micAnalyser.fftSize);
      micDataFreq = new Uint8Array(micAnalyser.frequencyBinCount);
      calibrating = true;
      calibrateStart = performance.now();
      micMeter.classList.add("show");
      monitorMic();
    }

    // 2) Minta izin gerak (iOS butuh gesture)
    if (window.DeviceMotionEvent) {
      if (typeof DeviceMotionEvent.requestPermission === "function") {
        try {
          const perm = await DeviceMotionEvent.requestPermission();
          if (perm === "granted") {
            window.addEventListener("devicemotion", onMotion);
          }
        } catch (err) {
          console.warn("Izin gyro ditolak", err);
        }
      } else {
        window.addEventListener("devicemotion", onMotion);
      }
    }

    sensorActive = true;
    activateSensorBtn.classList.add("active");
    activateSensorBtn.textContent = "💨 Sensor Aktif — Tiup / Goyang!";
    blowHint.textContent = "Tiup layar atau goyangkan HP-mu untuk memadamkan lilin 🎂";
  } catch (err) {
    console.warn("Sensor error:", err);
    blowHint.textContent = "Izin mikrofon ditolak. Klik kue untuk padamkan manual.";
  }
}

function monitorMic() {
  if (!micAnalyser) return;
  micAnalyser.getByteTimeDomainData(micDataTime);
  micAnalyser.getByteFrequencyData(micDataFreq);

  // RMS (volume keseluruhan) dari time-domain
  let sumSq = 0;
  for (let i = 0; i < micDataTime.length; i++) {
    const v = (micDataTime[i] - 128) / 128;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / micDataTime.length) * 100;

  // Energi frekuensi hembusan (low-mid range)
  let lowMid = 0;
  for (let i = 2; i < 16; i++) lowMid += micDataFreq[i];
  lowMid = lowMid / 14;

  // Update meter
  micLevel.style.width = Math.min(100, rms * 1.6) + "%";

  // Kalibrasi baseline 800ms pertama
  const now = performance.now();
  if (calibrating) {
    baselineVolume = Math.max(baselineVolume * 0.8 + rms * 0.2, 4);
    if (now - calibrateStart > 800) calibrating = false;
    requestAnimationFrame(monitorMic);
    return;
  }

  // Deteksi tiupan: RMS naik signifikan & ada energi frekuensi
  const isBlowing =
    rms > Math.max(BLOW_ABS_MIN, baselineVolume * BLOW_RATIO) &&
    lowMid > 25 &&
    now - lastExtinguish > 1200 &&
    !candleOff;

  if (isBlowing) {
    lastExtinguish = now;
    extinguishCandle("tiup");
  }

  // Update baseline adaptif saat tenang
  if (rms < baselineVolume * 1.4) {
    baselineVolume = baselineVolume * 0.97 + rms * 0.03;
  }

  requestAnimationFrame(monitorMic);
}

/* Goyangan */
let shakeLast = 0;
function onMotion(e) {
  if (!sensorActive) return;
  const acc = e.accelerationIncludingGravity || e.acceleration;
  if (!acc) return;
  const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
  const now = Date.now();
  // Ambang lebih rendah (18) supaya lebih responsif + cooldown 1.2s
  if (mag > 18 && now - shakeLast > 1200) {
    shakeLast = now;
    extinguishCandle("goyang");
  }
}

/* ============ PADAMKAN LILIN ============ */
function extinguishCandle(reason) {
  if (candleOff) return;
  candleOff = true;
  cake.classList.add("lit-off");
  playWhooshSound();

  const r = cake.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top;
  createBurst(cx, cy, 20);
  createConfetti(cx, cy, 40);
  addFallingPetals(20);

  wish.textContent =
    reason === "tiup" ? "Tiupanmu keren! Lilin padam 🎉 Semoga semua keinginanmu terkabul!"
    : reason === "goyang" ? "Goyangan berhasil! Lilin padam 🎉 Semoga bahagiamu selalu!"
    : "Lilin padam 🎉 Semoga keinginanmu terkabul!";
  wish.classList.add("show");
  setTimeout(() => wish.classList.remove("show"), 6000);
}

activateSensorBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  activateSensors();
});

cake.addEventListener("click", (e) => {
  e.stopPropagation();
  if (candleOff) {
    candleOff = false;
    cake.classList.remove("lit-off");
    wish.textContent = "Lilin menyala lagi. Tiup atau goyangkan HP! 💨";
    wish.classList.add("show");
    setTimeout(() => wish.classList.remove("show"), 3000);
  } else {
    extinguishCandle("manual");
  }
});

/* ============ INTERAKSI LAIN ============ */
scene.addEventListener("click", (e) => {
  if (e.target.closest("button, .photo-frame, .heart, .balloon, .cake, .music-widget, .blow-controls")) return;
  const r = scene.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  createRipple(x, y);
  createBurst(x, y, 8);
  if (Math.random() > .75) createConfetti(x, y, 10);
});

photoFrame.addEventListener("click", (e) => {
  e.stopPropagation();
  photoFrame.classList.toggle("zoom");
  const r = photoFrame.getBoundingClientRect();
  createBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
  addFallingPetals(10);
});

heart.addEventListener("click", (e) => {
  e.stopPropagation();
  heart.classList.remove("burst");
  void heart.offsetWidth;
  heart.classList.add("burst");
  const r = heart.getBoundingClientRect();
  createBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
});

function popBalloon(b) {
  b.classList.remove("pop");
  void b.offsetWidth;
  b.classList.add("pop");
  playPopSound();
  const r = b.getBoundingClientRect();
  createBurst(r.left + r.width / 2, r.top + r.height * .35, 12);
  createConfetti(r.left + r.width / 2, r.top + r.height * .35, 14);
  setTimeout(() => b.classList.remove("pop"), 550);
}
[balloonLeft, balloonLeft2, balloonRight].forEach((b) => {
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    popBalloon(b);
  });
});

wishButton.addEventListener("click", (e) => {
  e.stopPropagation();
  wish.textContent = "Semoga panjang umur, sehat selalu, dan bahagia. 🌷";
  wish.classList.add("show");
  wishButton.textContent = "A wish for you 💗";
  addFallingPetals(16);
  const r = wishButton.getBoundingClientRect();
  createBurst(r.left + r.width / 2, r.top, 12);
  createConfetti(r.left + r.width / 2, r.top, 24);
  if (music.paused) playMusic();
  setTimeout(() => wish.classList.remove("show"), 4500);
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (music.paused) playMusic(); else music.pause();
  }
  if (e.key.toLowerCase() === "w") wishButton.click();
});