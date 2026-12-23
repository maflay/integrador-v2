window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

let check_action_extrang = document.getElementById("check_action_extrang");

check_action_extrang.addEventListener("change", () => {
  if (check_action_extrang.checked == true) {
    document.getElementById("envio_scaner_coord").style.display = "flex";
  } else {
    document.getElementById("envio_scaner_coord").style.display = "none";
  }
});

const inputEscaneo = document.getElementById("codigo_scaneo_cedula");
const elNombre = document.getElementById("nombre_esca");
const elApellido = document.getElementById("Apellido_esca");
const elCedula = document.getElementById("cedula_esca");
document.getElementById("casino").style.display = "none";

function limpiarTextoEscaneo(raw = "") {
  return String(raw)
    .replace(/[^\x20-\x7EÁÉÍÓÚÑáéíóúñ<> ,.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parsearEscaneoCedula(raw) {
  const rawDebug = String(raw || "");
  console.log("[SCAN RAW]", { len: rawDebug.length, raw: rawDebug });

  const texto = limpiarTextoEscaneo(rawDebug);
  if (!texto) return null;

  if (texto.includes(",")) {
    const partes = texto.split(",").map((p) => p.trim());
    const nombres = [partes[1], partes[2]].filter(Boolean).join(" ");
    const apellidos = [partes[3], partes[4]].filter(Boolean).join(" ");
    const cedula = (partes[5] || "").replace(/\D/g, "").replace(/^0+/, "");
    if (cedula || nombres || apellidos) {
      return { nombre: nombres, apellido: apellidos, cedula, modo: "csv" };
    }
  }

  const limpioMRZ = texto.replace(/\s+/g, "").toUpperCase();
  if (/I[<C]COL/.test(limpioMRZ)) {
    let cedula = "";

    const matchCE = limpioMRZ.match(/I<COL0*(\d{5,11})/);
    const matchCC = limpioMRZ.match(/I?CCOL0*(\d{6,14})/);

    if (matchCE) {
      cedula = matchCE[1];
    } else if (matchCC) {
      const bloque = matchCC[1].replace(/^0+/, "");
      cedula = bloque.length > 10 ? bloque.slice(0, 10) : bloque;
    }

    let nombre = "";
    let apellido = "";
    const matchNombre = limpioMRZ.match(
      /([A-Z]{2,}(?:<[A-Z]+)*<<[A-Z]{2,}(?:<[A-Z]+)*)/,
    );
    if (matchNombre) {
      const [ap, nom] = matchNombre[1].split("<<");
      apellido = (ap || "").replace(/<+/g, " ").trim();
      nombre = (nom || "").replace(/<+/g, " ").trim();
    }

    if (cedula || nombre || apellido) {
      return { nombre, apellido, cedula, modo: "mrz" };
    }
  }

  const soloDigitos = limpioMRZ.replace(/\D/g, "");
  if (soloDigitos.length >= 6 && soloDigitos.length <= 12) {
    return {
      nombre: "",
      apellido: "",
      cedula: soloDigitos.replace(/^0+/, ""),
      modo: "fallback_digits",
    };
  }

  return { nombre: "", apellido: "", cedula: "", modo: "raw", raw: texto };
}

let uiMostrada = false;
function mostrarResultadosUI() {
  if (uiMostrada) return;
  uiMostrada = true;

  setTimeout(() => {
    inputEscaneo.style.display = "none";
  }, 800);

  setTimeout(() => {
    document.querySelector("._datos_escaneados_").style.display = "flex";
    document.getElementById("btn_enviar").style.display = "flex";
    document.getElementById("casino").style.display = "flex";
  }, 1000);
}

function procesarLectura() {
  const datos = parsearEscaneoCedula(inputEscaneo.value);
  if (!datos) return;

  if (datos.modo === "raw") {
    Swal.fire({
      icon: "warning",
      title: "Formato no reconocido",
      text: "No se pudo extraer cédula/nombre automáticamente. Revisa la consola o usa Envío Manual.",
    });
    return;
  }

  if (datos.nombre) elNombre.textContent = datos.nombre;
  if (datos.apellido) elApellido.textContent = datos.apellido;
  if (datos.cedula) elCedula.textContent = datos.cedula;

  if (datos.cedula) {
    mostrarResultadosUI();
  }
}

let timeoutEscaneo;
inputEscaneo.addEventListener("input", () => {
  clearTimeout(timeoutEscaneo);
  timeoutEscaneo = setTimeout(procesarLectura, 250);
});

inputEscaneo.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    clearTimeout(timeoutEscaneo);
    procesarLectura();
  }
});

function procesarGeneracionNumeros(numerosDisponibles, cantidad, contenedor) {
  for (let i = numerosDisponibles.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    let temp = numerosDisponibles[i];
    numerosDisponibles[i] = numerosDisponibles[j];
    numerosDisponibles[j] = temp;
  }

  let numerosSeleccionados = numerosDisponibles.slice(0, cantidad);

  let tiempoTranscurido = 0;
  const duracionTotal = 1000;
  const intervaloVelocidad = 50;
  let elementosCreados = [];

  for (let i = 0; i < cantidad; i++) {
    let valorEntrada = document.createElement("p");
    valorEntrada.classList.add("itemt_show", "display-box");
    valorEntrada.textContent = "0000";
    contenedor.appendChild(valorEntrada);
    elementosCreados.push(valorEntrada);
  }

  const intervalId = setInterval(() => {
    tiempoTranscurido += intervaloVelocidad;

    elementosCreados.forEach((el) => {
      let randomTemp = Math.floor(Math.random() * 9999) + 1;
      el.textContent = String(randomTemp).padStart(4, "0");
    });

    if (tiempoTranscurido >= duracionTotal) {
      clearInterval(intervalId);

      elementosCreados.forEach((el, index) => {
        let numeroFormateado = numerosSeleccionados[index];
        el.id = numeroFormateado;
        el.textContent = numeroFormateado;
        el.classList.add("add_flex");
      });
    }
  }, intervaloVelocidad);
}

async function iniciarBusqueda() {
  const numeroInput = document.getElementById("numeroInput");
  const contenedor = document.querySelector(".content_numeros_gene");
  let categoria = document.getElementById("categoria");
  categoria.classList.add("item_disable");
  contenedor.innerHTML = "";

  if (categoria.value == "") {
    Swal.fire({
      icon: "warning",
      title: "Selecciona una Categoría",
    });
    categoria.classList.remove("item_disable");
    return;
  }

  let cantidadCurrent = 1;

  // if (
  //   categoria.value == "GENIUS" ||
  //   categoria.value == "TITANIO" ||
  //   categoria.value == "RETENCION"
  // ) {
  //   cantidadCurrent = 2;
  // } else {
  //   cantidadCurrent = 1;
  // }

  const cantidad = parseInt(numeroInput.value) * cantidadCurrent;
  if (isNaN(cantidad) || cantidad <= 0) {
    alert("Ingresa una cantidad válida");
    return;
  }

  let cargando = document.createElement("p");
  cargando.textContent = "Verificando números disponibles...";
  contenedor.appendChild(cargando);

  try {
    let url = `https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec?hoja=dinamica`;

    let response = await fetch(url);
    let data = await response.json();

    // let numerosOcupados = [];
    // if (data && Array.isArray(data)) {
    //   data.forEach((registro) => {
    //     let resultadoTexto = String(registro.Resultado || "");
    //     let numerosArray = resultadoTexto.split(/[.,]/);
    //     numerosArray.forEach((num) => {
    //       let limpio = num.trim();
    //       if (limpio !== "") {
    //         numerosOcupados.push(String(limpio).padStart(4, "0"));
    //       }
    //     });
    //   });
    // }

    // let numerosDisponibles = [];
    // for (let i = 0; i <= 9999; i++) {
    //   let numStr = String(i).padStart(4, "0");
    //   if (!numerosOcupados.includes(numStr)) {
    //     numerosDisponibles.push(numStr);
    //   }
    // }

    let numerosOcupados = new Set();
    if (data && Array.isArray(data)) {
      data.forEach((registro) => {
        let resultadoTexto = String(registro.Resultado || "");
        let numerosArray = resultadoTexto.split(/[.,]/);
        numerosArray.forEach((num) => {
          let limpio = num.trim();
          if (limpio !== "") {
            numerosOcupados.add(String(limpio).padStart(4, "0"));
          }
        });
      });
    }

    let numerosDisponibles = [];
    for (let i = 0; i <= 9999; i++) {
      let numStr = String(i).padStart(4, "0");
      if (!numerosOcupados.has(numStr)) {
        numerosDisponibles.push(numStr);
      }
    }

    // console.log(
    //   "Ocupados:",
    //   numerosOcupados.size,
    //   "Disponibles:",
    //   numerosDisponibles.length,
    // );

    let numeroFaltan = numerosDisponibles.length - numeroInput.value;

    if (numeroFaltan <= 50) {
      await Swal.fire({
        icon: "info",
        title: "Límite de números",
        html: `Quedan ${numeroFaltan} para tener en cuenta.`,
      });
    }

    if (numerosDisponibles.length < cantidad) {
      cargando.remove();

      Swal.fire({
        icon: "warning",
        title: "¡No hay suficientes números!",
        text: `Se solicitaron ${cantidad} números, pero en la base de datos solo quedan ${numerosDisponibles.length} disponibles. ¿Deseas generar solo los ${numerosDisponibles.length} disponibles?`,
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Sí, generar disponibles",
        cancelButtonText: "Cancelar",
      }).then((result) => {
        if (result.isConfirmed) {
          const cantidadAjustada = numerosDisponibles.length;

          if (cantidadAjustada === 0) {
            Swal.fire(
              "Error",
              "No hay ningún número disponible para generar.",
              "error",
            );
            return;
          }

          procesarGeneracionNumeros(
            numerosDisponibles,
            cantidadAjustada,
            contenedor,
          );
        }
      });
      return;
    }

    for (let i = numerosDisponibles.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      let temp = numerosDisponibles[i];
      numerosDisponibles[i] = numerosDisponibles[j];
      numerosDisponibles[j] = temp;
    }

    let numerosSeleccionados = numerosDisponibles.slice(0, cantidad);
    cargando.remove();

    let tiempoTranscurido = 0;
    const duracionTotal = 1000;
    const intervaloVelocidad = 50;
    let elementosCreados = [];

    for (let i = 0; i < cantidad; i++) {
      let valorEntrada = document.createElement("p");
      valorEntrada.classList.add("itemt_show", "display-box");
      valorEntrada.textContent = "0000";
      contenedor.appendChild(valorEntrada);
      elementosCreados.push(valorEntrada);
    }

    const intervalId = setInterval(() => {
      tiempoTranscurido += intervaloVelocidad;

      elementosCreados.forEach((el) => {
        let randomTemp = Math.floor(Math.random() * 10000);
        el.textContent = String(randomTemp).padStart(4, "0");
      });

      if (tiempoTranscurido >= duracionTotal) {
        clearInterval(intervalId);

        elementosCreados.forEach((el, index) => {
          let numeroFormateado = numerosSeleccionados[index];
          el.id = numeroFormateado;
          el.textContent = numeroFormateado;

          el.classList.add("add_flex");
        });
      }
    }, intervaloVelocidad);
  } catch (error) {
    console.error("Error al obtener los números de la base de datos:", error);
    cargando.remove();
    Swal.fire({
      icon: "error",
      title: "Error de conexión",
      text: "No se pudo verificar la disponibilidad de los números en el servidor.",
    });
  }
}

document.getElementById("btn_enviar").addEventListener("click", () => {
  handleSendInfo();
});

let user = inforUser();

if (user.Nivel == 1 || user.Nivel == 2 || user.Nivel == 6) {
  document.getElementById("_content_conteo_").style.display = "flex";
  document.querySelector(".acction_extrang").style.display = "flex";
} else {
  document.getElementById("_content_conteo_").style.display = "none";
  document.getElementById("envio_scaner_coord").style.display = "none";
  document.querySelector(".acction_extrang").style.display = "none";
}

function handleSendInfo() {
  let numeroInput = document.getElementById("numeroInput");
  let loader = document.getElementById("loader");
  let nombre_esca = document.getElementById("nombre_esca");
  let Apellido_esca = document.getElementById("Apellido_esca");

  let cedula = document.getElementById("cedula_esca");
  let casino = document.getElementById("casino");
  let categoria = document.getElementById("categoria");
  let Promocion = "Sorteo Tesla";
  let url =
    "https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec";
  const elementosNumeros = document.querySelectorAll(".add_flex");

  let nombre = nombre_esca.textContent + " " + Apellido_esca.textContent;

  if (elementosNumeros.length === 0) {
    Swal.fire({
      icon: "warning",
      title: "Completa los números",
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

  let nombreImpr = nombre;
  let cedulaImpr = cedula.textContent;
  let casinoImpr = casino.value;
  let fechaImpr = fecha + " - " + hora;
  let numeroImpr = String(
    Array.from(elementosNumeros).map((item) => item.textContent),
  );

  let data = {
    tipo: "envio_1",
    valor_1: hora,
    valor_2: fecha,
    valor_3: nombre,
    valor_4: cedula.textContent,
    valor_5: casino.value,
    valor_6: categoria.value,
    valor_7: String(
      Array.from(elementosNumeros).map((item) => item.textContent),
    ),
    valor_8: "",
    valor_9: Promocion,
    valor_10: user.Nombre,
    valor_11: String(inputEscaneo.value),
  };
  loader.style.display = "flex";
  fetch(url, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(data),
  })
    .then((res) => res.text())
    .then(() => {
      loader.style.display = "none";
      nombre_esca.textContent = "";
      Apellido_esca.textContent = "";
      cedula.textContent = "";
      nombre = "";
      categoria.value = "";
      casino.value = "";
      numeroInput.value = "";
      inputEscaneo.value = "";
      categoria.classList.remove("item_disable");
      const contenedor = document.querySelector(".content_numeros_gene");
      contenedor.innerHTML = "";
      if (typeof window.notificarEnvioFirebase === "function") {
        window.notificarEnvioFirebase();
      }
      getAllData();
      Swal.fire({
        title: "Envio Exitoso",
        text: "Quieres imprimir los números enviados",
        icon: "info",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si",
        cancelButtonText: "No",
      }).then((result) => {
        if (result.isConfirmed) {
          window.datosTirillaLast = {
            nombre: nombreImpr,
            cedula: cedulaImpr,
            casino: casinoImpr,
            fecha: fechaImpr,
            numeros: numeroImpr,
          };
          imprimirlast();
        }
      });
    })
    .catch((error) => {
      loader.style.display = "none";
      Swal.fire({
        icon: "error",
        title: "Error en el Envió",
      });
    });
}

document.getElementById("btn_cedu_search").addEventListener("click", () => {
  if (document.getElementById("val_cedu_search").value == "") {
    Swal.fire({
      icon: "warning",
      title: "Campos en Blanco",
    });
    return;
  } else {
    getData();
  }
});

function getData() {
  let result_dia_acumula = document.getElementById("result_dia_acumula");
  let cedula = document.getElementById("val_cedu_search").value;
  let url = `https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec?hoja=dinamica&cedula=${cedula}`;

  result_dia_acumula.innerHTML = `Cargando...`;

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      if (data && data.length > 0) {
        let filasTablaHTML = "";
        let contadorFila = 1;

        let clienteNombre;
        let casinoNombre;
        let cedulaRegistro;
        let resultadoTexto;
        let numerosArray;
        let horaFormateada;
        let fechaStr;
        let fechaImpresion;
        let listaNumeros = [];
        let fechasRegistros = [];

        data.forEach((registro) => {
          clienteNombre = registro.Nombre || "CLIENTE";
          casinoNombre = registro.Casino || "";
          cedulaRegistro = registro.Cedula || "";
          resultadoTexto = String(registro.Resultado || "");
          numerosArray = resultadoTexto.split(/[.,]/);

          horaFormateada = "";
          if (registro.Hora) {
            try {
              horaFormateada = new Date(registro.Hora).toLocaleTimeString(
                "es-CO",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                },
              );
            } catch (e) {
              horaFormateada = "";
            }
          }
          fechaStr = registro.Fecha ? registro.Fecha.substring(0, 10) : "";
          if (fechaStr) fechasRegistros.push(`${fechaStr} ${horaFormateada}`);
          fechaImpresion = fechaStr
            ? `${fechaStr} ${horaFormateada}`
            : new Date().toLocaleString("es-CO");

          numerosArray.forEach((numIndividual) => {
            let numeroLimpio = numIndividual.trim();
            if (numeroLimpio) {
              let numFormateado = String(numeroLimpio).padStart(4, "0");
              listaNumeros.push(String(numeroLimpio).padStart(4, "0"));

              filasTablaHTML += `
              <tr>
                <td>${contadorFila++}</td>
                <td>${clienteNombre}</td>
                <td>${fechaImpresion}</td>
                <td><strong>${numFormateado}</strong></td>
                <td>${casinoNombre}</td>
                <td>${cedulaRegistro}</td>
              </tr>
            `;
            }
          });
        });

        window.datosTirillaActual = {
          nombre: clienteNombre,
          cedula: cedula,
          casino: casinoNombre,
          fecha: fechaImpresion,
          numeros: listaNumeros,
        };

        // <img id="_excel_search_" src="/resource/impresion.png" alt="Imprimir">
        result_dia_acumula.innerHTML = `
        <div style="margin-bottom: 10px; text-align: right;">
            <button onclick="imprimirResultadosPOS()" class="btn-imprimir btn btn-warning" title="Imprimir Tirilla">
              🖨️
            </button>
          </div>
          <div class="table-result table-scrolld table_all_data">
            <table class="styled-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Usuario</th>
                  <th>Fecha</th>
                  <th>Número</th>
                  <th>Casino</th>
                  <th>Cédula</th>
                </tr>
              </thead>
              <tbody>
                ${filasTablaHTML}
              </tbody>
            </table>
          </div>
        `;
      } else {
        console.log("No se encontró ninguna coincidencia.");
        result_dia_acumula.innerHTML = `No se encontró ninguna coincidencia.`;

        Swal.fire({
          icon: "error",
          title: `Error en la verificación.`,
          text: `No se encontró ninguna coincidencia.`,
        });
      }
    })
    .catch((error) => {
      console.error("Error en la petición:", error);
      result_dia_acumula.innerHTML = `Error al cargar los datos.`;
    });
}

document
  .getElementById("btn_envio_secundario")
  .addEventListener("click", () => {
    getAllData();
  });

function getAllData() {
  let result_dia_acumula = document.getElementById("result_dia_all_tes");
  let load_data_search = document.getElementById("load-data-search");
  let inputBuscar = document.getElementById("numero_bus");

  let url = `https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec?hoja=dinamica`;
  result_dia_acumula.innerHTML = `Cargando...`;
  load_data_search.style.display = "flex";
  inputBuscar.style.display = "none";

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      if (!data || data.length === 0) {
        let loader = document.getElementById("loader");
        if (loader) loader.style.display = "none";
        result_dia_acumula.innerHTML = `Sin Registros`;
        result_dia_acumula.style.display = "flex";
        load_data_search.style.display = "none";
        return;
      }

      let filasTablaHTML = "";
      let contadorFila = 1;

      data.forEach((registro) => {
        let clienteNombre = registro.Nombre || "CLIENTE";
        let casinoNombre = registro.Casino || "";
        let cedulaRegistro = registro.Cedula || "";
        let resultadoTexto = String(registro.Resultado || "");
        let numerosArray = resultadoTexto.split(/[.,]/);

        let horaFormateada = "";
        if (registro.Hora) {
          try {
            horaFormateada = new Date(registro.Hora).toLocaleTimeString(
              "es-CO",
              {
                hour: "2-digit",
                minute: "2-digit",
              },
            );
          } catch (e) {
            horaFormateada = "";
          }
        }
        let fechaStr = registro.Fecha ? registro.Fecha.substring(0, 10) : "";
        let fechaImpresion = fechaStr
          ? `${fechaStr} ${horaFormateada}`
          : new Date().toLocaleString("es-CO");

        numerosArray.forEach((numIndividual) => {
          let numeroLimpio = numIndividual.trim();
          if (numeroLimpio) {
            let numFormateado = String(numeroLimpio).padStart(4, "0");

            filasTablaHTML += `
              <tr>
                <td>${contadorFila++}</td>
                <td>${clienteNombre}</td>
                <td>${fechaImpresion}</td>
                <td><strong>${numFormateado}</strong></td>
                <td>${casinoNombre}</td>
                <td>${cedulaRegistro}</td>
              </tr>
            `;
          }
        });
      });

      result_dia_acumula.innerHTML = `
          <div style="margin-bottom: 10px; text-align: right;">
          </div>
          <div class="table-result table-scrolld table_all_data">
            <table class="styled-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Usuario</th>
                  <th>Fecha</th>
                  <th>Número</th>
                  <th>Casino</th>
                  <th>Cedula</th>
                </tr>
              </thead>
              <tbody>
                ${filasTablaHTML}
              </tbody>
            </table>
          </div>
        `;
      load_data_search.style.display = "none";

      // anterior

      // if (inputBuscar) {
      //   inputBuscar.style.display = "flex";
      //   let nuevoInput = inputBuscar.cloneNode(true);
      //   inputBuscar.parentNode.replaceChild(nuevoInput, inputBuscar);

      //   nuevoInput.addEventListener("keyup", () => {
      //     if (nuevoInput.value.length < 3) {
      //       result_dia_acumula.style.display = "none";
      //       return;
      //     }

      //     const texto = nuevoInput.value.toLowerCase().trim();
      //     const filas = result_dia_acumula.querySelectorAll("tbody tr");

      //     if (texto === "") {
      //       result_dia_acumula.style.display = "none";
      //       return;
      //     } else {
      //       result_dia_acumula.style.display = "flex";
      //     }

      //     const columnas = [4];

      //     filas.forEach((fila) => {
      //       const textoFila = columnas
      //         .map(
      //           (i) =>
      //             fila.querySelector(`td:nth-child(${i})`)?.textContent || "",
      //         )
      //         .join(" ")
      //         .toLowerCase();

      //       fila.style.display = textoFila.includes(texto) ? "" : "none";
      //     });
      //   });
      // }

      // nuevo

      if (inputBuscar) {
        inputBuscar.style.display = "flex";
        let nuevoInput = inputBuscar.cloneNode(true);
        inputBuscar.parentNode.replaceChild(nuevoInput, inputBuscar);

        nuevoInput.addEventListener("keyup", () => {
          if (nuevoInput.value.length < 3) {
            result_dia_acumula.style.display = "none";
            return;
          }

          const texto = nuevoInput.value.toLowerCase().trim().slice(-3);
          const filas = result_dia_acumula.querySelectorAll("tbody tr");

          if (texto === "") {
            result_dia_acumula.style.display = "none";
            return;
          } else {
            result_dia_acumula.style.display = "flex";
          }

          const columnas = [4];

          filas.forEach((fila) => {
            const textoFila = columnas
              .map(
                (i) =>
                  fila.querySelector(`td:nth-child(${i})`)?.textContent || "",
              )
              .join(" ")
              .toLowerCase()
              .trim();
            fila.style.display = textoFila.endsWith(texto) ? "" : "none";
          });
        });
      }
    })
    .catch((error) => {
      console.error("Error en la petición:", error);
      result_dia_acumula.innerHTML = `Error al cargar los datos.`;
    });
}

function imprimirResultadosPOS() {
  let datos = window.datosTirillaActual;
  if (!datos) {
    Swal.fire({ icon: "warning", title: "No hay datos para imprimir" });
    return;
  }

  let contenedor = document.getElementById("print-container");
  if (!contenedor) {
    contenedor = document.createElement("div");
    contenedor.id = "print-container";
    document.body.appendChild(contenedor);
  }

  const fechaCompleta = new Date().toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const [fecha, hora] = fechaCompleta.split(", ");

  let numerosOrdenados = [...datos.numeros].sort(
    (a, b) => Number(a) - Number(b),
  );

  // <span><strong>N ${idx + 1}:</strong></span>
  let numerosTirilla = numerosOrdenados
    .map(
      (num, idx) => `
            <span class="pos-num">${num}</span>
    `,
    )
    .join('<span style="color:#000; font-weight:bold;">|</span>');

  contenedor.innerHTML = `
        <div class="ticket-pos">
            <div class="pos-header">
            <img src="/dinamicas/grandaladdin/resources/Grand-aladdin-Prestige-Logo-otro.png" alt="GrandAladdin">
            <br />    
            <br />    
            <p><strong>PROMO: SORTEO TESLA</strong></p>
                <p>CASINO: ${datos.casino || "GENERAL"}</p>
            </div>
            <div class="pos-divider">--------------------------------</div>
            <div class="pos-info">
                <p><strong>CLIENTE:</strong><strong> ${datos.nombre}</strong></p>
                <p><strong>CÉDULA:</strong> <strong>${datos.cedula}</strong></p>
                <p><strong>FECHA DE IMPRESION:</strong><strong> <br/>${fecha + " - " + hora}</strong></p>
            </div>
            <div class="pos-divider">--------------------------------</div>
            <div class="pos-title">NÚMEROS REGISTRADOS</div>
            <div class="pos-numeros">
                ${numerosTirilla}
            </div>
            <div class="pos-divider">--------------------------------</div>
            <div class="pos-footer">
                <p>TOTAL JUGADAS: ${datos.numeros.length}</p>
                <p>¡Gracias por participar!</p>
                <p>Conserve este tiquete</p>
            </div>
        </div>
    `;

  const logo = contenedor.querySelector("img");

  const ejecutarImpresion = () => {
    setTimeout(() => {
      window.print();
      contenedor.innerHTML = "";
    }, 500);
  };

  if (logo) {
    if (logo.complete) {
      ejecutarImpresion();
    } else {
      logo.onload = ejecutarImpresion;
      logo.onerror = ejecutarImpresion;
    }
  } else {
    ejecutarImpresion();
  }
}

document
  .getElementById("btn_envia_observacion")
  .addEventListener("click", () => {
    handleSenObs();
  });

function handleSenObs() {
  let loader = document.getElementById("loader");
  let casino_observacion = document.getElementById("casino_observacion");
  let descripcion_observacion = document.getElementById(
    "descripcion_observacion",
  );
  let user = inforUser();
  let url = `https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec`;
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

  if (casino_observacion.value == "" || descripcion_observacion.value == "") {
    Swal.fire({
      icon: "warning",
      title: "Campos en Blanco",
    });
    return;
  }

  let data = {
    tipo: "envio_2",
    valor_1: hora,
    valor_2: fecha,
    valor_3: casino_observacion.value,
    valor_4: descripcion_observacion.value,
    valor_5: user.Nombre,
  };

  loader.style.display = "flex";
  fetch(`${url}`, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(data),
  })
    .then((res) => res.text())
    .then(() => {
      loader.style.display = "none";
      casino_observacion.value = "";
      descripcion_observacion.value = "";
      Swal.fire({
        icon: "success",
        title: "Envió Exitoso",
      });
    })
    .catch((error) => {
      loader.style.display = "none";
      Swal.fire({
        icon: "error",
        title: "Error en el Envió",
      });
    });
}

document.getElementById("btn_tabla_premios").addEventListener("click", () => {
  getAllConteo();
});

let datosGlobales = [];

function getAllConteo() {
  let result_dia_acumula = document.getElementById("result_conteo");
  let conteo_por_jugador = document.getElementById("conteo_por_jugador");
  let buscador_cedula = document.getElementById("buscador_cedula");
  let url = `https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec?hoja=dinamica`;

  result_dia_acumula.innerHTML = `Cargando...`;
  // if (conteo_por_jugador) conteo_por_jugador.innerHTML = `Cargando...`;

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      if (!data || data.length === 0) {
        let loader = document.getElementById("loader");
        if (loader) loader.style.display = "none";
        result_dia_acumula.innerHTML = `Sin Registros (0 / 9999)`;
        if (conteo_por_jugador)
          conteo_por_jugador.innerHTML = `Sin registros por jugador.`;
        return;
      }

      datosGlobales = data;
      buscador_cedula.style.display = "flex";
      calcularYMostrarTotalGeneral(datosGlobales);

      renderizarListadoYTabla(datosGlobales, "");
    })
    .catch((error) => {
      console.error("Error en la petición:", error);
      result_dia_acumula.innerHTML = `Error al cargar los datos.`;
      if (conteo_por_jugador)
        conteo_por_jugador.innerHTML = `Error al cargar conteo por jugador.`;
    });
}

function calcularYMostrarTotalGeneral(data) {
  let result_dia_acumula = document.getElementById("result_conteo");
  let numerosRegistradosSet = new Set();
  let totalRegistrosBrutos = 0;

  data.forEach((registro) => {
    let resultadoTexto = String(registro.Resultado || "");
    let numerosArray = resultadoTexto.split(/[.,]/);

    numerosArray.forEach((numIndividual) => {
      let numeroLimpio = numIndividual.trim();
      if (numeroLimpio) {
        totalRegistrosBrutos++;
        let numFormateado = String(numeroLimpio).padStart(4, "0");
        numerosRegistradosSet.add(numFormateado);
      }
    });
  });

  const TOTAL_MAXIMO = 10000;
  let totalOcupados = numerosRegistradosSet.size;
  let totalFaltantes = TOTAL_MAXIMO - totalOcupados;

  result_dia_acumula.innerHTML = `
      <div style="margin-bottom: 15px; text-align: center; font-weight: bold;">
        Conteo de Números (únicos): <span style="color: #28a745;">${totalOcupados}</span> / ${TOTAL_MAXIMO}
        | Faltantes: <span style="color: #dc3545;">${totalFaltantes}</span>
        | Total emitidos: <span>${totalRegistrosBrutos}</span>
      </div>
    `;
}

function renderizarListadoYTabla(data, filtroCedula = "") {
  let conteo_por_jugador = document.getElementById("conteo_por_jugador");
  let filasTablaHTML = "";
  let contadorFila = 1;
  let conteoPorCedula = {};

  let datosFiltrados = data.filter((registro) => {
    if (!filtroCedula) return true;
    let cedulaReg = String(registro.Cedula || "");
    return cedulaReg.toLowerCase().includes(filtroCedula.toLowerCase());
  });

  datosFiltrados.forEach((registro) => {
    let clienteNombre = registro.Nombre || "CLIENTE";
    let casinoNombre = registro.Casino || "";
    let cedulaRegistro = String(registro.Cedula || "SIN_CEDULA");
    let resultadoTexto = String(registro.Resultado || "");
    let numerosArray = resultadoTexto.split(/[.,]/);

    let numerosValidos = numerosArray.filter((num) => num.trim() !== "");
    let cantidadEnRegistro = numerosValidos.length;

    if (!conteoPorCedula[cedulaRegistro]) {
      conteoPorCedula[cedulaRegistro] = {
        nombre: clienteNombre,
        totalNumeros: 0,
      };
    }
    conteoPorCedula[cedulaRegistro].totalNumeros += cantidadEnRegistro;

    let horaFormateada = "";
    if (registro.Hora) {
      try {
        horaFormateada = new Date(registro.Hora).toLocaleTimeString("es-CO", {
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch (e) {
        horaFormateada = "";
      }
    }
    let fechaStr = registro.Fecha ? registro.Fecha.substring(0, 10) : "";
    let fechaImpresion = fechaStr
      ? `${fechaStr} ${horaFormateada}`
      : new Date().toLocaleString("es-CO");

    numerosArray.forEach((numIndividual) => {
      let numeroLimpio = numIndividual.trim();
      if (numeroLimpio) {
        let numFormateado = String(numeroLimpio).padStart(4, "0");

        filasTablaHTML += `
          <tr>
            <td>${contadorFila++}</td>
            <td>${clienteNombre}</td>
            <td>${fechaImpresion}</td>
            <td><strong>${numFormateado}</strong></td>
            <td>${casinoNombre}</td>
            <td>${cedulaRegistro}</td>
          </tr>
        `;
      }
    });
  });

  if (conteo_por_jugador) {
    let arrayJugadores = Object.keys(conteoPorCedula).map((cedula) => {
      return {
        cedula: cedula,
        nombre: conteoPorCedula[cedula].nombre,
        totalNumeros: conteoPorCedula[cedula].totalNumeros,
      };
    });

    arrayJugadores.sort((a, b) => b.totalNumeros - a.totalNumeros);

    if (arrayJugadores.length === 0) {
      conteo_por_jugador.innerHTML = `<div style="color: #6c757d;">No se encontraron registros para esta cédula.</div>`;
    } else {
      let htmlJugadores = `<div style="font-weight: bold; margin-bottom: 8px;">Cant. Números por Cédula (Mayor a Menor): Cant. Participantes : ${Number(arrayJugadores.length)}</div><ul style="list-style: none; padding: 0; margin: 0;">`;

      arrayJugadores.forEach((jugador) => {
        htmlJugadores += `
          <li style="padding: 4px 0; border-bottom: 1px solid #eee;">
            <strong>${jugador.nombre}</strong> (Cédula: ${jugador.cedula}) — 
            <span style="color: #003166;">${jugador.totalNumeros} números</span>
          </li>`;
      });

      htmlJugadores += `</ul>`;
      conteo_por_jugador.innerHTML = htmlJugadores;
    }
  }

  let cuerpoTabla = document.getElementById("tabla_resultados");
  if (cuerpoTabla) {
    cuerpoTabla.innerHTML = filasTablaHTML;
  }
}

function filtrarPorCedulaInput(event) {
  let textoBusqueda = event.target.value;
  renderizarListadoYTabla(datosGlobales, textoBusqueda);
}

function imprimirlast() {
  let datos = window.datosTirillaLast;
  if (!datos) {
    Swal.fire({ icon: "warning", title: "No hay datos para imprimir" });
    return;
  }

  let contenedor = document.getElementById("print-container");
  if (!contenedor) {
    contenedor = document.createElement("div");
    contenedor.id = "print-container";
    document.body.appendChild(contenedor);
  }

  const fechaCompleta = new Date().toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const [fecha, hora] = fechaCompleta.split(", ");

  const arreglo = datos.numeros
    .split(",")
    .map((item) => item.replace(/"/g, ""));

  let numerosOrdenados = [...arreglo].sort((a, b) => Number(a) - Number(b));

  // <span><strong>N ${idx + 1}:</strong></span>
  let numerosTirilla = numerosOrdenados
    .map(
      (num, idx) => `
            <span class="pos-num">${num}</span>
    `,
    )
    .join('<span style="color:#000; font-weight:bold;">|</span>');

  contenedor.innerHTML = `
        <div class="ticket-pos">
            <div class="pos-header">
            <img src="/dinamicas/grandaladdin/resources/Grand-aladdin-Prestige-Logo-otro.png" alt="GrandAladdin">
            <br />    
            <br />    
            <p><strong>PROMO: SORTEO TESLA</strong></p>
                <p>CASINO: ${datos.casino || "GENERAL"}</p>
            </div>
            <div class="pos-divider">--------------------------------</div>
            <div class="pos-info">
                <p><strong>CLIENTE:</strong><strong> ${datos.nombre}</strong></p>
                <p><strong>CÉDULA:</strong> <strong>${datos.cedula}</strong></p>
                <p><strong>FECHA DE IMPRESION:</strong><strong> <br/>${fecha + " - " + hora}</strong></p>
            </div>
            <div class="pos-divider">--------------------------------</div>
            <div class="pos-title">NÚMEROS REGISTRADOS</div>
            <div class="pos-numeros">
                ${numerosTirilla}
            </div>
            <div class="pos-divider">--------------------------------</div>
            <div class="pos-footer">
                <p>TOTAL JUGADAS: ${arreglo.length}</p>
                <p>¡Gracias por participar!</p>
                <p>Conserve este tiquete</p>
            </div>
        </div>
    `;

  const logo = contenedor.querySelector("img");

  const ejecutarImpresion = () => {
    setTimeout(() => {
      window.print();
      contenedor.innerHTML = "";
    }, 500);
  };

  if (logo) {
    if (logo.complete) {
      ejecutarImpresion();
    } else {
      logo.onload = ejecutarImpresion;
      logo.onerror = ejecutarImpresion;
    }
  } else {
    ejecutarImpresion();
  }
}

document.getElementById("btn_send_extrang").addEventListener("click", () => {
  envioCoordi();
});

function envioCoordi() {
  let nombre_extrang = document.getElementById("nombre_extrang");
  let cedula_extrang = document.getElementById("cedula_extrang");
  let casino_extrang = document.getElementById("casino_extrang");
  let Promocion = "Sorteo Tesla";
  if (
    nombre_extrang.value == "" ||
    cedula_extrang.value == "" ||
    casino_extrang.value == ""
  ) {
    Swal.fire({
      icon: "warning",
      title: "Campos en Blanco",
    });
    return;
  }

  let url =
    "https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec";
  const elementosNumeros = document.querySelectorAll(".add_flex");
  if (elementosNumeros.length === 0) {
    Swal.fire({
      icon: "warning",
      title: "Completa los números",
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

  let nombreImpr = nombre_extrang.value;
  let cedulaImpr = cedula_extrang.value;
  let casinoImpr = casino_extrang.value;
  let fechaImpr = fecha + " - " + hora;
  let numeroImpr = String(
    Array.from(elementosNumeros).map((item) => item.textContent),
  );

  let data = {
    tipo: "envio_1",
    valor_1: hora,
    valor_2: fecha,
    valor_3: nombre_extrang.value,
    valor_4: cedula_extrang.value,
    valor_5: casino_extrang.value,
    valor_6: categoria.value,
    valor_7: String(
      Array.from(elementosNumeros).map((item) => item.textContent),
    ),
    valor_8: "",
    valor_9: Promocion,
    valor_10: user.Nombre,
    valor_11: String(inputEscaneo.value),
  };

  loader.style.display = "flex";
  fetch(url, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(data),
  })
    .then((res) => res.text())
    .then(() => {
      loader.style.display = "none";
      nombre_extrang.value = "";
      cedula_extrang.value = "";
      casino_extrang.value = "";
      categoria.value = "";
      inputEscaneo.value = "";
      categoria.classList.remove("item_disable");
      document.getElementById("numeroInput").value = "";
      const contenedor = document.querySelector(".content_numeros_gene");
      contenedor.innerHTML = "";
      if (typeof window.notificarEnvioFirebase === "function") {
        window.notificarEnvioFirebase();
      }
      getAllData();
      Swal.fire({
        title: "Envio Exitoso",
        text: "Quieres imprimir los números enviados",
        icon: "info",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si",
        cancelButtonText: "No",
      }).then((result) => {
        if (result.isConfirmed) {
          window.datosTirillaLast = {
            nombre: nombreImpr,
            cedula: cedulaImpr,
            casino: casinoImpr,
            fecha: fechaImpr,
            numeros: numeroImpr,
          };
          imprimirlast();
        }
      });
    })
    .catch((error) => {
      loader.style.display = "none";
      Swal.fire({
        icon: "error",
        title: "Error en el Envió",
      });
    });
}
