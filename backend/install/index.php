<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
send_security_headers(true); start_secure_session();
$message = ''; $error = ''; $provided = (string)($_POST['installation_token'] ?? $_GET['token'] ?? '');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    require_csrf();
    if (!hash_equals((string)config('installation_token'), $provided)) { $error = 'The installation token is invalid.'; }
    else {
        try {
            $pdo = db(); $schema = file_get_contents(PRIVATE_ROOT . '/schema.sql');
            if (!is_string($schema)) throw new RuntimeException('Schema is unavailable.');
            foreach (preg_split('/;\s*(?:\r?\n|$)/', $schema) ?: [] as $statement) if (trim($statement) !== '') $pdo->exec($statement);
            $pdo->beginTransaction();
            $adminCount = (int)$pdo->query('SELECT COUNT(*) FROM administrators')->fetchColumn();
            if ($adminCount === 0) {
                $insert = $pdo->prepare('INSERT INTO administrators (username,password_hash,force_password_change) VALUES (?,?,?)');
                $insert->execute([(string)config('initial_admin.username'), (string)config('initial_admin.password_hash'), 0]);
            }
            $adminId = (int)$pdo->query('SELECT id FROM administrators ORDER BY id LIMIT 1')->fetchColumn();
            $seed = decode_json_object((string)file_get_contents(default_content_file())); seed_content_and_portfolio($seed, $adminId);
            $meta = $pdo->prepare("INSERT INTO app_meta (meta_key,meta_value) VALUES ('installation_complete',?) ON DUPLICATE KEY UPDATE meta_value=VALUES(meta_value)"); $meta->execute([(new DateTimeImmutable())->format(DATE_ATOM)]);
            $version = $pdo->prepare("INSERT INTO app_meta (meta_key,meta_value) VALUES ('schema_version','1') ON DUPLICATE KEY UPDATE meta_value=VALUES(meta_value)"); $version->execute();
            $pdo->commit(); audit('installation.completed', 'system', '1', ['upgrade' => $adminCount > 0], $adminId);
            $message = $adminCount > 0 ? 'The database schema is current. Existing content and accounts were preserved.' : 'Installation completed. You can now sign in to the dashboard.';
        } catch (Throwable $exception) { if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack(); $error = 'Installation could not complete. Verify the database values and required PHP extensions.'; }
    }
}
$installed = false; try { $installed = (bool)db()->query("SELECT meta_value FROM app_meta WHERE meta_key='installation_complete'")->fetchColumn(); } catch (Throwable) { }
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Hasset CMS installation</title><style>body{margin:0;background:#0d0b09;color:#eee5da;font:16px system-ui;display:grid;min-height:100vh;place-items:center}.card{width:min(560px,calc(100% - 32px));box-sizing:border-box;padding:42px;background:#171310;border:1px solid #3d3020;border-radius:18px}h1{font:48px Georgia;margin:0 0 12px;color:#d2ad65}p{line-height:1.65;color:#b9afa5}label{display:block;margin:24px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.12em}input{width:100%;box-sizing:border-box;padding:14px;background:#0c0a08;color:#fff;border:1px solid #54452f;border-radius:8px}button,a.button{display:inline-block;margin-top:18px;padding:14px 22px;background:#c8a15b;color:#16100a;border:0;border-radius:8px;font-weight:700;text-decoration:none}.ok{padding:14px;background:#163a2b}.error{padding:14px;background:#4a2020}</style></head><body><main class="card"><p>Protected setup</p><h1>Hasset CMS</h1><p><?= $installed ? 'This installation is locked. A valid installation token may run safe schema upgrades without erasing content.' : 'Enter the private installation token generated beside the release ZIP.' ?></p><?php if ($message): ?><div class="ok"><?= e($message) ?></div><a class="button" href="/admin/login.php">Open dashboard</a><?php else: ?><?php if ($error): ?><div class="error"><?= e($error) ?></div><?php endif; ?><form method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><label for="installation_token">Installation token</label><input id="installation_token" name="installation_token" type="password" required value="<?= e($provided) ?>"><button type="submit"><?= $installed ? 'Run safe upgrade' : 'Install CMS' ?></button></form><?php endif; ?></main></body></html>
