<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method not allowed']);
  exit;
}

function loadConfig() {
  $outsidePath = dirname(__DIR__, 3) . '/pieach-secrets.php';
  if (file_exists($outsidePath)) {
    return require $outsidePath;
  }
  $localPath = dirname(__DIR__) . '/config.php';
  if (file_exists($localPath)) {
    return require $localPath;
  }
  return [];
}

$body = json_decode(file_get_contents('php://input'), true) ?: [];
$clientName = htmlspecialchars($body['clientName'] ?? 'Client', ENT_QUOTES, 'UTF-8');
$clientEmail = filter_var($body['clientEmail'] ?? '', FILTER_VALIDATE_EMAIL);
$preferredDate = $body['preferredDate'] ?? '';
$preferredTime = htmlspecialchars($body['preferredTime'] ?? '', ENT_QUOTES, 'UTF-8');
$service = htmlspecialchars($body['service'] ?? 'Consultation', ENT_QUOTES, 'UTF-8');

if (!$clientEmail) {
  http_response_code(400);
  echo json_encode(['error' => 'Missing or invalid client email']);
  exit;
}

$timestamp = strtotime($preferredDate);
$formattedDate = $timestamp ? date('l, F j, Y', $timestamp) : htmlspecialchars($preferredDate, ENT_QUOTES, 'UTF-8');
$year = date('Y');
$emailSubject = "Appointment Confirmed: {$service} with Pieach";

$emailHtml = "
  <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;\">
    <div style=\"text-align: center; margin-bottom: 24px;\">
      <h2 style=\"color: #420C0C; margin: 0;\">Appointment Confirmed</h2>
      <p style=\"color: #8b7355; font-size: 14px; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 0.1em;\">Pieach Architects</p>
    </div>
    <p style=\"font-size: 15px; color: #333; line-height: 1.5;\">Dear {$clientName},</p>
    <p style=\"font-size: 15px; color: #333; line-height: 1.5;\">We are pleased to inform you that your appointment request has been approved and confirmed. Here are your schedule coordinates:</p>
    <div style=\"background-color: #FAF6EE; padding: 18px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #8b7355;\">
      <table style=\"width: 100%; border-collapse: collapse;\">
        <tr>
          <td style=\"padding: 6px 0; font-size: 14px; color: #555; font-weight: bold; width: 120px;\">Service:</td>
          <td style=\"padding: 6px 0; font-size: 14px; color: #333;\">{$service}</td>
        </tr>
        <tr>
          <td style=\"padding: 6px 0; font-size: 14px; color: #555; font-weight: bold;\">Date:</td>
          <td style=\"padding: 6px 0; font-size: 14px; color: #333;\">{$formattedDate}</td>
        </tr>
        <tr>
          <td style=\"padding: 6px 0; font-size: 14px; color: #555; font-weight: bold;\">Time:</td>
          <td style=\"padding: 6px 0; font-size: 14px; color: #333;\">{$preferredTime}</td>
        </tr>
      </table>
    </div>
    <p style=\"font-size: 13px; color: #666; line-height: 1.5; font-style: italic;\">
      Note: If this is a virtual session, a calendar invitation containing the meeting coordinate links (Google Meet / Zoom) will be sent to your inbox shortly.
    </p>
    <hr style=\"border: 0; border-top: 1px solid #e0e0e0; margin: 24px 0;\" />
    <div style=\"text-align: center; font-size: 12px; color: #888;\">
      <p style=\"margin: 0 0 4px 0;\">&copy; {$year} Pieach. All rights reserved.</p>
      <p style=\"margin: 0;\">Designing Spaces With Purpose.</p>
    </div>
  </div>
";

$config = loadConfig();
$resendApiKey = $config['RESEND_API_KEY'] ?? getenv('RESEND_API_KEY') ?: '';
$fromEmail = $config['RESEND_FROM_EMAIL'] ?? getenv('RESEND_FROM_EMAIL') ?: 'no-reply@pieach.com';

if ($resendApiKey) {
  $ch = curl_init('https://api.resend.com/emails');
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode([
      'from' => $fromEmail,
      'to' => [$clientEmail],
      'subject' => $emailSubject,
      'html' => $emailHtml,
    ]),
    CURLOPT_HTTPHEADER => [
      'Authorization: Bearer ' . $resendApiKey,
      'Content-Type: application/json',
    ],
    CURLOPT_TIMEOUT => 30,
  ]);
  $resp = curl_exec($ch);
  $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $curlErr = curl_error($ch);
  curl_close($ch);

  if ($curlErr || $httpCode < 200 || $httpCode >= 300) {
    http_response_code(400);
    echo json_encode(['error' => $curlErr ?: $resp]);
    exit;
  }

  echo json_encode(['success' => true, 'message' => 'Email sent successfully via Resend']);
  exit;
}

// Fallback: send via GoDaddy cPanel PHP mail()
$headers = [
  'MIME-Version: 1.0',
  'Content-type: text/html; charset=UTF-8',
  'From: Pieach Architects <' . $fromEmail . '>',
];

$sent = @mail($clientEmail, $emailSubject, $emailHtml, implode("\r\n", $headers));
if (!$sent) {
  http_response_code(500);
  echo json_encode(['error' => 'Failed to send email via server mail()']);
  exit;
}

echo json_encode(['success' => true, 'message' => 'Email sent successfully']);
