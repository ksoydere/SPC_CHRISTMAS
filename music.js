
/* ==========================================
   SPC CHRISTMAS
   WE WISH YOU A MERRY CHRISTMAS
   Arreglo instrumental navideño
========================================== */

const musicButton = document.getElementById("musicButton");

let ctx = null;
let master = null;
let playing = false;
let timer = null;
let noteIndex = 0;
let nextTime = 0;

const BPM = 112;
const BEAT = 60 / BPM;

// Notas MIDI
const melody = [
  // We wish you a Merry Christmas
  [67,1], [72,1], [72,0.5], [74,0.5],
  [72,0.5], [71,0.5], [69,1],
  [69,1], [69,1], [74,1],
  [74,0.5], [76,0.5], [74,0.5],
  [72,0.5], [71,0.5], [71,0.5],
  [71,0.5], [72,1], [71,1], [69,1],

  // Good tidings we bring
  [72,1], [72,1], [74,1],
  [72,1], [71,1], [69,1],
  [69,1], [69,1], [69,1],
  [76,1], [76,1], [77,1],
  [76,1], [74,1], [72,1],

  // We wish you a Merry Christmas
  [67,1], [67,1], [72,1],
  [74,1], [72,0.5], [71,0.5],
  [69,1], [69,1], [69,1],
  [76,1], [76,1], [77,1],
  [76,1], [74,1], [72,1],

  // And a Happy New Year
  [67,1], [67,1], [69,1],
  [72,1], [69,1], [71,1],
  [72,2]
];

// Armonías
const chords = [
  [60,64,67],
  [55,59,62],
  [57,60,64],
  [67,71,74],
  [65,69,72],
  [60,64,67]
];

function freq(n) {
  return 440 * Math.pow(2, (n - 69) / 12);
}

function initialize() {
  if (ctx) return;

  const AudioClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioClass) return;

  ctx = new AudioClass();

  master = ctx.createGain();
  master.gain.value = 0.55;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -22;
  compressor.ratio.value = 3;

  master.connect(compressor);
  compressor.connect(ctx.destination);
}

function bell(note, time, volume = 0.12, duration = 1) {
  const f = freq(note);

  [1, 2, 3.01].forEach((ratio, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(f * ratio, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(
      volume / (i + 1), time + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001, time + duration
    );

    osc.connect(gain);
    gain.connect(master);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  });
}

function piano(note, time, volume = 0.055) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq(note), time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.48);

  osc.connect(gain);
  gain.connect(master);

  osc.start(time);
  osc.stop(time + 0.5);
}

function strings(note, time, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(freq(note), time);

  filter.type = "lowpass";
  filter.frequency.value = 1000;

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.018, time + 0.35);
  gain.gain.setValueAtTime(0.018, time + duration - 0.25);
  gain.gain.linearRampToValueAtTime(0.0001, time + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);

  osc.start(time);
  osc.stop(time + duration + 0.05);
}

function sleigh(time) {
  const size = Math.floor(ctx.sampleRate * 0.1);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < size; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  }

  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  source.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.value = 6500;

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.035, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.1);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);

  source.start(time);
}

function playNote(index, time) {
  const [note, length] = melody[index];

  // Campana principal
  bell(note, time, 0.13, 0.9);

  // Piano acompañante
  piano(note - 12, time, 0.065);

  // Campanitas agudas de adorno
  if (index % 4 === 0) {
    bell(note + 12, time + 0.08, 0.035, 1.1);
  }

  // Cascabeles
  sleigh(time);

  // Acordes de acompañamiento
  if (index % 4 === 0) {
    const chord = chords[Math.floor(index / 8) % chords.length];

    chord.forEach((n, i) => {
      piano(n, time + i * 0.025, 0.035);
      strings(n, time, BEAT * 3.8);
    });
  }

  return BEAT * length;
}

function scheduler() {
  if (!playing || !ctx) return;

  while (nextTime < ctx.currentTime + 0.3) {
    const duration = playNote(noteIndex, nextTime);

    nextTime += duration;
    noteIndex = (noteIndex + 1) % melody.length;
  }
}

async function startMusic() {
  initialize();
  if (!ctx || playing) return;

  try {
    await ctx.resume();

    playing = true;
    noteIndex = 0;
    nextTime = ctx.currentTime + 0.1;

    timer = setInterval(scheduler, 70);

    if (musicButton) {
      musicButton.textContent = "Ⅱ PAUSAR MÚSICA";
      musicButton.classList.add("music-playing");
    }
  } catch (error) {
    console.error("Error de audio:", error);
  }
}

function stopMusic() {
  playing = false;
  clearInterval(timer);
  timer = null;

  if (musicButton) {
    musicButton.textContent = "♫ ACTIVAR MÚSICA";
    musicButton.classList.remove("music-playing");
  }
}

if (musicButton) {
  musicButton.addEventListener("click", () => {
    if (playing) stopMusic();
    else startMusic();
  });
}

// Intento de reproducción automática
window.addEventListener("load", startMusic);

// Activación tras interacción si el navegador bloquea autoplay
function unlock(event) {
  if (event.target.closest("#musicButton")) return;

  if (!playing) startMusic();

  document.removeEventListener("pointerdown", unlock);
  document.removeEventListener("keydown", unlock);
}

document.addEventListener("pointerdown", unlock);
document.addEventListener("keydown", unlock);
