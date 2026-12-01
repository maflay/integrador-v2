window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

let nombre = document.getElementById("nombre");
let cedula = document.getElementById("cedula");
let casino = document.getElementById("casino");
let categoria = document.getElementById("categoria");
let num_bono = document.getElementById("num_bono");
let val_bono = document.getElementById("val_bono");
let premio = document.getElementById("premio");
let num_maqui = document.getElementById("num_maqui");
let loader = document.getElementById("loader");
let promocion = "Tu premio vale Más";
let btn_send_pvm = document.getElementById("btn_send_pvm");
let _foto_factu_ = document.getElementById("_foto_factu_");
let url =
  "https://script.google.com/macros/s/AKfycbyylImzKUMlvut_Ox6KtnafUanz8JS9INrSRV75NvLRdl299NNmbLIJr36vnwcAxoHmgg/exec";
const formatoPesos_monto_efectivo = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
});

val_bono.addEventListener("input", (e) => {
  let soloDigitos = e.target.value.replace(/\D/g, "");
  if (!soloDigitos) {
    e.target.value = "";
    return;
  }
  e.target.value = formatoPesos_monto_efectivo.format(Number(soloDigitos));
});

premio.addEventListener("input", (e) => {
  let soloDigitos = e.target.value.replace(/\D/g, "");
  if (!soloDigitos) {
    e.target.value = "";
    return;
  }
  e.target.value = formatoPesos_monto_efectivo.format(Number(soloDigitos));
});

let user = inforUser();

async function uploadBuild(nombre, hora, fecha, usuario) {
  const file = _foto_factu_.files[0];
  if (!file) return "";

  const fd = new FormData();

  fd.append("build", file);
  fd.append("nombre", nombre);
  fd.append("hora", hora);
  fd.append("fecha", fecha);
  fd.append("usuario", usuario);

  const res = await fetch(
    `${location.origin}/dinamicas/promocion-premio-vale-mas/charge_imagen.php`,
    {
      method: "POST",
      body: fd,
    },
  );

  const data = await res.json();

  if (data.status !== "success") {
    throw new Error(data.mensaje || "Error subiendo imagen");
  }

  return data.url;
}

// btn_send_pvm.addEventListener("click", () => {
//   handleSendInfo();
// });

// async function handleSendInfo() {
//   if (
//     cedula.value == "" ||
//     nombre.value == "" ||
//     casino.value == "" ||
//     categoria.value == "" ||
//     num_bono.value == "" ||
//     val_bono.value == "" ||
//     premio.value == "" ||
//     num_maqui.value == ""
//   ) {
//     Swal.fire({
//       icon: "warning",
//       title: "Campós Incompleto",
//     });
//     return;
//   }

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
//   loader.style.display = "flex";
//   const imgFactu = await uploadBuild(nombre.value, hora, fecha, user.Nombre);

//   let data_body = {
//     tipo: "dinamica",
//     Hora: hora,
//     Fecha: fecha,
//     Nombre: nombre.value,
//     Cedula: cedula.value,
//     Casino: casino.value,
//     Categoria: categoria.value,
//     Num_bono: num_bono.value,
//     Val_bono: val_bono.value,
//     Premio: premio.value,
//     Num_maquina: num_maqui.value,
//     Usuario: user.Nombre,
//     Imagen_Build: imgFactu,
//   };

//   console.log(data_body);
//   return;

//   // fetch(url, {
//   //   method: "POST",
//   //   mode: "no-cors",
//   //   body: JSON.stringify(data_body),
//   // })
//   //   .then((res) => res.text())
//   //   .then(() => {
//   //     nombre.value = "";
//   //     cedula.value = "";
//   //     casino.value = "";
//   //     categoria.value = "";
//   //     num_bono.value = "";
//   //     val_bono.value = "";
//   //     premio.value = "";
//   //     num_maqui.value = "";
//   //     _foto_factu_.value = "";
//   //     loader.style.display = "none";
//   //     Swal.fire({
//   //       icon: "success",
//   //       title: "Envió Exitoso",
//   //     });
//   //   })
//   //   .catch((err) => {
//   //     loader.style.display = "none";
//   //     Swal.fire({
//   //       icon: "error",
//   //       title: "Error en el Envió",
//   //     });
//   //   });
// }

// Convierte un File a cadena Base64 pura (sin el prefijo data:image/...;base64,)
function archivoABase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const resultado = String(reader.result);
      const base64 = resultado.includes(",")
        ? resultado.split(",")[1]
        : resultado;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(file);
  });
}

btn_send_pvm.addEventListener("click", () => {
  handleSendInfo();
});

async function handleSendInfo() {
  if (
    cedula.value == "" ||
    nombre.value == "" ||
    casino.value == "" ||
    categoria.value == "" ||
    num_bono.value == "" ||
    val_bono.value == "" ||
    premio.value == "" ||
    num_maqui.value == ""
  ) {
    Swal.fire({
      icon: "warning",
      title: "Campós Incompleto",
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
  loader.style.display = "flex";

  try {
    const file = _foto_factu_.files[0] || null;
    const imagenBase64 = file ? await archivoABase64(file) : "";

    let data_body = {
      tipo: "dinamica",
      Hora: hora,
      Fecha: fecha,
      Nombre: nombre.value,
      Cedula: cedula.value,
      Casino: casino.value,
      Categoria: categoria.value,
      Num_bono: num_bono.value,
      Val_bono: val_bono.value,
      Premio: premio.value,
      Num_maquina: num_maqui.value,
      Usuario: user.Nombre,
      // Datos de la imagen para que Apps Script los mande a cPanel
      Imagen_Nombre: file ? file.name : "",
      Imagen_Mime: file ? file.type : "",
      Imagen_Base64: imagenBase64,
    };

    const res = await fetch(url, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(data_body),
    });

    await res.text();

    nombre.value = "";
    cedula.value = "";
    casino.value = "";
    categoria.value = "";
    num_bono.value = "";
    val_bono.value = "";
    premio.value = "";
    num_maqui.value = "";
    _foto_factu_.value = "";
    loader.style.display = "none";

    Swal.fire({
      icon: "success",
      title: "Envió Exitoso",
    });
  } catch (err) {
    loader.style.display = "none";
    Swal.fire({
      icon: "error",
      title: "Error en el Envió",
    });
  }
}
