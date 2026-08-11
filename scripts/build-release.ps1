[CmdletBinding()]
param(
  [string]$ConfigPath = ''
)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Split-Path -Parent $PSScriptRoot)).Path
if ([string]::IsNullOrWhiteSpace($ConfigPath)) { $ConfigPath = Join-Path $projectRoot 'deployment-config.json' }
$distRoot = Join-Path $projectRoot 'dist'
$stageRoot = Join-Path $distRoot 'package'
$zipPath = Join-Path $distRoot 'out.zip'
$checksumPath = Join-Path $distRoot 'out.zip.sha256'
$secretsPath = Join-Path $distRoot 'deployment-secrets.txt'
$phpCommand = (Get-Command php -ErrorAction Stop).Source

function Assert-Value([object]$Value, [string]$Name) {
  if ($null -eq $Value -or [string]::IsNullOrWhiteSpace([string]$Value) -or [string]$Value -match 'CHANGE_ME|example\.com') { throw "Configuration value '$Name' is missing or still contains an example placeholder." }
}
function New-RandomHex([int]$Length) {
  $bytes = New-Object byte[] $Length
  $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $generator.GetBytes($bytes) } finally { $generator.Dispose() }
  return ([BitConverter]::ToString($bytes) -replace '-', '').ToLowerInvariant()
}

if (-not (Test-Path -LiteralPath $ConfigPath -PathType Leaf)) { throw "Private configuration not found. Copy deployment-config.example.json to deployment-config.json and fill every required value." }
$config = Get-Content -LiteralPath $ConfigPath -Raw | ConvertFrom-Json
Assert-Value $config.database.host 'database.host'; Assert-Value $config.database.port 'database.port'; Assert-Value $config.database.name 'database.name'; Assert-Value $config.database.username 'database.username'; Assert-Value $config.database.password 'database.password'
Assert-Value $config.admin.username 'admin.username'; Assert-Value $config.admin.password 'admin.password'; Assert-Value $config.publicSiteUrl 'publicSiteUrl'; Assert-Value $config.bookingRecipientEmail 'bookingRecipientEmail'
if ([string]$config.admin.password -notmatch '^.{12,}$') { throw 'The initial CMS password must contain at least 12 characters.' }
if (-not [Uri]::IsWellFormedUriString([string]$config.publicSiteUrl, [UriKind]::Absolute)) { throw 'publicSiteUrl must be an absolute URL.' }
if ([string]$config.bookingRecipientEmail -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') { throw 'bookingRecipientEmail is invalid.' }
if ($config.smtp.enabled) { Assert-Value $config.smtp.host 'smtp.host'; Assert-Value $config.smtp.port 'smtp.port'; Assert-Value $config.smtp.username 'smtp.username'; Assert-Value $config.smtp.password 'smtp.password'; Assert-Value $config.smtp.fromEmail 'smtp.fromEmail' }

$requiredExtensions = @('pdo_mysql','fileinfo','mbstring','json')
$moduleOutput = & $phpCommand -d extension=pdo_mysql -d extension=fileinfo -d extension=mbstring -m
foreach ($extension in $requiredExtensions) { if ($moduleOutput -notcontains $extension) { throw "Required local PHP extension '$extension' is unavailable." } }

Write-Host 'Running frontend lint...'
& npm run lint
if ($LASTEXITCODE -ne 0) { throw 'Frontend lint failed.' }
Write-Host 'Building static frontend...'
& npm run build
if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
$outRoot = Join-Path $projectRoot 'out'
if (-not (Test-Path -LiteralPath (Join-Path $outRoot 'index.html'))) { throw 'Static export output is missing.' }

$installationToken = New-RandomHex 32
$recoveryToken = New-RandomHex 32
$appSecret = New-RandomHex 48
$adminHash = [string]$config.admin.password | & $phpCommand -r '$p=trim(stream_get_contents(STDIN)); echo password_hash($p, PASSWORD_DEFAULT);'
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($adminHash) -or $adminHash -notmatch '^\$2[ayb]\$|^\$argon2') { throw 'Could not generate the initial password hash.' }

$generated = [ordered]@{
  database = [ordered]@{ host=[string]$config.database.host; port=[int]$config.database.port; name=[string]$config.database.name; username=[string]$config.database.username; password=[string]$config.database.password }
  initial_admin = [ordered]@{ username=[string]$config.admin.username; password_hash=[string]$adminHash }
  installation_token=$installationToken; recovery_token=$recoveryToken; app_secret=$appSecret; public_site_url=([string]$config.publicSiteUrl).TrimEnd('/'); booking_recipient_email=[string]$config.bookingRecipientEmail
  smtp = [ordered]@{ enabled=[bool]$config.smtp.enabled; host=[string]$config.smtp.host; port=[int]$config.smtp.port; encryption=[string]$config.smtp.encryption; username=[string]$config.smtp.username; password=[string]$config.smtp.password; from_email=[string]$config.smtp.fromEmail; from_name=[string]$config.smtp.fromName }
  uploads = [ordered]@{ max_bytes=8388608; max_width=6000; max_height=6000 }
}
$json = $generated | ConvertTo-Json -Depth 8 -Compress
$base64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
$configPhp = "<?php`ndeclare(strict_types=1);`nreturn json_decode(base64_decode('$base64'), true, 512, JSON_THROW_ON_ERROR);`n"

if (-not (Test-Path -LiteralPath $distRoot)) { New-Item -ItemType Directory -Path $distRoot | Out-Null }
if (Test-Path -LiteralPath $stageRoot) {
  $resolvedStage = (Resolve-Path -LiteralPath $stageRoot).Path
  if (-not $resolvedStage.StartsWith($distRoot, [StringComparison]::OrdinalIgnoreCase)) { throw 'Refusing to remove a staging directory outside dist.' }
  Remove-Item -LiteralPath $resolvedStage -Recurse -Force
}
New-Item -ItemType Directory -Path $stageRoot | Out-Null
Get-ChildItem -LiteralPath $outRoot -Force | Copy-Item -Destination $stageRoot -Recurse -Force
$backendRoot = Join-Path $projectRoot 'backend'
Get-ChildItem -LiteralPath $backendRoot -Force | Copy-Item -Destination $stageRoot -Recurse -Force
$privateTarget = Join-Path $stageRoot '_private'
[IO.File]::WriteAllText((Join-Path $privateTarget 'config.php'), $configPhp, [Text.UTF8Encoding]::new($false))
Copy-Item -LiteralPath (Join-Path $projectRoot 'content\default-content.json') -Destination (Join-Path $privateTarget 'seed-content.json') -Force

$requiredFiles = @('.htaccess','api\content.php','api\csrf.php','api\inquiry.php','admin\index.php','admin\login.php','install\index.php','uploads\.htaccess','_private\.htaccess','_private\schema.sql','_private\config.php','_private\seed-content.json')
foreach ($required in $requiredFiles) { if (-not (Test-Path -LiteralPath (Join-Path $stageRoot $required))) { throw "Required release file missing: $required" } }
if ((Get-Content -LiteralPath (Join-Path $stageRoot '.htaccess') -Raw) -notmatch 'Options -Indexes') { throw 'Root security rules are missing.' }

Write-Host 'Checking PHP syntax...'
$phpFiles = Get-ChildItem -LiteralPath $stageRoot -Recurse -Filter '*.php' -File
foreach ($file in $phpFiles) { $result = & $phpCommand -l $file.FullName 2>&1; if ($LASTEXITCODE -ne 0) { throw "PHP syntax failed for $($file.FullName): $result" } }

if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($stageRoot, $zipPath, [IO.Compression.CompressionLevel]::Optimal, $false)
$hash = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText($checksumPath, "$hash  out.zip`n", [Text.UTF8Encoding]::new($false))
$siteUrl = ([string]$config.publicSiteUrl).TrimEnd('/')
$secretText = @"
Hasset Mesfin CMS deployment secrets
Generated: $([DateTimeOffset]::Now.ToString('u'))

Installation URL: $siteUrl/install/?token=$installationToken
Admin login URL: $siteUrl/admin/login.php
Initial CMS username: $($config.admin.username)
Initial CMS password: $($config.admin.password)
Recovery token: $recoveryToken
Installation token: $installationToken

SHA-256: $hash

Keep this file private. It is not inside out.zip. Rotate the password and tokens if this file is exposed.
"@
[IO.File]::WriteAllText($secretsPath, $secretText, [Text.UTF8Encoding]::new($false))
Write-Host "Release ZIP: $zipPath"
Write-Host "SHA-256: $hash"
Write-Host "Private secrets: $secretsPath"
