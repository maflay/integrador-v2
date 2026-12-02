const TIPO_TO_SHEET = {
  //Tipo        Hoja
  dinamica: "DINAMICA",
  observaciones: "OBSERVACIONES",
  nom_din: "NOM_DIN",
  log: "LOG",
  history: "HISTORY"
};

const CPANEL_IMG_ENDPOINT = "https://aladdata.com/dinamicas/promocion-premio-vale-mas/charge_imagen.php";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const tipo = data.tipo;

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (!tipo || !TIPO_TO_SHEET[tipo]) {
      return _json({ error: 'tipo inválido o no soportado' }, 400);
    }

    const sheet = ss.getSheetByName(TIPO_TO_SHEET[tipo]);
    if (!sheet) return _json({ error: 'Hoja no encontrada' }, 404);

    let urlSubida = "";
    if (data.Imagen_Base64) {
      urlSubida = _subirImagenACpanel(data);
    }

    // No guardamos Imagen_Build en la hoja
    delete data.Imagen_Base64;
    delete data.Imagen_Build;

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = headers.map(h => (data[h] ?? ''));

    sheet.appendRow(row);

    return _json({
      status: 'success',
      mensaje: 'Registro guardado correctamente',
      imagenUrl: urlSubida
    });
  } catch (err) {
    return _json({ error: err.message || 'Error interno en doPost' }, 500);
  }
}

function _subirImagenACpanel(data) {
  try {
    const response = UrlFetchApp.fetch(CPANEL_IMG_ENDPOINT, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({
        fileName: data.Imagen_Nombre || "factura.jpg",
        mimeType: data.Imagen_Mime || "image/jpeg",
        base64: data.Imagen_Base64,
        nombre: data.Nombre || "",
        fecha: data.Fecha || "",
        hora: data.Hora || "",
        usuario: data.Usuario || ""
      }),
      muteHttpExceptions: true
    });

    const code = response.getResponseCode();
    const text = response.getContentText();

    if (code < 200 || code >= 300) {
      return "";
    }

    const resJson = JSON.parse(text || "{}");
    return resJson.url || "";
  } catch (err) {
    return "";
  }
}

function _json(payload, status = 200) {
  payload.statusCode = status;
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet;
  const hojaParam = (e && e.parameter && e.parameter.hoja);

  if (/^\d+$/.test(hojaParam)) {
    // número: 1 => primera hoja
    const idx = parseInt(hojaParam, 10) - 1;
    sheet = ss.getSheets()[idx];
  } else {
    // nombre
    sheet = ss.getSheetByName(hojaParam);
  }

  if (!sheet) {
    return _json({ error: `Hoja no encontrada: ${hojaParam}` }, 404);
  }

  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  const nombreBuscada = e.parameter.nombre;
  const casinoBuscado = e.parameter.casino;
  const cedulaBuscada = e.parameter.cedula;
  const numeroBuscado = e.parameter.numero;
  const resultados = [];

  for (let i = 1; i < data.length; i++) {
    const fila = data[i];
    let filaObj = {};
    headers.forEach((h, j) => filaObj[h] = fila[j]);

    const coincideNombre = !nombreBuscada || String(filaObj["Nombre"]) === String(nombreBuscada);
    const coincideCasino = !casinoBuscado || String(filaObj["Casino"]) === String(casinoBuscado);
    const coincideCedula = !cedulaBuscada || String(filaObj["Cedula"]) === String(cedulaBuscada);
    const coincideNumero = !numeroBuscado || String(filaObj['Numero']) === String
    (numeroBuscado);

    if (coincideNombre && coincideCasino && coincideCedula && coincideNumero) {
      resultados.push(filaObj);
    }
  }

  return ContentService.createTextOutput(
    JSON.stringify(resultados)
  ).setMimeType(ContentService.MimeType.JSON);
}

