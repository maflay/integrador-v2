metodoprueba();

// const cerrar_comunicado = document.getElementById("cerrar_comunicado");
// cerrar_comunicado.addEventListener("click", () => {
//   document.getElementById("modal_text_intro").style.display = "none";
// });
actionsAcc();
function actionsAcc() {
  const user = metodoprueba();
  const all_card = document.querySelectorAll(".content_text_card_integrador");
  const all_title = document.querySelectorAll(
    ".content_text_card_integrador h3",
  );
  all_card.forEach((card, index) => {});
  if (user.Nivel === 1 || user.Nivel === 2) {
    document.getElementById("all_info").innerHTML =
      ` <a title="Opciones Admin Promotor" class="crear_usuario" href="#crear_usuario"><img
                src="/resource/engranaje.png" alt="Opciones"></a>
        <a class="btn_a_1"
            href="https://docs.google.com/spreadsheets/d/1cDIZJkvZT2afwLahkwNIRQ-TQL3hQPaRC0OHcrrXUvY/edit?gid=976928819#gid=976928819">Información</a>
   `;
  } else if (user.Nivel === 6) {
    document.getElementById("all_info").innerHTML =
      ` <a title="Opciones Admin Promotor" class="crear_usuario" href="#crear_usuario"><img
                src="/resource/engranaje.png" alt="Opciones"></a>
   `;
  }
}
validateshowDes();
function validateshowDes() {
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

  if (fecha == "18/12/2026") {
    document.getElementById("btn_desc_invitaciones").style.display = "flex";
  } else {
    let dateView = metodoprueba();
    if (dateView.Nivel == 1 || dateView.Nivel == 2) {
      document.getElementById("btn_desc_invitaciones").style.display = "flex";
    } else {
      document.getElementById("btn_desc_invitaciones").style.display = "none";
    }
  }
}

document
  .getElementById("btn_desc_invitaciones")
  .addEventListener("click", () => {
    DownData();
  });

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
  const btn = document.getElementById("btn_desc_invitaciones");
  btn.textContent = "Descargando...";
  btn.disabled = true;

  const url =
    "https://script.google.com/macros/s/AKfycbzspw3ONFdt_hZBv3Mw_vBYGzpcGY0-KTuJIU_dWdB9BSu_EcYHHs0jPG4thm5DXe3GYg/exec?hoja=invitaciones";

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
    .finally(() => {
      btn.textContent = "Invitaciones";
      btn.disabled = false;
    });
}
