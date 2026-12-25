
/* ==========================================
   SPC CHRISTMAS
   LUXURY CHRISTMAS INSTRUMENTAL
========================================== */

// 1. VARIABLES DEL MOTOR MUSICAL
let ctx = null;
let master = null;
let playing = false;
let starting = false;
let timer = null;
let noteIndex = 0;

// 2. MOTOR MUSICAL ORIGINAL
// Aquí conservaremos las funciones que generan
// los instrumentos, sonidos y notas.

// 3. REPRODUCCIÓN
// Aquí irá beginPlayback().

// 4. INICIO DE LA MÚSICA
// Aquí irá startMusic().

// 5. CONTROL DEL BOTÓN
const musicButton = document.getElementById("musicButton");

if (musicButton) {
  musicButton.addEventListener("click", async () => {
    try {
      if (ctx && ctx.state === "running" && playing) {
        await ctx.suspend();

        musicButton.classList.remove("is-playing");
        musicButton.textContent = "♫";
        return;
      }

      if (ctx && ctx.state === "suspended" && playing) {
        await ctx.resume();

        musicButton.classList.add("is-playing");
        musicButton.textContent = "Ⅱ";
        return;
      }

      await startMusic();

      if (ctx && ctx.state === "running" && playing) {
        musicButton.classList.add("is-playing");
        musicButton.textContent = "Ⅱ";
      }
    } catch (error) {
      console.error("Error al controlar la música:", error);
    }
  });
}
