<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
require_once PRIVATE_ROOT . '/mailer.php';
send_security_headers();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
$siteSettings = load_base_content();
if (!get_path($siteSettings, 'settings.contactFormEnabled', true)) json_response(['ok' => false, 'error' => 'Inquiries are temporarily paused.'], 503);

$raw = file_get_contents('php://input'); $payload = [];
if (str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) { try { $payload = decode_json_object($raw ?: '{}'); } catch (Throwable) { json_response(['ok' => false, 'error' => 'Invalid request.'], 400); } }
else $payload = $_POST;
$token = $payload['csrfToken'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null);
if (!csrf_is_valid(is_string($token) ? $token : null)) json_response(['ok' => false, 'error' => 'Security validation failed.'], 419);
if (normalize_text($payload['website'] ?? '', 200) !== '') json_response(['ok' => true, 'message' => 'Inquiry received.']);
if (!rate_limit('public_inquiry', client_hash(), 5, 3600)) json_response(['ok' => false, 'error' => 'Too many inquiries were submitted. Please try again later.'], 429);

$allowedTypes = ['Acting opportunity','Modeling booking','Brand campaign','Editorial collaboration','Production / casting','Other'];
$inquiry = [
    'name' => normalize_text($payload['name'] ?? '', 120), 'email' => strtolower(normalize_text($payload['email'] ?? '', 190)),
    'phone' => normalize_text($payload['phone'] ?? '', 50), 'company' => normalize_text($payload['company'] ?? '', 150),
    'inquiry_type' => normalize_text($payload['type'] ?? '', 80), 'project_date' => normalize_text($payload['date'] ?? '', 10),
    'project_location' => normalize_text($payload['location'] ?? '', 150), 'budget_range' => normalize_text($payload['budget'] ?? '', 100),
    'message' => normalize_text($payload['message'] ?? '', 5000),
];
$date = $inquiry['project_date'];
if ($date !== '' && !DateTimeImmutable::createFromFormat('Y-m-d', $date)) json_response(['ok' => false, 'error' => 'Please provide a valid project date.'], 422);
if ($inquiry['name'] === '' || !filter_var($inquiry['email'], FILTER_VALIDATE_EMAIL) || !in_array($inquiry['inquiry_type'], $allowedTypes, true) || mb_strlen($inquiry['message']) < 10 || ($payload['consent'] ?? '') !== 'yes') json_response(['ok' => false, 'error' => 'Please complete all required fields correctly.'], 422);

try {
    $statement = db()->prepare('INSERT INTO inquiries (name,email,phone,company,inquiry_type,project_date,project_location,budget_range,message,ip_hash,user_agent,mail_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
    $mailStatus = config('smtp.enabled', false) ? 'queued' : 'not_configured';
    $statement->execute([$inquiry['name'],$inquiry['email'],$inquiry['phone'],$inquiry['company'],$inquiry['inquiry_type'],$date ?: null,$inquiry['project_location'],$inquiry['budget_range'],$inquiry['message'],client_hash(),normalize_text($_SERVER['HTTP_USER_AGENT'] ?? '',500),$mailStatus]);
    $id = (int)db()->lastInsertId();
    if (config('smtp.enabled', false)) {
        try { $sent = send_inquiry_mail($inquiry); $update = db()->prepare('UPDATE inquiries SET mail_status=? WHERE id=?'); $update->execute([$sent ? 'sent' : 'failed', $id]); }
        catch (Throwable) { $update = db()->prepare("UPDATE inquiries SET mail_status='failed' WHERE id=?"); $update->execute([$id]); }
    }
    audit('inquiry.created', 'inquiry', (string)$id, ['type' => $inquiry['inquiry_type']]);
    json_response(['ok' => true, 'message' => 'Inquiry received.'], 201);
} catch (Throwable) { json_response(['ok' => false, 'error' => 'Your inquiry could not be stored. Please try again later.'], 503); }
