<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
send_security_headers();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
json_response(['ok' => true, 'csrfToken' => csrf_token()]);
