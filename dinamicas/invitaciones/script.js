window.addEventListener("load", () => {
  document.getElementById("loader").style.display = "none";
});

const API_URL =
  "https://script.google.com/macros/s/AKfycbzfsHxUw0MWY_858VLAxXB-q801n_2h_dhfAy87l2ty4HD0Z9DwFpabrExLlhgBda2C/exec";
const GET_URL = `${API_URL}?hoja=invitaciones`;

GetAllInvitaciones();

function formatearFecha(fechaStr) {
  if (!fechaStr) return "";
  const d = new Date(fechaStr);
  if (isNaN(d.getTime())) return fechaStr;

  const anio = d.getUTCFullYear();
  const mes = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dia = String(d.getUTCDate()).padStart(2, "0");
  return `${dia}/${mes}/${anio}`;
}

function formatearHora(horaStr) {
  if (!horaStr) return "";

  if (typeof horaStr === "string" && /^\d{1,2}:\d{2}(:\d{2})?$/.test(horaStr)) {
    return horaStr;
  }

  let d = new Date(horaStr);
  if (isNaN(d.getTime())) {
    d = new Date(`1970-01-01T${horaStr}`);
  }

  if (!isNaN(d.getTime())) {
    return d.toLocaleTimeString("es-CO", {
      timeZone: "America/Bogota",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  }

  return horaStr;
}

function GetAllInvitaciones() {
  const container = document.getElementById("__result_invitaciones__");
  if (!container) return;

  container.innerHTML = "Cargando...";
  let inputBuscar = document.getElementById("numero_bus");
  fetch(GET_URL)
    .then((res) => res.json())
    .then((data) => {
      const registros = [...data].sort((a, b) =>
        String(a.Nombre_invi ?? "").localeCompare(
          String(b.Nombre_invi ?? ""),
          "es",
          { sensitivity: "base" },
        ),
      );
      container.innerHTML = `
        <div class="table-result table-scrolld">
          <table class="styled-table">
            <thead>
              <tr>
                <th># Registro</th>
                <th>Cod. Reserva</th>
                <th>Nombre Invitado</th>
                <th>De Parte de</th>
                <th>Fecha de Reg.</th>
                <th>Hora de Reg.</th>
                <th>Telefono</th>
                <th>Asistio</th>
                <th># Bono</th>
                <th>Cédula</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${registros
                .map((registro, i) => {
                  const tienePremio = Boolean(registro.Bono);
                  const telefonoEscapado = encodeURIComponent(
                    String(registro.Celular_invi ?? "").trim(),
                  );

                  return `
                    <tr>
                      <td>${i + 1}</td>
                      <td>${registro.Codigo_reserva ?? ""}</td>
                      <td>${registro.Nombre_invi ?? ""}</td>
                      <td>${registro.De_parte_de ?? ""}</td>
                      <td>${formatearFecha(registro.Fecha)}</td>
                      <td>${formatearHora(registro.Hora)}</td>
                      <td>${registro.Celular_invi}</td>
                      <td>
                        ${
                          registro.Asistio
                            ? registro.Asistio
                            : `
                              <select name="asistio_${i}" id="select-asistio-${i}">
                                <option value="">Asistio</option>
                                <option value="Si">Si</option>
                                <option value="No">No</option>
                              </select>
                            `
                        }
                      </td>
                      <td>
                        ${
                          registro.Bono
                            ? registro.Bono
                            : `
                              <input
                                class="table_input_bono_portal"
                                type="text"
                                id="input-bono-${i}"
                                value=""
                                placeholder="# bono"
                              />
                            `
                        }
                      </td>
                      <td>
                        ${
                          registro.Cedula
                            ? registro.Cedula
                            : `
                              <input
                                class="table_input_bono_portal"
                                type="text"
                                id="input-cedula-${i}"
                                value=""
                                placeholder="# Cédula"
                              />
                            `
                        }
                      </td>
                      <td>
                        ${
                          tienePremio
                            ? "Ya tiene premio"
                            : `
                              <button
                                class="table_btn_enviar_bono"
                                type="button"
                                onclick="actualizarRegistro('${telefonoEscapado}', ${i}, this)"
                              >
                                Guardar
                              </button>
                            `
                        }
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById("btn_down").style.display = "flex";

      if (inputBuscar) {
        inputBuscar.style.display = "flex";
        let nuevoInput = inputBuscar.cloneNode(true);
        inputBuscar.parentNode.replaceChild(nuevoInput, inputBuscar);

        nuevoInput.addEventListener("keyup", () => {
          const texto = nuevoInput.value.toLowerCase().trim();
          const filas = container.querySelectorAll("tbody tr");

          const columnas = [2];

          filas.forEach((fila) => {
            const textoFila = columnas
              .map(
                (colIdx) =>
                  fila.querySelector(`td:nth-child(${colIdx})`)?.textContent ||
                  "",
              )
              .join(" ")
              .toLowerCase();

            fila.style.display = textoFila.includes(texto) ? "" : "none";
          });
        });
      }
    })
    .catch((err) => {
      console.error("Error cargando invitaciones:", err);
      container.innerHTML = "Error al cargar los registros.";
    });
}

async function actualizarRegistro(telefonoEncoded, index, btnElement) {
  const telefono = decodeURIComponent(telefonoEncoded || "").trim();
  const inputBono = document.getElementById(`input-bono-${index}`);
  const inputCedula = document.getElementById(`input-cedula-${index}`);
  const selectAsistio = document.getElementById(`select-asistio-${index}`);

  const bono = inputBono ? inputBono.value.trim() : "";
  const cedula = inputCedula ? inputCedula.value.trim() : "";
  const asistio = selectAsistio ? selectAsistio.value : "";

  if (!telefono) {
    alert("Este registro no tiene un número de teléfono válido para validar.");
    return;
  }

  if (!asistio && !bono && !cedula) {
    alert(
      "Selecciona si asistió o ingresa un número de bono antes de guardar.",
    );
    return;
  }

  const payload = {
    action: "actualizar",
    tipo: "invitaciones",
    Celular_invi: telefono,
  };

  if (asistio) payload.Asistio = asistio;
  if (bono) payload.Bono = bono;
  if (cedula) payload.Cedula = cedula;

  const textoOriginal = btnElement ? btnElement.textContent : "Guardar";
  if (btnElement) {
    btnElement.disabled = true;
    btnElement.textContent = "Guardando...";
  }

  try {
    const resp = await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(payload),
    });

    const resultado = await resp.text();
    Swal.fire({
      icon: "success",
      title: "Asistencia Enviada",
      allowOutsideClick: false,
    }).then((res) => {
      if (res.isConfirmed) {
        GetAllInvitaciones();
      }
    });
  } catch (error) {
    console.error("Error al actualizar:", error);
    alert("Ocurrió un error de red al actualizar el registro.");
    if (btnElement) {
      btnElement.disabled = false;
      btnElement.textContent = textoOriginal;
    }
  }
}

function exportarExcelAgrupado(data) {
  const registros = Array.isArray(data) ? data : data?.data || [];

  if (registros.length === 0) {
    alert("No hay invitaciones para descargar.");
    return;
  }

  const grupos = registros.reduce((acc, item) => {
    const responsable = (item.De_parte_de || "Sin asignar").trim();
    if (!acc[responsable]) acc[responsable] = [];
    acc[responsable].push(item);
    return acc;
  }, {});

  const formatearFila = (inv) => ({
    "Código Reserva": inv.Codigo_reserva || "",
    "Nombre del Invitado": inv.Nombre_invi || "",
    "De parte de": (inv.De_parte_de || "Sin asignar").trim(),
    // Indicativo: inv.Indicativo || "",
    Celular: inv.Celular_invi || "",
    // "Aceptó T&C": inv.Acepto_t_y_c ? "Sí" : "No",
    Fecha: inv.Fecha
      ? new Date(inv.Fecha).toLocaleDateString("es-CO", { timeZone: "UTC" })
      : "",
    Hora: inv.Hora || "",
    Asistencia: "",
    "# Bono": "",
  });

  const wb = XLSX.utils.book_new();

  const filasTotales = Object.keys(grupos)
    .sort()
    .flatMap((responsable) => grupos[responsable].map(formatearFila));

  const wsGeneral = XLSX.utils.json_to_sheet(filasTotales);
  XLSX.utils.book_append_sheet(wb, wsGeneral, "Todas_Agrupadas");

  Object.keys(grupos)
    .sort()
    .forEach((responsable) => {
      const filasGrupo = grupos[responsable].map(formatearFila);
      const wsGrupo = XLSX.utils.json_to_sheet(filasGrupo);

      const nombreHoja =
        responsable.replace(/[\\/?*[\]:]/g, "").substring(0, 31) ||
        "Sin_asignar";

      XLSX.utils.book_append_sheet(wb, wsGrupo, nombreHoja);
    });

  const fechaHoy = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Invitaciones_${fechaHoy}.xlsx`);
}

function DownData() {
  const url = GET_URL;

  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error("Error al consultar los datos");
      return res.json();
    })
    .then((data) => {
      exportarExcelAgrupado(data);
    })
    .catch((err) => {
      console.error(err);
      alert("Ocurrió un error al descargar el Excel.");
    })
    .finally(() => {});
}
