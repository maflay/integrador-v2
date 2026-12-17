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

// function validateshowDes() {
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

//   if (fecha == "18/12/2026") {
//     // document.getElementById("btn_desc_invitaciones").style.display = "flex";
//     document.querySelector(".content_invitacion_card").style.display = "flex";
//   } else {
//     let dateView = metodoprueba();
//     if (dateView.Nivel == 1 || dateView.Nivel == 2) {
//       // document.getElementById("btn_desc_invitaciones").style.display = "flex";
//       document.querySelector(".content_invitacion_card").style.display = "flex";
//     } else {
//       // document.getElementById("btn_desc_invitaciones").style.display = "none";
//       document.querySelector(".content_invitacion_card").style.display = "none";
//     }
//   }
// }
