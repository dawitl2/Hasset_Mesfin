<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
send_security_headers(true); start_secure_session(); if (current_admin()) { header('Location: /admin/'); exit; }
$error = '';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    require_csrf(); $username = normalize_text($_POST['username'] ?? '', 80); $password = (string)($_POST['password'] ?? '');
    $subject = client_hash() . '|' . strtolower($username);
    if (!rate_limit('admin_login', $subject, 6, 900)) { $error = 'Sign-in is temporarily unavailable. Please wait and try again.'; }
    else {
        $statement = db()->prepare('SELECT id,username,password_hash,is_active FROM administrators WHERE username=? LIMIT 1'); $statement->execute([$username]); $account = $statement->fetch();
        $valid = $account && (bool)$account['is_active'] && password_verify($password, (string)$account['password_hash']);
        $attempt = db()->prepare('INSERT INTO login_attempts (username_hash,ip_hash,was_successful) VALUES (?,?,?)'); $attempt->execute([hash_hmac('sha256', strtolower($username), (string)config('app_secret')),client_hash(),(int)$valid]);
        if ($valid) { session_regenerate_id(true); $_SESSION['admin_id']=(int)$account['id']; $_SESSION['csrf_token']=bin2hex(random_bytes(32)); $update=db()->prepare('UPDATE administrators SET last_login_at=NOW() WHERE id=?');$update->execute([(int)$account['id']]);audit('auth.login','administrator',(string)$account['id'],[],(int)$account['id']);header('Location: /admin/');exit; }
        $error = 'The username or password is incorrect.'; audit('auth.login_failed','administrator','',['username_hash'=>hash('sha256',strtolower($username))]);
    }
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/admin/assets/admin.css"><title>Sign in · Hasset CMS</title></head><body class="login-page"><main class="login-card"><span class="cms-mark">HM.</span><p class="kicker">Private content studio</p><h1>Welcome back.</h1><?php if($error): ?><div class="notice notice--error"><?= e($error) ?></div><?php endif; ?><form method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><label>Username<input name="username" autocomplete="username" required maxlength="80"></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="primary" type="submit">Sign in</button></form><a class="muted-link" href="/admin/recover.php">Recover access with private token</a></main></body></html>
