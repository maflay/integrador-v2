window.addEventListener("load", () => {
  // const loader = document.getElementById("loader");
  // if (loader) loader.style.display = "none";
});

const url =
  "https://script.google.com/macros/s/AKfycbxbdI4q0w3vCdVnJHTGGkzi4LQztMikeTYcJlfcvJJl6o41z2pQixLC_lmH9xfRWCgL/exec";

let currentSlideIndex = 0;
let totalSlides = 0;

function formatearFechaBogota(dateObj) {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dateObj);

  const year = partes.find((p) => p.type === "year")?.value;
  const month = partes.find((p) => p.type === "month")?.value;
  const day = partes.find((p) => p.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function getFechaAnteriorBogota() {
  const hoyBogotaStr = formatearFechaBogota(new Date());
  const [y, m, d] = hoyBogotaStr.split("-").map(Number);
  const ayerBogota = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
  return formatearFechaBogota(ayerBogota);
}

function normalizarFecha(valorFecha) {
  if (!valorFecha) return "";

  const fechaIsoMatch = String(valorFecha).match(/^(\d{4}-\d{2}-\d{2})T/);
  if (fechaIsoMatch) {
    const parsed = new Date(valorFecha);
    if (!isNaN(parsed.getTime())) {
      return formatearFechaBogota(parsed);
    }
    return fechaIsoMatch[1];
  }

  const dmyMatch = String(valorFecha)
    .trim()
    .match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const month = dmyMatch[2].padStart(2, "0");
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  const ymdMatch = String(valorFecha)
    .trim()
    .match(/^(\d{4}-\d{2}-\d{2})$/);
  if (ymdMatch) {
    return ymdMatch[1];
  }

  const parsed = new Date(valorFecha);
  return !isNaN(parsed.getTime()) ? formatearFechaBogota(parsed) : "";
}

function getDataAcumulado() {
  const container = document.getElementById("all_result_acumulado");
  const loader = document.getElementById("loader");
  if (loader) loader.style.display = "flex";

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      const registros = Array.isArray(data) ? data : data.data || [];
      const fechaAyer = getFechaAnteriorBogota();

      const registrosAyer = registros.filter(
        (item) => normalizarFecha(item.Fecha) === fechaAyer,
      );

      renderSliderPantallaCompleta(container, registrosAyer, fechaAyer);
    })
    .catch((err) => {
      console.error("Error al obtener acumulados:", err);
      container.innerHTML = `
        <div class="slide-fullscreen empty-state">
          <p>Error al cargar la información.</p>
        </div>
      `;
    })
    .finally(() => {
      if (loader) loader.style.display = "none";
    });
}

let premiototal;
// poder sumar el premio total de todos los item.premio en un slide y en otro slide sumar
// todos pero por item.maquina mostrar en el mismo slider pero slier para cada suma
// el total y el sumado por filtro

function parsearPremio(valor) {
  if (typeof valor === "number") return valor;
  if (!valor) return 0;
  const limpio = String(valor).replace(/[^\d]/g, "");
  return Number(limpio) || 0;
}

function formatearMoneda(numero) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(numero);
}

function calcularResumenes(registros) {
  const sumaTotal = registros.reduce(
    (acc, item) => acc + parsearPremio(item.Premio),
    0,
  );

  const sumasPorMaquina = registros.reduce((acc, item) => {
    const maquina = (item.Maquina || "Sin máquina").trim();
    const premio = parsearPremio(item.Premio);

    acc[maquina] = (acc[maquina] || 0) + premio;
    return acc;
  }, {});

  return { sumaTotal, sumasPorMaquina };
}

let cantSlide = 5;
function renderSliderPantallaCompleta(container, registros, fechaAyer) {
  currentSlideIndex = 0;

  if (!registros.length) {
    totalSlides = 0;
    container.innerHTML = `
      <div class="slide-fullscreen empty-state">
        <h2>Sin registros de la fecha anterior</h2>
        <p>No hay acumulados registrados para el <strong>${fechaAyer}</strong>.</p>
      </div>
    `;
    return;
  }

  const { sumaTotal, sumasPorMaquina } = calcularResumenes(registros);
  const fondoDefault = registros[0]?.url_fondo || "";
  const logoDefault = registros[0]?.url_logo || "";

  const slidesIndividualesHTML = registros.map((item, index) => {
    const maquina = item.Maquina || "";
    const premio = item.Premio || "";

    return `
      <section style="background-image: url(${item.url_fondo})" class="slide-fullscreen" data-index="${index}">
        <img class="logo_slider" src="${item.url_logo}" alt="Aladdin">
        <div class="slide-content">
          <div class="slide-amount">${premio}</div>
          <h1 class="slide-title">Gran Acumulado</h1>
          <h1 class="slide-title">${maquina}</h1>
        </div>
      </section>
    `;
  });

  const slideTotalHTML = `
    <section style="background-image: url(/dinamicas/view_acumulados/resources/juego_${Math.floor(Math.random() * cantSlide) + 1}.png)" class="slide-fullscreen slide-total">
      <img class="logo_slider" src="${logoDefault}" alt="Aladdin">
      <div class="slide-content">
        <div class="slide-amount">${formatearMoneda(sumaTotal)}</div>
        <h1 class="slide-title">Total Acumulado</h1>
        <h2 class="slide-title">${fechaAyer}</h2>
      </div>
    </section>
  `;

  const slidesPorMaquinaHTML = Object.entries(sumasPorMaquina).map(
    ([nombreMaquina, totalMaquina]) => `
      <section style="background-image: url(/dinamicas/view_acumulados/resources/juego_${Math.floor(Math.random() * cantSlide) + 1}.png)" class="slide-fullscreen slide-maquina">
        <img class="logo_slider" src="${logoDefault}" alt="Aladdin">
        <div class="slide-content">
          <div class="slide-amount">${formatearMoneda(totalMaquina)}</div>
          <h1 class="slide-title">Total Máquina</h1>
          <h1 class="slide-title">${nombreMaquina}</h1>
        </div>
      </section>
    `,
  );

  const todosLosSlides = [
    ...slidesIndividualesHTML,
    ...slidesPorMaquinaHTML,
    slideTotalHTML,
  ];

  totalSlides = todosLosSlides.length;

  const controlesHTML =
    totalSlides > 1
      ? `
        <button type="button" class="slider-btn prev-btn" onclick="moverSlide(-1)" aria-label="Anterior">&#10094;</button>
        <button type="button" class="slider-btn next-btn" onclick="moverSlide(1)" aria-label="Siguiente">&#10095;</button>
      `
      : "";

  container.innerHTML = `
    <div class="fullscreen-slider-wrapper">
      <div id="fullscreenSliderTrack" class="fullscreen-slider-track">
        ${todosLosSlides.join("")}
      </div>
      ${controlesHTML}
    </div>
  `;

  actualizarPosicionSlider();
}

function moverSlide(direccion) {
  if (totalSlides <= 1) return;
  currentSlideIndex =
    (currentSlideIndex + direccion + totalSlides) % totalSlides;
  actualizarPosicionSlider();
}

function actualizarPosicionSlider() {
  const track = document.getElementById("fullscreenSliderTrack");
  if (!track) return;
  track.style.transform = `translateX(-${currentSlideIndex * 100}vw)`;
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") moverSlide(-1);
  if (e.key === "ArrowRight") moverSlide(1);
});

let slideInterval = null;
const TIEMPO_SLIDE = 10000;

function reiniciarAutoPlay() {
  if (slideInterval) {
    clearInterval(slideInterval);
  }

  if (totalSlides > 1) {
    slideInterval = setInterval(() => {
      moverSlide(1);
    }, TIEMPO_SLIDE);
  }
}

function moverSlide(direccion) {
  if (totalSlides <= 1) return;

  currentSlideIndex =
    (currentSlideIndex + direccion + totalSlides) % totalSlides;
  actualizarPosicionSlider();

  reiniciarAutoPlay();
}

getDataAcumulado();

let fechaUltimaCarga = formatearFechaBogota(new Date());

function msHastaMedianocheBogota() {
  const ahora = new Date();

  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(ahora);

  const getPart = (type) =>
    Number(partes.find((p) => p.type === type)?.value || 0);

  const horas = getPart("hour");
  const minutos = getPart("minute");
  const segundos = getPart("second");

  const segundosTranscurridos = horas * 3600 + minutos * 60 + segundos;
  const segundosRestantes = 86460 - segundosTranscurridos;

  return segundosRestantes * 1000;
}

function ejecutarActualizacionDiaria() {
  //   console.log("Ejecutando actualización diaria de acumulados...");
  fechaUltimaCarga = formatearFechaBogota(new Date());

  getDataAcumulado();
  window.location.reload();
}

function iniciarActualizacionDiaria() {
  const tiempoEspera = msHastaMedianocheBogota();
  //   console.log(
  //     `Próxima actualización diaria programada en ${Math.round(tiempoEspera / 60000)} minutos.`,
  //   );

  setTimeout(() => {
    ejecutarActualizacionDiaria();
    setInterval(ejecutarActualizacionDiaria, 24 * 60 * 60 * 1000);
  }, tiempoEspera);

  setInterval(
    () => {
      const fechaActualBogota = formatearFechaBogota(new Date());
      if (fechaActualBogota !== fechaUltimaCarga) {
        ejecutarActualizacionDiaria();
      }
    },
    5 * 60 * 1000,
  );
}

getDataAcumulado();
iniciarActualizacionDiaria();
