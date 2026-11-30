<?php
header("Content-Type: application/json");

function limpiarSlug(string $valor, string $fallback = "na", int $maxLen = 30): string {
  $valor = trim($valor);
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

function corregirOrientacionExif($img, string $tmpPath, string $mime) {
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

$nombreBuild  = limpiarSlug($_POST["nombre"] ?? "", "sin_nombre", 25);
$horaBuild    = limpiarSlug($_POST["hora"] ?? "", "000000", 12);  
$fechaBuild   = limpiarSlug($_POST["fecha"] ?? "", "00000000", 15);
$usuarioBuild = limpiarSlug($_POST["usuario"] ?? "", "usuario", 25);

$uid = bin2hex(random_bytes(3));

if (!isset($_FILES["build"])) {
  echo json_encode(["status" => "error", "mensaje" => "No llegó archivo"]);
  exit;
}

$file = $_FILES["build"];
if ($file["error"] !== UPLOAD_ERR_OK) {
  echo json_encode(["status" => "error", "mensaje" => "Error subiendo archivo"]);
  exit;
}

$mime = mime_content_type($file["tmp_name"]);
$allowed = ["image/jpeg", "image/png", "image/webp"];
if (!in_array($mime, $allowed, true)) {
  echo json_encode(["status" => "error", "mensaje" => "Formato no permitido"]);
  exit;
}

$MAX_SIZE = 1500;
$QUALITY_WEBP = 80; // Rango válido: 0 a 100

$publicHtml = dirname(__DIR__, 2);
$subPath = "/integrador-v2/uploads/img_promos/promo_vale_mas/";
$dirFs = $publicHtml . $subPath;

if (!is_dir($dirFs) && !mkdir($dirFs, 0755, true)) {
  echo json_encode(["status" => "error", "mensaje" => "No se pudo crear la carpeta destino"]);
  exit;
}

switch ($mime) {
  case "image/jpeg":
    $img = imagecreatefromjpeg($file["tmp_name"]);
    $img = corregirOrientacionExif($img, $file["tmp_name"], $mime);
    break;
  case "image/png":
    $img = imagecreatefrompng($file["tmp_name"]);
    if ($img) {
      imagepalettetotruecolor($img);
    }
    break;
  case "image/webp":
    $img = imagecreatefromwebp($file["tmp_name"]);
    break;
  default:
    echo json_encode(["status" => "error", "mensaje" => "Formato no soportado"]);
    exit;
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

if (!imagewebp($newImg, $pathFs, $QUALITY_WEBP) || !file_exists($pathFs)) {
  imagedestroy($img);
  imagedestroy($newImg);
  echo json_encode(["status" => "error", "mensaje" => "No se guardó el archivo en disco"]);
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