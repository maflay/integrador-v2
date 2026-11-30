window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

document.getElementById("send_adicional").addEventListener("click", () => {
  handleSendGC();
});

let promocion = "Genius Card";
let loader = document.getElementById("loader");
let user = inforUser();

function handleSendGC() {
  let casino = document.getElementById("casino");
  let categoria = document.getElementById("categoria");
  let cedula = document.getElementById("cedula");
  let nombre = document.getElementById("nombre");
  let bono = document.getElementById("bono");

  if (
    casino.value == "" ||
    categoria.value == "" ||
    nombre.value == "" ||
    bono.value == ""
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

  const url =
    "https://script.google.com/macros/s/AKfycby8YNp-O9bV3MUgnBXCUOlLsCAIirGPH992ARPl3QI6JPhEoGUKBgDi9UK-gwdCr3gOfQ/exec";

  let data = {
    tipo: "envio_1",
    valor_1: hora,
    valor_2: fecha,
    valor_3: nombre.value,
    valor_4: cedula.value,
    valor_5: casino.value,
    valor_6: categoria.value,
    valor_7: promocion,
    valor_8: bono.value,
    valor_9: user.Nombre,
  };

  loader.style.display = "flex";

  fetch(url, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(data),
  })
    .then((res) => res.text())
    .then(() => {
      nombre.value = "";
      casino.value = "";
      categoria.value = "";
      cedula.value = "";
      bono.value = "";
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
