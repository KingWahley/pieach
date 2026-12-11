<?php
// Copy this file to config.php (in public_html/api/config.php)
// OR place it outside public_html at /home/<cpanel-user>/pieach-secrets.php
return [
  'SUPABASE_URL' => 'https://your-project.supabase.co',
  'SUPABASE_SERVICE_ROLE_KEY' => 'your-service-role-key',
  'RESEND_API_KEY' => '', // Optional: leave blank to use GoDaddy PHP mail()
  'RESEND_FROM_EMAIL' => 'no-reply@pieach.com',
];
