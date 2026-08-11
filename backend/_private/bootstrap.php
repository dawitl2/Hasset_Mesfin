<?php
declare(strict_types=1);

const APP_ROOT = __DIR__ . '/..';
const PRIVATE_ROOT = __DIR__;

$configFile = PRIVATE_ROOT . '/config.php';
if (!is_file($configFile)) { http_response_code(503); exit('Application configuration is not available.'); }
/** @var array<string,mixed> $config */
$config = require $configFile;
if (!is_array($config)) { http_response_code(503); exit('Application configuration is invalid.'); }

function config(?string $path = null, mixed $default = null): mixed {
    global $config;
    if ($path === null) return $config;
    $value = $config;
    foreach (explode('.', $path) as $part) {
        if (!is_array($value) || !array_key_exists($part, $value)) return $default;
        $value = $value[$part];
    }
    return $value;
}

function is_https(): bool { return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'); }

function start_secure_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('hasset_cms');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Strict']);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.cookie_httponly', '1');
    session_start();
}

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $dbConfig = config('database');
    if (!is_array($dbConfig)) throw new RuntimeException('Database configuration is unavailable.');
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $dbConfig['host'], $dbConfig['port'], $dbConfig['name']);
    $pdo = new PDO($dsn, (string)$dbConfig['username'], (string)$dbConfig['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]);
    return $pdo;
}

function send_security_headers(bool $admin = false): void {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    if ($admin) header('X-Robots-Tag: noindex, nofollow, noarchive');
}

function json_response(array $payload, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

require_once PRIVATE_ROOT . '/security.php';
require_once PRIVATE_ROOT . '/content.php';
