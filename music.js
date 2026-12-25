// ==========================================
// SPC CHRISTMAS - CONTROL DEL BOTÓN DE MÚSICA
// ==========================================

const musicButton = document.getElementById("musicButton");

if (musicButton) {
  musicButton.addEventListener("click", async () => {

    // Si la música está sonando, pausarla.
    if (ctx && ctx.state === "running" && playing) {
      await ctx.suspend();

      musicButton.classList.remove("is-playing");
      musicButton.textContent = "♫";
      return;
    }

    // Si está pausada, continuar.
    if (ctx && ctx.state === "suspended" && playing) {
      await ctx.resume();

      musicButton.classList.add("is-playing");
      musicButton.textContent = "Ⅱ";
      return;
    }

    // Si todavía no comenzó, iniciarla.
    await startMusic();

    if (ctx && ctx.state === "running" && playing) {
      musicButton.classList.add("is-playing");
      musicButton.textContent = "Ⅱ";
    }
  });
}