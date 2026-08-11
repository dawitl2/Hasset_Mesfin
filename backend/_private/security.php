<?php
declare(strict_types=1);

function e(mixed $value): string { return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function normalize_text(mixed $value, int $max = 5000): string { return mb_substr(trim((string)$value), 0, $max, 'UTF-8'); }
function client_hash(): string { return hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), (string)config('app_secret')); }

function csrf_token(): string {
    start_secure_session();
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf_token'];
}
function csrf_is_valid(?string $token): bool { start_secure_session(); return is_string($token) && isset($_SESSION['csrf_token']) && is_string($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token); }
function require_csrf(): void {
    $token = $_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null);
    if (!csrf_is_valid(is_string($token) ? $token : null)) {
        if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) json_response(['ok' => false, 'error' => 'Security validation failed.'], 419);
        http_response_code(419); exit('Security validation failed. Please go back and try again.');
    }
}

function current_admin(): ?array {
    start_secure_session(); $id = $_SESSION['admin_id'] ?? null;
    if (!is_int($id) && !ctype_digit((string)$id)) return null;
    $statement = db()->prepare('SELECT id, username, force_password_change FROM administrators WHERE id = ? AND is_active = 1');
    $statement->execute([(int)$id]); return $statement->fetch() ?: null;
}
function require_admin(): array { $admin = current_admin(); if (!$admin) { header('Location: /admin/login.php'); exit; } return $admin; }

function audit(string $action, string $entityType = '', string $entityId = '', array $details = [], ?int $adminId = null): void {
    try {
        if ($adminId === null) { $admin = current_admin(); $adminId = $admin ? (int)$admin['id'] : null; }
        $statement = db()->prepare('INSERT INTO audit_log (admin_id, action, entity_type, entity_id, details_json, ip_hash) VALUES (?, ?, ?, ?, ?, ?)');
        $statement->execute([$adminId, $action, $entityType, $entityId, json_encode($details, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), client_hash()]);
    } catch (Throwable) { }
}

function rate_limit(string $action, string $subject, int $limit, int $windowSeconds): bool {
    $pdo = db(); $hash = hash_hmac('sha256', $subject, (string)config('app_secret')); $pdo->beginTransaction();
    try {
        $select = $pdo->prepare('SELECT window_start, attempt_count FROM rate_limits WHERE action_key = ? AND subject_hash = ? FOR UPDATE');
        $select->execute([$action, $hash]); $row = $select->fetch(); $now = new DateTimeImmutable();
        if (!$row || (new DateTimeImmutable((string)$row['window_start']))->getTimestamp() <= $now->getTimestamp() - $windowSeconds) {
            $upsert = $pdo->prepare('INSERT INTO rate_limits (action_key, subject_hash, window_start, attempt_count) VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE window_start=VALUES(window_start), attempt_count=1');
            $upsert->execute([$action, $hash, $now->format('Y-m-d H:i:s')]); $pdo->commit(); return true;
        }
        if ((int)$row['attempt_count'] >= $limit) { $pdo->commit(); return false; }
        $update = $pdo->prepare('UPDATE rate_limits SET attempt_count = attempt_count + 1 WHERE action_key = ? AND subject_hash = ?');
        $update->execute([$action, $hash]); $pdo->commit(); return true;
    } catch (Throwable $error) { if ($pdo->inTransaction()) $pdo->rollBack(); throw $error; }
}

function valid_url_or_empty(string $value): bool { return $value === '' || filter_var($value, FILTER_VALIDATE_URL) !== false || str_starts_with($value, '/'); }
function slugify(string $value): string { $value = strtolower(trim($value)); $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? ''; return trim($value, '-') ?: 'item-' . bin2hex(random_bytes(3)); }
