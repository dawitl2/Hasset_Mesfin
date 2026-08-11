<?php
declare(strict_types=1);

function smtp_expect($stream, array $codes): string {
    $response = '';
    while (($line = fgets($stream, 515)) !== false) { $response .= $line; if (strlen($line) < 4 || $line[3] === ' ') break; }
    if (!in_array((int)substr($response, 0, 3), $codes, true)) throw new RuntimeException('SMTP server rejected the request.');
    return $response;
}
function smtp_command($stream, string $command, array $codes): void { fwrite($stream, $command . "\r\n"); smtp_expect($stream, $codes); }

function send_inquiry_mail(array $inquiry): bool {
    if (!config('smtp.enabled', false)) return false;
    $host = (string)config('smtp.host'); $port = (int)config('smtp.port', 587); $encryption = (string)config('smtp.encryption', 'tls');
    $transport = $encryption === 'ssl' ? 'ssl://' : 'tcp://'; $stream = @stream_socket_client($transport . $host . ':' . $port, $errno, $error, 12);
    if (!$stream) throw new RuntimeException('SMTP connection failed.');
    stream_set_timeout($stream, 12); smtp_expect($stream, [220]); smtp_command($stream, 'EHLO hasset-portfolio', [250]);
    if ($encryption === 'tls') { smtp_command($stream, 'STARTTLS', [220]); if (!stream_socket_enable_crypto($stream, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('SMTP encryption failed.'); smtp_command($stream, 'EHLO hasset-portfolio', [250]); }
    $username = (string)config('smtp.username'); $password = (string)config('smtp.password');
    if ($username !== '') { smtp_command($stream, 'AUTH LOGIN', [334]); smtp_command($stream, base64_encode($username), [334]); smtp_command($stream, base64_encode($password), [235]); }
    $from = (string)config('smtp.from_email'); $content = load_base_content(); $recipient = (string)get_path($content, 'settings.contactRecipient', config('booking_recipient_email'));
    smtp_command($stream, 'MAIL FROM:<' . $from . '>', [250]); smtp_command($stream, 'RCPT TO:<' . $recipient . '>', [250, 251]); smtp_command($stream, 'DATA', [354]);
    $subject = 'Website inquiry: ' . $inquiry['inquiry_type'];
    $body = "Name: {$inquiry['name']}\r\nEmail: {$inquiry['email']}\r\nPhone: {$inquiry['phone']}\r\nCompany: {$inquiry['company']}\r\nType: {$inquiry['inquiry_type']}\r\nDate: {$inquiry['project_date']}\r\nLocation: {$inquiry['project_location']}\r\nBudget: {$inquiry['budget_range']}\r\n\r\n{$inquiry['message']}";
    $headers = ['From: ' . (string)config('smtp.from_name', 'Website') . ' <' . $from . '>', 'Reply-To: ' . $inquiry['email'], 'To: <' . $recipient . '>', 'Subject: ' . $subject, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8'];
    fwrite($stream, implode("\r\n", $headers) . "\r\n\r\n" . str_replace("\n.", "\n..", $body) . "\r\n.\r\n"); smtp_expect($stream, [250]); smtp_command($stream, 'QUIT', [221]); fclose($stream); return true;
}
