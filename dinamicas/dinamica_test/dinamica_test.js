window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

let texto_prueba = document.getElementById("texto_prueba");
let img_prueba = document.getElementById("img_prueba");
let endpoint = "/endpoint/test_save_img.php";

let btn_send_pvm = document.getElementById("btn_send_pvm");


btn_send_pvm.addEventListener("click", () => {
  handlesenvioTest();
});

function handlesenvioTest() {
  if (texto_prueba.value == "" || img_prueba.value == "") {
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
  let user = inforUser();
  
  const [fecha, hora] = fechaCompleta.split(", ");

  let data_test = {
    tipo: "test",
    Hora: hora,
    Fecha: fecha,
    Tecto_prueba: texto_prueba.value,
    Usurio: user.Nombre,
    Imagen_Mime: img_prueba.value,
  }

  console.log(data_test);
}
