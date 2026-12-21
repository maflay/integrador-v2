// window.addEventListener("load", () => {
//   const loader = document.getElementById("loader");
//   if (loader) loader.style.display = "none";
// });

// const texto_prueba = document.getElementById("texto_prueba");
// const img_prueba = document.getElementById("img_prueba");
// const btn_send_pvm = document.getElementById("btn_send_pvm");
// const endpoint = "/endpoint/test_save_img.php";

// btn_send_pvm.addEventListener("click", () => {
//   handlesenvioTest();
// });

// async function handlesenvioTest() {
//   const archivo = img_prueba.files && img_prueba.files[0];

//   if (!texto_prueba.value.trim() || !archivo) {
//     Swal.fire({
//       icon: "warning",
//       title: "Campos en Blanco",
//       text: "Ingresa el texto y selecciona una imagen.",
//     });
//     return;
//   }

//   const loader = document.getElementById("loader");
//   if (loader) loader.style.display = "flex";

//   const fechaCompleta = new Date().toLocaleString("es-CO", {
//     timeZone: "America/Bogota",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//     hour12: false,
//   });
//   const [fecha, hora] = fechaCompleta.split(", ");
//   const user = typeof inforUser === "function" ? inforUser() : {};

//   const formData = new FormData();
//   formData.append("build", archivo);
//   formData.append("nombre", texto_prueba.value.trim());
//   formData.append("fecha", fecha || "");
//   formData.append("hora", hora || "");
//   formData.append("usuario", user.Nombre || "usuario");
//   formData.append("carpeta", "test_img");

//   try {
//     const response = await fetch(endpoint, {
//       method: "POST",
//       body: formData,
//     });

//     const data = await response.json();

//     if (data.status === "success" && data.url) {
//       Swal.fire({
//         icon: "success",
//         title: "Imagen guardada",
//         html: `<p>URL generada:</p><a href="${data.url}" target="_blank" rel="noopener">${data.url}</a>`,
//       });

//       texto_prueba.value = "";
//       img_prueba.value = "";
//     } else {
//       Swal.fire({
//         icon: "error",
//         title: "No se pudo guardar",
//         text: data.mensaje || "Error desconocido en el servidor.",
//       });
//     }
//   } catch (error) {
//     console.error("Error al subir la imagen:", error);
//     Swal.fire({
//       icon: "error",
//       title: "Error de conexión",
//       text: "No se pudo comunicar con el servidor.",
//     });
//   } finally {
//     if (loader) loader.style.display = "none";
//   }
// }


const escena = document.querySelector(".escena");
const carro = document.getElementById("carro");
const btnToggle = document.getElementById("btn-toggle");
const btnLuces = document.getElementById("btn-luces");
const sliderVelocidad = document.getElementById("velocidad");

let enMarcha = true;

btnToggle.addEventListener("click", () => {
  enMarcha = !enMarcha;
  escena.classList.toggle("pausado", !enMarcha);
  btnToggle.textContent = enMarcha ? "Pausar" : "Arrancar";
});

btnLuces.addEventListener("click", () => {
  carro.classList.toggle("luces-on");
});

sliderVelocidad.addEventListener("input", (e) => {
  const factor = Number(e.target.value);
  document.documentElement.style.setProperty("--duracion-pista", `${1.4 / factor}s`);
  document.documentElement.style.setProperty("--duracion-rueda", `${0.55 / factor}s`);
});
