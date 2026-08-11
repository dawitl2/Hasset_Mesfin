<?php
declare(strict_types=1);
require dirname(__DIR__) . '/dist/package/_private/bootstrap.php';
try {
    $pdo = db();
    $pdo->beginTransaction();
    $insert = $pdo->prepare('INSERT INTO administrators (username,password_hash,force_password_change) VALUES (?,?,?)');
    $insert->execute([(string)config('initial_admin.username'), (string)config('initial_admin.password_hash'), 0]);
    $adminId = (int)$pdo->lastInsertId();
    $seed = decode_json_object((string)file_get_contents(default_content_file()));
    seed_content_and_portfolio($seed, $adminId);
    $pdo->rollBack();
    echo "seed-ok\n";
} catch (Throwable $error) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    fwrite(STDERR, get_class($error) . ': ' . $error->getMessage() . "\n");
    exit(1);
}
