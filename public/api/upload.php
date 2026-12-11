<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method not allowed']);
  exit;
}

function loadConfig() {
  $outsidePath = dirname(__DIR__, 2) . '/pieach-secrets.php';
  if (file_exists($outsidePath)) {
    return require $outsidePath;
  }
  $localPath = __DIR__ . '/config.php';
  if (file_exists($localPath)) {
    return require $localPath;
  }
  return [];
}

$config = loadConfig();
$supabaseUrl = rtrim($config['SUPABASE_URL'] ?? getenv('NEXT_PUBLIC_SUPABASE_URL') ?: '', '/');
$serviceKey = $config['SUPABASE_SERVICE_ROLE_KEY'] ?? getenv('SUPABASE_SERVICE_ROLE_KEY') ?: '';

if (!$supabaseUrl || !$serviceKey) {
  http_response_code(500);
  echo json_encode(['error' => 'Missing server credentials. Configure public_html/api/config.php or pieach-secrets.php.']);
  exit;
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
  http_response_code(400);
  echo json_encode(['error' => 'No file provided or upload error']);
  exit;
}

$bucket = preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['bucket'] ?? 'media') ?: 'media';
$folder = trim($_POST['folder'] ?? '', '/');

$file = $_FILES['file'];
$origName = $file['name'] ?? 'upload.bin';
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION) ?: 'bin');
$fileNameBase = round(microtime(true) * 1000) . '_' . substr(bin2hex(random_bytes(5)), 0, 7);
$fileName = $fileNameBase . '.' . $ext;
$filePath = $folder !== '' ? ($folder . '/' . $fileName) : $fileName;

function uploadToSupabase($supabaseUrl, $serviceKey, $bucket, $objectPath, $tmpFile, $mimeType) {
  $encodedPath = implode('/', array_map('rawurlencode', explode('/', $objectPath)));
  $url = $supabaseUrl . '/storage/v1/object/' . rawurlencode($bucket) . '/' . $encodedPath;
  $content = file_get_contents($tmpFile);

  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CUSTOMREQUEST => 'POST',
    CURLOPT_POSTFIELDS => $content,
    CURLOPT_HTTPHEADER => [
      'Authorization: Bearer ' . $serviceKey,
      'apikey: ' . $serviceKey,
      'Content-Type: ' . ($mimeType ?: 'application/octet-stream'),
      'cache-control: 31536000',
      'x-upsert: true',
    ],
    CURLOPT_TIMEOUT => 60,
  ]);
  $resp = curl_exec($ch);
  $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $curlErr = curl_error($ch);
  curl_close($ch);

  if ($curlErr) {
    return ['ok' => false, 'error' => $curlErr];
  }
  if ($httpCode < 200 || $httpCode >= 300) {
    $decoded = json_decode($resp, true);
    $msg = $decoded['message'] ?? $decoded['error'] ?? ('Supabase upload failed with HTTP ' . $httpCode);
    return ['ok' => false, 'error' => $msg];
  }
  return ['ok' => true];
}

$mainRes = uploadToSupabase($supabaseUrl, $serviceKey, $bucket, $filePath, $file['tmp_name'], $file['type'] ?? 'application/octet-stream');
if (!$mainRes['ok']) {
  http_response_code(500);
  echo json_encode(['error' => $mainRes['error']]);
  exit;
}

if (isset($_FILES['thumbnail']) && $_FILES['thumbnail']['error'] === UPLOAD_ERR_OK) {
  $thumb = $_FILES['thumbnail'];
  $thumbName = $fileNameBase . '_thumb.' . $ext;
  $thumbPath = $folder !== '' ? ($folder . '/' . $thumbName) : $thumbName;
  uploadToSupabase($supabaseUrl, $serviceKey, $bucket, $thumbPath, $thumb['tmp_name'], $thumb['type'] ?? 'image/jpeg');
}

$encodedPublicPath = implode('/', array_map('rawurlencode', explode('/', $filePath)));
$publicUrl = $supabaseUrl . '/storage/v1/object/public/' . rawurlencode($bucket) . '/' . $encodedPublicPath;

echo json_encode(['success' => true, 'url' => $publicUrl]);
