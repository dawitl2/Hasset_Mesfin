<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
send_security_headers(true); start_secure_session(); $message='';$error='';
if(($_SERVER['REQUEST_METHOD']??'GET')==='POST'){
 require_csrf(); if(!rate_limit('credential_recovery',client_hash(),4,3600))$error='Recovery is temporarily unavailable.'; else {
  $token=(string)($_POST['recovery_token']??'');$username=normalize_text($_POST['username']??'',80);$password=(string)($_POST['new_password']??'');
  if(!hash_equals((string)config('recovery_token'),$token)||strlen($password)<12)$error='Recovery details are invalid or the new password is too short.'; else {
   $statement=db()->prepare('UPDATE administrators SET password_hash=?,force_password_change=0 WHERE username=? AND is_active=1');$statement->execute([password_hash($password,PASSWORD_DEFAULT),$username]);
   if($statement->rowCount()!==1)$error='Recovery details are invalid or the account is unavailable.';else{$message='Password changed. You can now sign in.';audit('account.recovered','administrator','',['username_hash'=>hash('sha256',strtolower($username))]);}
  }
 }
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/admin/assets/admin.css"><title>Recover access · Hasset CMS</title></head><body class="login-page"><main class="login-card"><span class="cms-mark">HM.</span><p class="kicker">Credential recovery</p><h1>Restore access.</h1><?php if($message):?><div class="notice notice--success"><?=e($message)?></div><?php endif;?><?php if($error):?><div class="notice notice--error"><?=e($error)?></div><?php endif;?><form method="post"><input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>"><label>CMS username<input name="username" required maxlength="80"></label><label>Private recovery token<input name="recovery_token" type="password" required></label><label>New password <small>12 characters minimum</small><input name="new_password" type="password" minlength="12" required></label><button class="primary" type="submit">Change password</button></form><a class="muted-link" href="/admin/login.php">Return to sign in</a></main></body></html>
