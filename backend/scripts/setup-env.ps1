$ErrorActionPreference = "Stop"

$backendDirectory = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $backendDirectory ".env"

$securePassword = Read-Host "Enter the NEW Atlas database-user password (input hidden)" -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
  $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
}
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}

if ([string]::IsNullOrWhiteSpace($password)) {
  throw "The database-user password cannot be empty."
}

$encodedPassword = [Uri]::EscapeDataString($password)
$mongoUri = "mongodb+srv://iamhamxaqureshii_db_user:$encodedPassword@cluster0.3n9cmwu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
$password = $null
$securePassword.Dispose()

$randomBytes = New-Object byte[] 48
$randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
try {
  $existingLines = @()
  if (Test-Path $envPath) {
    $existingLines = @(Get-Content -Path $envPath)
  }

  $hasJwtSecret = $false
  foreach ($line in $existingLines) {
    if ($line -match '^JWT_SECRET=(.{32,})$') {
      $hasJwtSecret = $true
      break
    }
  }

  if (-not $hasJwtSecret) {
    $randomGenerator.GetBytes($randomBytes)
    $jwtSecret = [Convert]::ToBase64String($randomBytes).TrimEnd("=").Replace("+", "-").Replace("/", "_")
    $existingLines = @($existingLines | Where-Object { $_ -notmatch '^JWT_SECRET=' })
    $existingLines += "JWT_SECRET=$jwtSecret"
  }

  $uriLineIndex = -1
  for ($index = 0; $index -lt $existingLines.Count; $index++) {
    if ($existingLines[$index] -match '^\s*(MONGO_URI\s*=|mongodb(\+srv)?://)') {
      $uriLineIndex = $index
      break
    }
  }

  $mongoLine = 'MONGO_URI="' + $mongoUri + '"'
  if ($uriLineIndex -ge 0) {
    $existingLines[$uriLineIndex] = $mongoLine
  }
  else {
    $existingLines = @($mongoLine) + $existingLines
  }

  Set-Content -Path $envPath -Value $existingLines -Encoding ASCII
}
finally {
  $randomGenerator.Dispose()
}
Write-Output "backend/.env updated. The MongoDB URI and secrets were not displayed."
Set-Location $backendDirectory
& npm start
if ($LASTEXITCODE -ne 0) {
  throw "Backend startup failed. Review the error above without sharing secrets."
}
