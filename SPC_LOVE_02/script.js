
const button = document.getElementById("surpriseBtn");
const letter = document.getElementById("letter");
const particles = document.getElementById("particles");

let opened = false;

// Crear partículas luminosas
function createParticle() {
  const particle = document.createElement("span");

  particle.className = "particle";
  particle.textContent = Math.random() > 0.45 ? "✦" : "♥";

  particle.style.left = Math.random() * 100 + "%";
  particle.style.fontSize = (7 + Math.random() * 13) + "px";
  particle.style.animationDuration = (5 + Math.random() * 6) + "s";

  particles.appendChild(particle);

  setTimeout(() => {
    particle.remove();
  }, 11000);
}

// Movimiento ambiental
setInterval(createParticle, 550);

// Botón de sorpresa
button.addEventListener("click", () => {
  opened = !opened;

  if (opened) {
    letter.classList.add("show");

    button.querySelector("span:first-child").textContent =
      "CERRAR MENSAJE";

    button.querySelector(".arrow").textContent = "♥";

    for (let i = 0; i < 30; i++) {
      setTimeout(createParticle, i * 70);
    }

    setTimeout(() => {
      letter.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 250);

  } else {
    letter.classList.remove("show");

    button.querySelector("span:first-child").textContent =
      "DESCUBRIR MI MENSAJE";

    button.querySelector(".arrow").textContent = "↗";
  }
});
