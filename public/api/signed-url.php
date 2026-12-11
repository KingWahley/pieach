<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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

$bucket = $_GET['bucket'] ?? '';
$path = $_GET['path'] ?? '';

if (!$bucket || !$path) {
  http_response_code(400);
  echo json_encode(['error' => 'Missing bucket or path parameters']);
  exit;
}

$config = loadConfig();
$supabaseUrl = rtrim($config['SUPABASE_URL'] ?? getenv('NEXT_PUBLIC_SUPABASE_URL') ?: '', '/');
$serviceKey = $config['SUPABASE_SERVICE_ROLE_KEY'] ?? getenv('SUPABASE_SERVICE_ROLE_KEY') ?: '';

if (!$supabaseUrl || !$serviceKey) {
  http_response_code(500);
  echo json_encode(['error' => 'Missing server credentials']);
  exit;
}

$encodedPath = implode('/', array_map('rawurlencode', explode('/', ltrim($path, '/'))));
$url = $supabaseUrl . '/storage/v1/object/sign/' . rawurlencode($bucket) . '/' . $encodedPath;

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode(['expiresIn' => 60]),
  CURLOPT_HTTPHEADER => [
    'Authorization: Bearer ' . $serviceKey,
    'apikey: ' . $serviceKey,
    'Content-Type: application/json',
  ],
  CURLOPT_TIMEOUT => 30,
]);

$resp = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($curlErr) {
  http_response_code(500);
  echo json_encode(['error' => $curlErr]);
  exit;
}

$data = json_decode($resp, true);
if ($httpCode < 200 || $httpCode >= 300 || empty($data['signedURL'])) {
  http_response_code(500);
  echo json_encode(['error' => $data['message'] ?? $data['error'] ?? 'Failed to generate signed URL']);
  exit;
}

$signedPath = $data['signedURL'];
$fullSignedUrl = (strpos($signedPath, 'http') === 0)
  ? $signedPath
  : ($supabaseUrl . '/storage/v1' . ((strpos($signedPath, '/') === 0) ? $signedPath : '/' . $signedPath));

echo json_encode(['url' => $fullSignedUrl]);
