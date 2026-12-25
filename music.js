
// ==========================================
// SPC CHRISTMAS - INICIO AUTOMÁTICO
// ==========================================

let audioUnlocked = false;

async function startMusic() {
  if (playing || starting) return;

  starting = true;

  try {
    initialize();

    if (!ctx) return;

    await ctx.resume();

    if (ctx.state === "running") {
      audioUnlocked = true;
      beginPlayback();

      // Ya no necesitamos escuchar más interacciones.
      document.removeEventListener("pointerdown", unlockMusic, true);
      document.removeEventListener("keydown", unlockMusic, true);
    }
  } catch (error) {
    console.warn("El navegador todavía no permite reproducir audio:", error);
  } finally {
    starting = false;
  }
}

// Primer clic o toque en cualquier parte.
function unlockMusic() {
  startMusic();
}

// Intentar al cargar la página.
if (document.readyState === "complete") {
  startMusic();
} else {
  window.addEventListener("load", startMusic, { once: true });
}

// Si el navegador bloquea el autoplay,
// esperar la primera interacción.
document.addEventListener("pointerdown", unlockMusic, true);
document.addEventListener("keydown", unlockMusic, true);

// Reintentar si se regresa a la pestaña.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !playing) {
    startMusic();
  }
});
// ==========================================
// SINCRONIZAR MÚSICA CON EL ÁRBOL
// ==========================================

window.addEventListener("spc-tree-start", () => {
  startMusic();
});

// Comprobar si el árbol comenzó antes de cargar este archivo.
if (window.spcTreeAnimationStarted) {
  startMusic();
}