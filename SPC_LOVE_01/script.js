
const fondo = document.getElementById("fondoCorazones");
const boton = document.getElementById("botonSorpresa");
const mensaje = document.getElementById("mensaje");

// Crear corazones flotantes
function crearCorazon() {
    const corazon = document.createElement("span");

    corazon.classList.add("particula");
    corazon.textContent = "♥";

    corazon.style.left = Math.random() * 100 + "%";
    corazon.style.fontSize = (12 + Math.random() * 22) + "px";
    corazon.style.animationDuration = (5 + Math.random() * 5) + "s";

    fondo.appendChild(corazon);

    setTimeout(() => {
        corazon.remove();
    }, 10000);
}

// Movimiento continuo
setInterval(crearCorazon, 500);

// Acción del botón
boton.addEventListener("click", () => {
    mensaje.classList.add("mostrar");

    boton.textContent = "¡Una sorpresa para ti! ❤️";

    // Lluvia de corazones
    for (let i = 0; i < 25; i++) {
        setTimeout(crearCorazon, i * 80);
    }
});
