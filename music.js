
/* ==========================================
   SPC CHRISTMAS
   LUXURY CHRISTMAS INSTRUMENTAL
   ORIGINAL WEB AUDIO ENGINE
   PLAY / PAUSE / RESUME
========================================== */

let ctx = null;
let master = null;
let playing = false;
let starting = false;
let timer = null;
let noteIndex = 0;

const BPM = 104;
const BEAT = 60 / BPM;

// Melodía instrumental original.
const melody = [
  76, 79, 81, 79, 76, 72, 74, 76,
  79, 81, 84, 81, 79, 76, 74, 72,
  76, 79, 84, 83, 81, 79, 76, 74,
  72, 74, 76, 79, 76, 74, 72, 67,

  76, 79, 81, 84, 83, 81, 79, 76,
  79, 81, 84, 88, 86, 84, 81, 79,
  84, 83, 81, 79, 76, 79, 81, 76,
  72, 76, 79, 76, 74, 72, 67, 72
];

const chords = [
  [48, 55, 60],
  [45, 52, 57],
  [41, 48, 53],
  [43, 50, 55],
  [48, 55, 60],
  [45, 52, 57],
  [43, 50, 55],
  [48, 55, 60]
];

function initialize() {
  if (ctx) return;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("Este navegador no soporta Web Audio.");
  }

  ctx = new AudioContextClass();

  master = ctx.createGain();
  master.gain.value = 0.30;
  master.connect(ctx.destination);
}

function playTone(midi, duration, volume, type = "sine") {
  if (!ctx || !master) return;

  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();

  const frequency = 440 * Math.pow(2, (midi - 69) / 12);

  oscillator.type = type;
  oscillator.frequency.value = frequency;

  const now = ctx.currentTime;

  envelope.gain.setValueAtTime(0.001, now);
  envelope.gain.exponentialRampToValueAtTime(
    volume,
    now + 0.04
  );
  envelope.gain.exponentialRampToValueAtTime(
    0.001,
    now + duration
  );

  oscillator.connect(envelope);
  envelope.connect(master);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.05);
}

function playMelodyNote(index) {
  const note = melody[index];

  // Melodía principal.
  playTone(note, BEAT * 0.88, 0.19, "triangle");

  // Armonía suave.
  playTone(note - 12, BEAT * 0.75, 0.055, "sine");

  // Acompañamiento cada cuatro notas.
  if (index % 4 === 0) {
    const chord = chords[Math.floor(index / 4) % chords.length];

    chord.forEach((midi, i) => {
      setTimeout(() => {
        if (playing && ctx && ctx.state === "running") {
          playTone(midi, BEAT * 2.8, 0.035, "sine");
        }
      }, i * 45);
    });
  }
}

function beginPlayback() {
  if (!playing || !ctx || ctx.state !== "running") return;

  clearTimeout(timer);

  playMelodyNote(noteIndex);

  noteIndex = (noteIndex + 1) % melody.length;

  timer = setTimeout(() => {
    beginPlayback();
  }, BEAT * 1000);
}

async function startMusic() {
  if (starting || (playing && ctx?.state === "running")) return;

  starting = true;

  try {
    initialize();

    await ctx.resume();

    if (ctx.state === "running") {
      playing = true;
      beginPlayback();
      updateMusicButton();
    }
  } catch (error) {
    console.warn("No se pudo iniciar la música:", error);
  } finally {
    starting = false;
  }
}

async function pauseMusic() {
  if (!ctx || !playing) return;

  clearTimeout(timer);
  timer = null;

  await ctx.suspend();

  updateMusicButton();
}

async function resumeMusic() {
  if (!ctx || !playing) return;

  await ctx.resume();

  if (ctx.state === "running") {
    beginPlayback();
    updateMusicButton();
  }
}

function updateMusicButton() {
  const button = document.getElementById("musicButton");

  if (!button) return;

  const active = playing && ctx?.state === "running";

  button.classList.toggle("is-playing", active);

  button.textContent = active
    ? "Ⅱ  PAUSAR MÚSICA"
    : "♫  ACTIVAR MÚSICA";
}

// Control del botón.
const musicButton = document.getElementById("musicButton");

if (musicButton) {
  musicButton.addEventListener("click", async () => {
    try {
      if (playing && ctx?.state === "running") {
        await pauseMusic();
      } else if (playing && ctx?.state === "suspended") {
        await resumeMusic();
      } else {
        await startMusic();
      }
    } catch (error) {
      console.error("Error en el botón de música:", error);
    }
  });
}

// Intentar reproducción automática.
window.addEventListener("load", () => {
  startMusic();
}, { once: true });

// Si Chrome bloquea el inicio automático,
// comenzar al interactuar con otra parte de la página.
document.addEventListener("pointerdown", (event) => {
  if (event.target.closest("#musicButton")) return;

  if (!playing) {
    startMusic();
  }
});

document.addEventListener("keydown", () => {
  if (!playing) {
    startMusic();
  }
});
