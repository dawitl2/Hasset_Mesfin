<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
send_security_headers();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
try {
    $content = public_content();
    unset($content['settings']['contactRecipient']);
    $encoded = json_encode($content, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    $etag = '"' . hash('sha256', $encoded) . '"'; header('ETag: ' . $etag); header('Cache-Control: public, max-age=60, stale-if-error=86400');
    if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); exit; }
    header('Content-Type: application/json; charset=utf-8'); echo json_encode(['ok' => true, 'content' => $content], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
} catch (Throwable) { json_response(['ok' => false, 'error' => 'Content is temporarily unavailable.'], 503); }
