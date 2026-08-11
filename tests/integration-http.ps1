[CmdletBinding()]
param(
  [string]$ConfigPath = (Join-Path (Split-Path -Parent $PSScriptRoot) 'deployment-config.json')
)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Split-Path -Parent $PSScriptRoot)).Path
$config = Get-Content -LiteralPath $ConfigPath -Raw | ConvertFrom-Json
$secretsPath = Join-Path $projectRoot 'dist\deployment-secrets.txt'
$secretText = Get-Content -LiteralPath $secretsPath -Raw
$initialPassword = [regex]::Match($secretText, '(?m)^Initial CMS password: (.+)$').Groups[1].Value.Trim()
if (-not $initialPassword) { throw 'The generated test password could not be read.' }

# The recovery integration check intentionally rotated this isolated test database once.
$adminPassword = $initialPassword + 'R'
$baseUrl = ([string]$config.publicSiteUrl).TrimEnd('/')
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('hasset-http-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $testRoot | Out-Null
$cookiePath = Join-Path $testRoot 'cookies.txt'
$invalidPath = Join-Path $testRoot 'not-an-image.jpg'
[IO.File]::WriteAllText($invalidPath, 'not an image', [Text.UTF8Encoding]::new($false))

function Invoke-SiteCurl([string[]]$Arguments) {
  $output = & curl.exe -sS @Arguments
  if ($LASTEXITCODE -ne 0) { throw 'curl request failed.' }
  return ($output -join "`n")
}

function Get-Csrf([string]$Html) {
  $value = [regex]::Match($Html, 'name="csrf_token" value="([^"]+)"').Groups[1].Value
  if (-not $value) { throw 'CSRF token was not present in the response.' }
  return $value
}

function Invoke-DbScalar([string]$Sql) {
  $previousPassword = $env:MYSQL_PWD
  $env:MYSQL_PWD = [string]$config.database.password
  try {
    $mysql = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe'
    $result = & $mysql --batch --skip-column-names --host ([string]$config.database.host) --port ([string]$config.database.port) --user ([string]$config.database.username) ([string]$config.database.name) --execute $Sql
    if ($LASTEXITCODE -ne 0) { throw 'Database verification query failed.' }
    return ($result | Select-Object -First 1)
  } finally {
    $env:MYSQL_PWD = $previousPassword
  }
}

try {
  $loginPage = Invoke-SiteCurl @('-c', $cookiePath, "$baseUrl/admin/login.php")
  $csrf = Get-Csrf $loginPage
  $dashboard = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', "username=$($config.admin.username)", '-d', "password=$adminPassword", "$baseUrl/admin/login.php")
  $loginPassed = $dashboard.Contains('Signed in as') -and $dashboard.Contains('View website')
  if (-not $loginPassed) { throw 'Authenticated dashboard request failed.' }
  $csrf = Get-Csrf $dashboard

  $projectId = [int](Invoke-DbScalar "SELECT id FROM portfolio_projects WHERE slug='surafi-leather-campaign' LIMIT 1;")
  $categoryId = [int](Invoke-DbScalar "SELECT category_id FROM portfolio_projects WHERE id=$projectId;")
  $beforeCount = [int](Invoke-DbScalar "SELECT COUNT(*) FROM portfolio_images WHERE project_id=$projectId;")
  $invalidResponse = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-F', "csrf_token=$csrf", '-F', 'action=add_images', '-F', "project_id=$projectId", '-F', "new_images[]=@$invalidPath;type=image/jpeg", '-F', 'new_image_alts=Invalid upload probe', "$baseUrl/admin/?section=portfolio&project=$projectId")
  $invalidRejected = $invalidResponse.Contains('Only JPG, PNG, and WebP images are accepted.')
  if (-not $invalidRejected) { throw 'MIME validation did not reject a disguised text file.' }

  $validImage = Join-Path $projectRoot 'public\favicon.png'
  $uploadResponse = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-F', "csrf_token=$csrf", '-F', 'action=add_images', '-F', "project_id=$projectId", '-F', "new_images[]=@$validImage;type=image/png", '-F', 'new_image_alts=Temporary upload integration image', "$baseUrl/admin/?section=portfolio&project=$projectId")
  if (-not $uploadResponse.Contains('Images uploaded.')) {
    $notice = [regex]::Match($uploadResponse, 'notice[^>]*>([^<]+)').Groups[1].Value
    throw "Valid image upload did not succeed: $notice"
  }
  $imageId = [int](Invoke-DbScalar "SELECT id FROM portfolio_images WHERE project_id=$projectId AND file_path LIKE '/uploads/%' ORDER BY id DESC LIMIT 1;")
  if ($imageId -lt 1) { throw 'Uploaded image record was not created.' }

  $updateResponse = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=update_images', '-d', "project_id=$projectId", '-d', "image_id[]=$imageId", '-d', "alt_text[$imageId]=Updated temporary accessible description", '-d', "image_title[$imageId]=Temporary test image", '-d', "caption[$imageId]=Upload lifecycle test", '-d', "focal_position[$imageId]=40% 30%", '-d', "image_order[$imageId]=99", '-d', "image_featured[$imageId]=1", "$baseUrl/admin/?section=portfolio&project=$projectId")
  if (-not $updateResponse.Contains('Image details and order saved.')) { throw 'Image metadata update failed.' }
  $updatedAlt = [string](Invoke-DbScalar "SELECT alt_text FROM portfolio_images WHERE id=$imageId;")
  if ($updatedAlt -ne 'Updated temporary accessible description') { throw 'Image metadata did not persist.' }

  $deleteResponse = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=delete_image', '-d', "project_id=$projectId", '-d', "image_id=$imageId", "$baseUrl/admin/?section=portfolio&project=$projectId")
  if (-not $deleteResponse.Contains('Image deleted.')) { throw 'Image deletion failed.' }
  $afterCount = [int](Invoke-DbScalar "SELECT COUNT(*) FROM portfolio_images WHERE project_id=$projectId;")
  if ($afterCount -ne $beforeCount) { throw 'Image count was not restored after the upload lifecycle test.' }

  $blockedProject = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=save_project', '-d', 'project_id=0', '-d', 'title=Published without image probe', '-d', 'slug=published-without-image-probe', '-d', "category_id=$categoryId", '-d', 'project_kind=modeling', '-d', 'description=Temporary integration record.', '-d', 'is_published=1', "$baseUrl/admin/?section=portfolio")
  if (-not $blockedProject.Contains('Save a new project as a draft')) { throw 'A new project was allowed to publish without an image.' }

  $draftResponse = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=save_project', '-d', 'project_id=0', '-d', 'title=Temporary integration draft', '-d', 'slug=temporary-integration-draft', '-d', "category_id=$categoryId", '-d', 'project_kind=acting', '-d', 'description=Temporary integration record.', "$baseUrl/admin/?section=portfolio")
  if (-not $draftResponse.Contains('Project saved.')) { throw 'Draft project creation failed.' }
  $draftId = [int](Invoke-DbScalar "SELECT id FROM portfolio_projects WHERE slug='temporary-integration-draft' LIMIT 1;")
  if ($draftId -lt 1) { throw 'Draft project record was not created.' }
  $draftUpload = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-F', "csrf_token=$csrf", '-F', 'action=add_images', '-F', "project_id=$draftId", '-F', "new_images[]=@$validImage;type=image/png", '-F', 'new_image_alts=Only image deletion guard probe', "$baseUrl/admin/?section=portfolio&project=$draftId")
  if (-not $draftUpload.Contains('Images uploaded.')) { throw 'Draft image setup failed.' }
  $onlyImageId = [int](Invoke-DbScalar "SELECT id FROM portfolio_images WHERE project_id=$draftId LIMIT 1;")
  $lastDelete = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=delete_image', '-d', "project_id=$draftId", '-d', "image_id=$onlyImageId", "$baseUrl/admin/?section=portfolio&project=$draftId")
  if (-not $lastDelete.Contains('last required project image cannot be deleted')) { throw 'Last-image deletion guard failed.' }
  $projectDelete = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=delete_project', '-d', "project_id=$draftId", "$baseUrl/admin/?section=portfolio&project=$draftId")
  if (-not $projectDelete.Contains('Project deleted.')) { throw 'Draft project deletion failed.' }

  $inquiryId = [int](Invoke-DbScalar 'SELECT id FROM inquiries ORDER BY id DESC LIMIT 1;')
  if ($inquiryId -gt 0) {
    $statusResponse = Invoke-SiteCurl @('-L', '-b', $cookiePath, '-c', $cookiePath, '-d', "csrf_token=$csrf", '-d', 'action=inquiry_status', '-d', "inquiry_id=$inquiryId", '-d', 'status=archived', "$baseUrl/admin/?section=inquiries&view=$inquiryId")
    if (-not $statusResponse.Contains('Inquiry status updated.')) { throw 'Inquiry status update failed.' }
    if ([string](Invoke-DbScalar "SELECT status FROM inquiries WHERE id=$inquiryId;") -ne 'archived') { throw 'Inquiry status did not persist.' }
  }

  [pscustomobject]@{
    Login = $loginPassed
    InvalidMimeRejected = $invalidRejected
    ImageUploadUpdateDelete = $true
    PublishWithoutImageBlocked = $true
    DraftCreateDelete = $true
    LastImageDeleteGuard = $true
    InquiryArchive = ($inquiryId -gt 0)
  } | Format-List
} finally {
  if (Test-Path -LiteralPath $testRoot) { Remove-Item -LiteralPath $testRoot -Recurse -Force }
}
