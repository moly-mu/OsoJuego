/**
 * =====================================
 * oso JUMP MOBILE
 * =====================================
 * Caso práctico 1:
 * - keydown / keyup / touchstart / touchend
 * - gravedad y salto
 * - doble salto bloqueado con console.warn
 * - movimiento horizontal
 * Caso práctico 2:
 * - mouseover → console.log
 * - dblclick → romper bloque y liberar ítem
 * - inventario con console.table
 * - fallo de imagen con console.error
 * =====================================
 */

/* =====================================
   ELEMENTOS DEL DOM
===================================== */

const oso     = document.getElementById("oso");
const startBtn  = document.getElementById("startBtn");
const fpsElement = document.getElementById("fps");
const bloqueSorpresa = document.getElementById("bloquesorpresa");
const itemLiberado   = document.getElementById("item-liberado");

/* =====================================
   VALIDACIONES
===================================== */

if (!oso) {
    console.error("Error: No se encontró el elemento oso");
}

oso.addEventListener("error", () => {
    console.warn("Advertencia: No se encontró la imagen del personaje");
});

/* =====================================
   VARIABLES DEL JUEGO
===================================== */

let gameStarted = false;

// Posición Y (salto)
let positionY = 0;
let velocityY = 0;
let isJumping = false;

// Posición X (movimiento horizontal)
let positionX = 80;
let movingLeft  = false;
let movingRight = false;
const speedX = 5;

const gravity    = 0.7;
const jumpForce  = 16;
const groundHeight = 120;

/* =====================================
   FPS
===================================== */

let frames   = 0;
let lastTime = performance.now();

function calculateFPS() {

    frames++;

    const now = performance.now();

    if (now - lastTime >= 1000) {

        fpsElement.textContent = `FPS: ${frames}`;

        frames   = 0;
        lastTime = now;
    }
}

/* =====================================
   SALTO (Caso 1 - Req 2 y 3)
===================================== */

function startJump() {

    if (!gameStarted) return;

    if (isJumping) {

        // Req 3: console.warn para doble salto
        console.warn(
            "Advertencia: Doble salto no permitido en este nivel"
        );

        return;
    }

    console.log("Salto ejecutado");

    velocityY = jumpForce;
    isJumping = true;
}

function endJump() {

    if (!gameStarted) return;

    if (velocityY > 0) {
        velocityY *= 0.5;
    }
}

/* =====================================
   BOTÓN INICIO
===================================== */

startBtn.addEventListener("click", () => {

    console.log("Juego iniciado");

    gameStarted = true;

    startBtn.style.display = "none";
});

/* =====================================
   KEYDOWN — espacio + flechas
===================================== */

document.addEventListener("keydown", (event) => {

    if (event.code === "Space") {
        event.preventDefault();
        startJump();
    }

    if (event.code === "ArrowLeft")  movingLeft  = true;
    if (event.code === "ArrowRight") movingRight = true;
});

/* =====================================
   KEYUP — espacio + flechas
===================================== */

document.addEventListener("keyup", (event) => {

    if (event.code === "Space")      endJump();
    if (event.code === "ArrowLeft")  movingLeft  = false;
    if (event.code === "ArrowRight") movingRight = false;
});

/* =====================================
   TOUCH
===================================== */

document.addEventListener(
    "touchstart",
    (event) => {
        event.preventDefault();
        startJump();
    },
    { passive: false }
);

document.addEventListener("touchend", () => {
    endJump();
});

/* =====================================
   GAME LOOP
===================================== */

function update() {

    calculateFPS();

    if (gameStarted) {

        // — Salto / gravedad —
        if (isJumping) {

            positionY += velocityY;
            velocityY -= gravity;

            if (positionY <= 0) {
                positionY = 0;
                velocityY = 0;
                isJumping = false;
            }
        }

        oso.style.bottom = `${groundHeight + positionY}px`;

        // — Movimiento horizontal —
        const gameWidth  = document.getElementById("game").offsetWidth;
        const osoWidth = oso.offsetWidth;

        if (movingLeft)  positionX = Math.max(0, positionX - speedX);
        if (movingRight) positionX = Math.min(gameWidth - osoWidth, positionX + speedX);

        oso.style.left = `${positionX}px`;

        // Voltear sprite según dirección
        if (movingLeft)       oso.style.transform = "scaleX(-1)";
        else if (movingRight) oso.style.transform = "scaleX(1)";
    }

    requestAnimationFrame(update);
}

update();

/* =====================================================
   CASO PRÁCTICO 2: BLOQUE SORPRESA
===================================================== */

/* ————————————————————————————
   IMÁGENES EMBEBIDAS EN BASE64
   Se generan como SVG para no depender
   de archivos externos. Así el ítem
   siempre puede mostrarse correctamente.
   El Champiñón tiene su src deliberadamente
   vacío para simular el fallo de carga.
———————————————————————————— */

// Flor de Fuego — imagen real (guardar en assets/flor_fuego.png)
const imgFlor = "./assets/flor_fuego.png";

// Estrella — imagen real (guardar en assets/estrella.png)
const imgEstrella = "./assets/estrella.png";

/* ————————————————————————————
   INVENTARIO DE oso
———————————————————————————— */

const inventario = [];

/* ————————————————————————————
   CATÁLOGO DE POWER-UPS
   - Champiñón: imagen vacía → simula
     archivo corrupto/no encontrado.
   - Flor y Estrella: SVG embebido →
     cargan correctamente.
———————————————————————————— */

const powerUps = [
    {
        nombre: "Champiñón",
        tipo:   "power-up",
        efecto: "Crece x2",
        imagen: ""                          // ← vacío: simula imagen corrupta
    },
    {
        nombre: "Flor de Fuego",
        tipo:   "power-up",
        efecto: "Lanza bolas de fuego",
        imagen: imgFlor
    },
    {
        nombre: "Estrella",
        tipo:   "power-up",
        efecto: "Invencibilidad temporal",
        imagen: imgEstrella
    }
];

/* ————————————————————————————
   FUNCIÓN: cargarImagen
   Si la imagen no existe o está vacía,
   lanza console.error (Req 4).
   Si existe, la muestra en el escenario.
———————————————————————————— */

function cargarImagen(item) {

    // Si no hay src, es imagen corrupta/no encontrada
    if (!item.imagen) {

        console.error(
            "¡Fallo crítico! Imagen del Champiñón no encontrada"
        );

        itemLiberado.style.display = "none";
        return;
    }

    // Imagen disponible: mostrarla flotando sobre el bloque
    itemLiberado.src   = item.imagen;
    itemLiberado.alt   = item.nombre;
    itemLiberado.style.display = "block";

    // Animación flotante: sube y desaparece
    itemLiberado.style.opacity    = "1";
    itemLiberado.style.transition = "none";
    itemLiberado.style.bottom     = "360px";

    setTimeout(() => {
        itemLiberado.style.transition = "bottom 0.6s ease, opacity 0.6s ease";
        itemLiberado.style.bottom     = "420px";
        itemLiberado.style.opacity    = "0";
    }, 50);
}

/* ————————————————————————————
   REQUERIMIENTO 1
   mouseover → "Bloque detectado"
———————————————————————————— */

bloqueSorpresa.addEventListener("mouseover", () => {

    console.log("Bloque detectado");
});

/* ————————————————————————————
   REQUERIMIENTO 2, 3 y 4
   dblclick → romper bloque,
   liberar ítem, inventario, error
———————————————————————————— */

bloqueSorpresa.addEventListener("dblclick", () => {

    if (bloqueSorpresa.classList.contains("roto")) return;

    // Req 2: romper el bloque visualmente
    bloqueSorpresa.classList.add("roto");
    bloqueSorpresa.textContent = "✕";

    // Seleccionar ítem aleatorio
    const idx  = Math.floor(Math.random() * powerUps.length);
    const item = powerUps[idx];

    // Req 3: añadir al inventario y mostrar tabla
    inventario.push({
        nombre:      item.nombre,
        tipo:        item.tipo,
        efecto:      item.efecto,
        obtenidoEn:  new Date().toLocaleTimeString()
    });

    console.log(`¡Power-Up liberado! → ${item.nombre}`);
    console.table(inventario);

    // Req 4: cargar imagen (con manejo de fallo)
    cargarImagen(item);
});