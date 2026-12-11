window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

document.getElementById("btn_send_pvm").addEventListener("click", () => {
  handleSendAcumu();
});
let nombre = document.getElementById("nombre");
let casino = document.getElementById("casino");
let nom_maquina = document.getElementById("nom_maquina");
let premio = document.getElementById("premio");
let content_name_maq = document.getElementById("content_name_maq");
let loader = document.getElementById("loader");
let url =
  "https://script.google.com/macros/s/AKfycbxbdI4q0w3vCdVnJHTGGkzi4LQztMikeTYcJlfcvJJl6o41z2pQixLC_lmH9xfRWCgL/exec";
let promocion = "Acumulados";

const formatoPesos_monto_efectivo = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
});

nom_maquina.addEventListener("change", () => {
  content_name_maq.style.backgroundImage = `url(${nom_maquina.value})`;
});

console.log(Math.floor(Math.random() * 4) + 1);

premio.addEventListener("input", (e) => {
  let soloDigitos = e.target.value.replace(/\D/g, "");
  if (!soloDigitos) {
    e.target.value = "";
    return;
  }
  e.target.value = formatoPesos_monto_efectivo.format(Number(soloDigitos));
});

let user = inforUser();
let cantSlide = 5;
function handleSendAcumu() {
  if (
    nombre.value == "" ||
    casino.value == "" ||
    nom_maquina.value == "" ||
    premio.value == ""
  ) {
    Swal.fire({
      icon: "warning",
      title: "Campos en Blanco",
    });
    return;
  }

  const fechaCompleta = new Date().toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const [fecha, hora] = fechaCompleta.split(", ");

  let opcionNom_maqui = nom_maquina.options[nom_maquina.selectedIndex];

  let data_body = {
    tipo: "acumulados",
    Hora: hora,
    Fecha: fecha,
    Nombre: nombre.value,
    Casino: casino.value,
    Maquina: opcionNom_maqui.dataset.name,
    Premio: premio.value,
    Usuario: user.Nombre,
    url_logo: nom_maquina.value,
    url_fondo: `/dinamicas/view_acumulados/resources/juego_${Math.floor(Math.random() * cantSlide) + 1}.png`,
  };

  loader.style.display = "flex";
  console.log(data_body);
  fetch(url, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(data_body),
  })
    .then((res) => res.text())
    .then(() => {
      nombre.value = "";
      nom_maquina.value = "";
      premio.value = "";
      casino.value = "";
      nom_maquina.value = "";
      premio.value = "";
      content_name_maq.style.backgroundImage = `url(/resource/mantenimientos.jpg)`;
      loader.style.display = "none";
      Swal.fire({
        icon: "success",
        title: "Envio Exitoso",
      });
    })
    .catch((error) => {
      loader.style.display = "none";
      Swal.fire({
        icon: "error",
        title: "Error en el Envio",
      });
    });
}
