<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_private/bootstrap.php';
send_security_headers(true); start_secure_session();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit('Method not allowed.'); }
require_csrf(); $admin=current_admin(); if($admin)audit('auth.logout','administrator',(string)$admin['id']); $_SESSION=[];
if (ini_get('session.use_cookies')) { $params=session_get_cookie_params(); setcookie(session_name(),'',time()-42000,$params['path'],$params['domain']??'',(bool)$params['secure'],(bool)$params['httponly']); }
session_destroy(); header('Location: /admin/login.php');
