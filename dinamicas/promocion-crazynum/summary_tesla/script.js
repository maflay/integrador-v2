window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

document.getElementById("consulta_num").addEventListener("click", () => {
  document.getElementById("view_consulta_num").style.display = "flex";
  document.getElementById("view_consulta_doc").style.display = "none";
  document.getElementById("view_consulta_cont").style.display = "none";
});

document.getElementById("consulta_doc").addEventListener("click", () => {
  document.getElementById("view_consulta_num").style.display = "none";
  document.getElementById("view_consulta_doc").style.display = "flex";
  document.getElementById("view_consulta_cont").style.display = "none";
});

document.getElementById("consulta_cont").addEventListener("click", () => {
  document.getElementById("view_consulta_num").style.display = "none";
  document.getElementById("view_consulta_doc").style.display = "none";
  document.getElementById("view_consulta_cont").style.display = "flex";
});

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

getAllData();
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

      if (inputBuscar) {
        inputBuscar.style.display = "flex";
        let nuevoInput = inputBuscar.cloneNode(true);
        inputBuscar.parentNode.replaceChild(nuevoInput, inputBuscar);

        nuevoInput.addEventListener("keyup", () => {
          if (nuevoInput.value.length < 4) {
            result_dia_acumula.style.display = "none";
            return;
          }

          const texto = nuevoInput.value.toLowerCase().trim();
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
              .toLowerCase();

            fila.style.display = textoFila.includes(texto) ? "" : "none";
          });
        });
      }
    })
    .catch((error) => {
      console.error("Error en la petición:", error);
      result_dia_acumula.innerHTML = `Error al cargar los datos.`;
    });
}

getAllConteo();
function getAllConteo() {
  let result_dia_acumula = document.getElementById("result_conteo");
  let conteo_por_jugador = document.getElementById("conteo_por_jugador");
  let buscador_cedula = document.getElementById("buscador_cedula");
  let url = `https://script.google.com/macros/s/AKfycbwplk_G2VgnwPXupvc2vyA0WpcguP514S-5irHySvN17RbDhOdLbuX5T-rN8j-59EYPqw/exec?hoja=dinamica`;

  result_dia_acumula.innerHTML = `Cargando...`;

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

  data.forEach((registro) => {
    let resultadoTexto = String(registro.Resultado || "");
    let numerosArray = resultadoTexto.split(/[.,]/);

    numerosArray.forEach((numIndividual) => {
      let numeroLimpio = numIndividual.trim();
      if (numeroLimpio) {
        let numFormateado = String(numeroLimpio).padStart(4, "0");
        numerosRegistradosSet.add(numFormateado);
      }
    });
  });

  const TOTAL_MAXIMO = 9999;
  let totalOcupados = numerosRegistradosSet.size;
  let totalFaltantes = TOTAL_MAXIMO - totalOcupados;

  result_dia_acumula.innerHTML = `
      <div style="margin-bottom: 15px; text-align: center; font-weight: bold;">
        Conteo de Números: <span style="color: #28a745;">${totalOcupados}</span> / ${TOTAL_MAXIMO} 
        | Faltantes: <span style="color: #dc3545;">${totalFaltantes}</span>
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
      let htmlJugadores = `<div style="font-weight: bold; margin-bottom: 8px;">Cant. Números por Cédula (Mayor a Menor): Cant. Participantes : ${Number(arrayJugadores.length) + 1}</div><ul style="list-style: none; padding: 0; margin: 0;">`;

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

function exportarVistaActivaAExcel() {
  const viewNum = document.getElementById("view_consulta_num");
  const viewDoc = document.getElementById("view_consulta_doc");
  const viewCont = document.getElementById("view_consulta_cont");

  let datosParaExcel = [];
  let nombreArchivo = "Reporte.xlsx";

  const extraerFilasTabla = (tabla) => {
    const filas = [];
    if (!tabla) return filas;

    const encabezados = Array.from(tabla.querySelectorAll("thead th")).map(
      (th) => th.innerText.trim(),
    );
    if (encabezados.length > 0) filas.push(encabezados);

    const trs = tabla.querySelectorAll("tbody tr");
    trs.forEach((tr) => {
      if (tr.style.display !== "none") {
        const celdas = Array.from(tr.querySelectorAll("td")).map((td) =>
          td.innerText.trim(),
        );
        if (celdas.length > 0) filas.push(celdas);
      }
    });
    return filas;
  };

  if (viewNum && getComputedStyle(viewNum).display === "flex") {
    const tabla = viewNum.querySelector("table");
    datosParaExcel = extraerFilasTabla(tabla);
    nombreArchivo = "Consulta_Por_Cedula.xlsx";
  } else if (viewDoc && getComputedStyle(viewDoc).display === "flex") {
    const tabla = viewDoc.querySelector("table");
    datosParaExcel = extraerFilasTabla(tabla);
    nombreArchivo = "Consulta_Por_Numero.xlsx";
  } else if (viewCont && getComputedStyle(viewCont).display === "flex") {
    const filtro =
      document.getElementById("buscador_cedula")?.value.toLowerCase().trim() ||
      "";

    if (typeof datosGlobales !== "undefined" && datosGlobales.length > 0) {
      let conteoPorCedula = {};

      datosGlobales.forEach((registro) => {
        let cedulaReg = String(registro.Cedula || "SIN_CEDULA");
        if (filtro && !cedulaReg.toLowerCase().includes(filtro)) return;

        let nombre = registro.Nombre || "CLIENTE";
        let numerosValidos = String(registro.Resultado || "")
          .split(/[.,]/)
          .filter((n) => n.trim() !== "");

        if (!conteoPorCedula[cedulaReg]) {
          conteoPorCedula[cedulaReg] = {
            Nombre: nombre,
            Cedula: cedulaReg,
            Total_Numeros: 0,
          };
        }
        conteoPorCedula[cedulaReg].Total_Numeros += numerosValidos.length;
      });

      const listaOrdenada = Object.values(conteoPorCedula).sort(
        (a, b) => b.Total_Numeros - a.Total_Numeros,
      );

      datosParaExcel.push(["#", "Usuario", "Cédula", "Cantidad de Números"]);
      listaOrdenada.forEach((item, index) => {
        datosParaExcel.push([
          index + 1,
          item.Nombre,
          item.Cedula,
          item.Total_Numeros,
        ]);
      });
    }
    nombreArchivo = "Conteo_Por_Jugador.xlsx";
  }

  if (datosParaExcel.length <= 1) {
    Swal.fire({
      icon: "warning",
      title: "Sin datos para exportar",
      text: "No hay resultados visibles en la vista actual.",
    });
    return;
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(datosParaExcel);
  XLSX.utils.book_append_sheet(wb, ws, "Resultados");
  XLSX.writeFile(wb, nombreArchivo);
}
