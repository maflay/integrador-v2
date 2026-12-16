// chargeLoader();
// function chargeLoader() {
//   let loader_local = document.createElement("div");
//   loader_local.innerHTML = `
//         <style>
//             .loader-overlay {
//                 position: fixed;
//                 top: 0;
//                 left: 0;
//                 width: 100%;
//                 height: 100%;
//                 background: #ffffff;
//                 z-index: 9999;
//                 display: flex;
//                 align-items: center;
//                 justify-content: center;
//             }

//             .spinner {
//                 border: 6px solid #ccc;
//                 border-top: 6px solid #356adc;
//                 border-radius: 50%;
//                 width: 60px;
//                 height: 60px;
//                 animation: spin 1s linear infinite;
//             }

//             @keyframes spin {
//                 0% {
//                     transform: rotate(0deg);
//                 }

//                 100% {
//                     transform: rotate(360deg);
//                 }
//             }
//             #nom_user {
//                 position: absolute;
//                 top: 10px;
//                 right: 10px;
//             }
//         </style>

//         <div id="loader" class="loader-overlay">
//             <div class="spinner"></div>
//         </div>
//     `;

//   document.body.appendChild(loader_local);
// }

const formatoPesos_monto_efectivo = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
});

function viewLoader() {
  let user = inforUser();

  const nivelesPermitidos = [1, 2, 6, 5];
  const nivelUsuario = Number(user?.Nivel);

  if (!nivelesPermitidos.includes(nivelUsuario)) {
    window.location.href = "/#login";
  }

  let container = document.querySelector(".admin-brand");
  if (container) {
    let nameUser = document.createElement("p");
    nameUser.id = "nom_user";
    nameUser.textContent = `Hola, ${user.Nombre}`;
    container.appendChild(nameUser);
  }
  if (document.getElementById("nom_user")) {
  }
  setTimeout(() => {
    if (document.getElementById("loader")) {
      document.getElementById("loader").style.display = "none";
    }
  }, 3000);
}

function SendLog(funcion, objeto, accion) {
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
  let user = inforUser();

  let url_log =
    "https://script.google.com/macros/s/AKfycbwmCODctSgCbsvLQNDRyT2Zs3eib5r7jUe4ksw0T8GC2qkckwtnobGasZWB5hin9uE/exec";

  let data = {
    tipo: "log",
    Hora: hora,
    Fecha: fecha,
    Usuario: user.Nombre,
    Funcion: funcion,
    Objeto: objeto,
    Accion: accion,
  };
  fetch(url_log, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(data),
  })
    .then((res) => res.text())
    .then(() => {
      console.warn("log enviado con exito");
    });
}
