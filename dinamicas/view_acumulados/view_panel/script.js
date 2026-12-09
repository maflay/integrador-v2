window.addEventListener("load", () => {
  const loader = document.getElementById("loader");
  if (loader) loader.style.display = "none";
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

function renderSliderPantallaCompleta(container, registros, fechaAyer) {
  currentSlideIndex = 0;
  totalSlides = registros.length;

  if (!registros.length) {
    container.innerHTML = `
      <div class="slide-fullscreen empty-state">
        <h2>Sin registros de la fecha anterior</h2>
        <p>No hay acumulados registrados para el <strong>${fechaAyer}</strong>.</p>
      </div>
    `;
    return;
  }

  const slidesHTML = registros
    .map((item, index) => {
      const casino = item.Casino || "";
      const maquina = item.Maquina || "";
      const nombre = item.Nombre || "";
      const premio = item.Premio || "";
      const usuario = item.Usuario || "";
      const fechaSlide = normalizarFecha(item.Fecha) || fechaAyer;

      return `
        <section style="background-image: url(${item.url_fondo})" class="slide-fullscreen" data-index="${index}">
        <img class="logo_slider" src="${item.url_logo}" alt="Aladdin">
        <div class="slide-content">
            <span style="display: none" class="slide-counter">${index + 1} / ${registros.length} • ${fechaSlide}</span>
            ${premio ? `<div class="slide-amount">${premio}</div>` : ""}
            <h1  class="slide-title">Gran Acumulado</h1>
            <h1  class="slide-title"> ${maquina ? maquina : ""}</h1>
            ${nombre ? `<p style="display: none" class="slide-description">${nombre}</p>` : ""}
            ${usuario ? `<small style="display: none" class="slide-user">Registrado por: ${usuario}</small>` : ""}
          </div>
        </section>
      `;
    })
    .join("");

  const controlesHTML =
    registros.length > 1
      ? `
        <button style="display: none" type="button" class="slider-btn prev-btn" onclick="moverSlide(-1)" aria-label="Anterior">&#10094;</button>
        <button style="display: none" type="button" class="slider-btn next-btn" onclick="moverSlide(1)" aria-label="Siguiente">&#10095;</button>
      `
      : "";

  container.innerHTML = `
    <div class="fullscreen-slider-wrapper">
      <div id="fullscreenSliderTrack" class="fullscreen-slider-track">
        ${slidesHTML}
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

setInterval(() => {
  moverSlide(1);
}, 10000);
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
