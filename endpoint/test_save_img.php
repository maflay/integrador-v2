<?php
header("Content-Type: application/json; charset=utf-8");

register_shutdown_function(function () {
  $err = error_get_last();
  if ($err && in_array($err["type"], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
    if (!headers_sent()) {
      http_response_code(500);
    }
    echo json_encode([
      "status" => "error",
      "mensaje" => "Error fatal PHP: " . $err["message"] . " en línea " . $err["line"]
    ]);
  }
});

function limpiarSlug($valor, $fallback = "na", $maxLen = 30) {
  $valor = trim((string)$valor);
  if ($valor === "") {
    return $fallback;
  }

  if (function_exists("iconv")) {
    $transliterado = @iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $valor);
    if ($transliterado !== false) {
      $valor = $transliterado;
    }
  }

  $valor = strtolower($valor);
  $valor = preg_replace('/[^a-z0-9-]+/', '_', $valor);
  $valor = trim($valor, "_-");

  if ($valor === "") {
    return $fallback;
  }

  return substr($valor, 0, $maxLen);
}

function corregirOrientacionExif($img, $tmpPath, $mime) {
  if (!$img || $mime !== "image/jpeg" || !function_exists("exif_read_data")) {
    return $img;
  }

  $exif = @exif_read_data($tmpPath);
  $orientation = (int)($exif["Orientation"] ?? 1);

  switch ($orientation) {
    case 3:
      $rotated = imagerotate($img, 180, 0);
      break;
    case 6:
      $rotated = imagerotate($img, -90, 0);
      break;
    case 8:
      $rotated = imagerotate($img, 90, 0);
      break;
    default:
      return $img;
  }

  if ($rotated !== false) {
    imagedestroy($img);
    return $rotated;
  }

  return $img;
}

if (!function_exists("imagewebp") || !function_exists("imagecreatetruecolor")) {
  echo json_encode(["status" => "error", "mensaje" => "La extensión GD con soporte WebP no está habilitada en PHP"]);
  exit;
}

$rawInput = file_get_contents("php://input");
$jsonData = json_decode($rawInput, true);
$input = is_array($jsonData) ? $jsonData : $_POST;

$nombreBuild  = limpiarSlug($input["nombre"] ?? "", "sin_nombre", 25);
$horaBuild    = limpiarSlug($input["hora"] ?? "", "000000", 12);
$fechaBuild   = limpiarSlug($input["fecha"] ?? "", "00000000", 15);
$usuarioBuild = limpiarSlug($input["usuario"] ?? "", "usuario", 25);

$uid = bin2hex(random_bytes(3));
$tmpPath = null;
$tempCreated = false;

if (!empty($input["base64"])) {
  $base64Clean = $input["base64"];
  if (strpos($base64Clean, ",") !== false) {
    $base64Clean = explode(",", $base64Clean, 2)[1];
  }

  $binary = base64_decode($base64Clean, true);
  if ($binary === false || strlen($binary) === 0) {
    echo json_encode(["status" => "error", "mensaje" => "Base64 inválido"]);
    exit;
  }

  $tmpPath = tempnam(sys_get_temp_dir(), "pvm_");
  if ($tmpPath === false || file_put_contents($tmpPath, $binary) === false) {
    echo json_encode(["status" => "error", "mensaje" => "No se pudo crear archivo temporal"]);
    exit;
  }
  $tempCreated = true;
} elseif (isset($_FILES["build"])) {
  $file = $_FILES["build"];
  if ($file["error"] !== UPLOAD_ERR_OK) {
    echo json_encode(["status" => "error", "mensaje" => "Error subiendo archivo (código " . $file["error"] . ")"]);
    exit;
  }
  $tmpPath = $file["tmp_name"];
} else {
  echo json_encode(["status" => "error", "mensaje" => "No llegó archivo"]);
  exit;
}

$mime = "";
if (function_exists("finfo_open")) {
  $finfo = @finfo_open(FILEINFO_MIME_TYPE);
  if ($finfo) {
    $detected = @finfo_file($finfo, $tmpPath);
    finfo_close($finfo);
    if (is_string($detected) && $detected !== "") {
      $mime = $detected;
    }
  }
}

if ($mime === "" && function_exists("mime_content_type")) {
  $detected = @mime_content_type($tmpPath);
  if (is_string($detected) && $detected !== "") {
    $mime = $detected;
  }
}

if ($mime === "" && isset($_FILES["build"]["name"])) {
  $ext = strtolower(pathinfo((string)$_FILES["build"]["name"], PATHINFO_EXTENSION));
  $extMap = [
    "jpg"  => "image/jpeg",
    "jpeg" => "image/jpeg",
    "png"  => "image/png",
    "webp" => "image/webp",
  ];
  if (isset($extMap[$ext])) {
    $mime = $extMap[$ext];
  }
}

$allowed = ["image/jpeg", "image/png", "image/webp"];
if (!in_array($mime, $allowed, true)) {
  if ($tempCreated && file_exists($tmpPath)) @unlink($tmpPath);
  echo json_encode(["status" => "error", "mensaje" => "Formato no permitido: " . ($mime ?: "no detectado")]);
  exit;
}

$MAX_SIZE = 1500;
$QUALITY_WEBP = 80;

$docRoot = rtrim($_SERVER["DOCUMENT_ROOT"] ?? "", "/");
$carpetasPermitidas = [
  "test_img" => "/uploads/img_promos/test_img/",
  "gana_max" => "/uploads/img_promos/gana_max/",
  "premio_vale" => "/uploads/img_promos/premio_vale/",
];

$carpetaSolicitada = strtolower(trim((string)($input["carpeta"] ?? "test_img")));
$subPath = $carpetasPermitidas[$carpetaSolicitada] ?? $carpetasPermitidas["test_img"];

$projectRoot = dirname(__DIR__, 1);
$dirFs = $projectRoot . $subPath;

if (!is_dir($dirFs) && !@mkdir($dirFs, 0755, true)) {
  if ($tempCreated && file_exists($tmpPath)) @unlink($tmpPath);
  echo json_encode(["status" => "error", "mensaje" => "No se pudo crear la carpeta destino en: " . $dirFs]);
  exit;
}

switch ($mime) {
  case "image/jpeg":
    $img = @imagecreatefromjpeg($tmpPath);
    $img = corregirOrientacionExif($img, $tmpPath, $mime);
    break;
  case "image/png":
    $img = @imagecreatefrompng($tmpPath);
    if ($img && function_exists("imagepalettetotruecolor")) {
      @imagepalettetotruecolor($img);
    }
    break;
  case "image/webp":
    $img = @imagecreatefromwebp($tmpPath);
    break;
  default:
    if ($tempCreated && file_exists($tmpPath)) @unlink($tmpPath);
    echo json_encode(["status" => "error", "mensaje" => "Formato no soportado"]);
    exit;
}

if ($tempCreated && file_exists($tmpPath)) {
  @unlink($tmpPath);
}

if (!$img) {
  echo json_encode(["status" => "error", "mensaje" => "No se pudo leer la imagen"]);
  exit;
}

$w = imagesx($img);
$h = imagesy($img);

$ratio = min($MAX_SIZE / $w, $MAX_SIZE / $h, 1);
$newW = max(1, (int)($w * $ratio));
$newH = max(1, (int)($h * $ratio));

$newImg = imagecreatetruecolor($newW, $newH);
imagealphablending($newImg, false);
imagesavealpha($newImg, true);
$transparent = imagecolorallocatealpha($newImg, 0, 0, 0, 127);
imagefilledrectangle($newImg, 0, 0, $newW, $newH, $transparent);

imagecopyresampled($newImg, $img, 0, 0, 0, 0, $newW, $newH, $w, $h);

$name = "promo_{$nombreBuild}_{$fechaBuild}_{$horaBuild}_{$usuarioBuild}_{$uid}.webp";
$pathFs = $dirFs . $name;

if (!@imagewebp($newImg, $pathFs, $QUALITY_WEBP) || !file_exists($pathFs)) {
  imagedestroy($img);
  imagedestroy($newImg);
  echo json_encode(["status" => "error", "mensaje" => "No se guardó el archivo en disco en: " . $pathFs]);
  exit;
}

imagedestroy($img);
imagedestroy($newImg);

$scheme = (!empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off") ? "https://" : "http://";
$url = $scheme . $_SERVER["HTTP_HOST"] . $subPath . $name;

echo json_encode([
  "status" => "success",
  "url" => $url,
  "saved_path" => $pathFs,
  "size_kb" => round(filesize($pathFs) / 1024, 1)
]);