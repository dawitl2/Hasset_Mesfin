<?php
declare(strict_types=1);

function store_uploaded_image(array $file, string $folder = 'content'): string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) throw new RuntimeException('The image upload did not complete.');
    $size = (int)($file['size'] ?? 0); $maxBytes = (int)config('uploads.max_bytes', 8388608);
    if ($size < 1 || $size > $maxBytes) throw new RuntimeException('The image exceeds the configured file-size limit.');
    $temporary = (string)$file['tmp_name']; $finfo = new finfo(FILEINFO_MIME_TYPE); $mime = $finfo->file($temporary);
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!isset($allowed[$mime])) throw new RuntimeException('Only JPG, PNG, and WebP images are accepted.');
    $dimensions = @getimagesize($temporary); if (!$dimensions) throw new RuntimeException('The uploaded file is not a valid image.');
    if ($dimensions[0] > (int)config('uploads.max_width', 6000) || $dimensions[1] > (int)config('uploads.max_height', 6000)) throw new RuntimeException('The image dimensions exceed the configured limit.');
    $folder = trim(preg_replace('/[^a-z0-9_-]/i', '', $folder) ?: 'content', '/');
    $relativeDir = '/uploads/' . date('Y/m') . '/' . $folder; $absoluteDir = APP_ROOT . $relativeDir;
    if (!is_dir($absoluteDir) && !mkdir($absoluteDir, 0755, true) && !is_dir($absoluteDir)) throw new RuntimeException('The upload directory could not be created.');
    $filename = bin2hex(random_bytes(20)) . '.' . $allowed[$mime]; $target = $absoluteDir . '/' . $filename;
    if (!move_uploaded_file($temporary, $target)) throw new RuntimeException('The image could not be stored.');
    @chmod($target, 0644); audit('image.upload', 'upload', $relativeDir . '/' . $filename, ['mime' => $mime, 'bytes' => $size]);
    return $relativeDir . '/' . $filename;
}

function delete_managed_upload(string $path): void {
    if (!str_starts_with($path, '/uploads/')) return;
    $uploadRoot = realpath(APP_ROOT . '/uploads'); $file = realpath(APP_ROOT . $path);
    if (!$uploadRoot || !$file || !str_starts_with($file, $uploadRoot . DIRECTORY_SEPARATOR) || !is_file($file)) return;
    unlink($file);
}
