param(
  [Parameter(Mandatory = $true, Position = 0)]
  [string]$BackupFile
)

$ErrorActionPreference = "Stop"

function Find-PostgresTool([string]$name) {
  $command = Get-Command "$name.exe" -ErrorAction SilentlyContinue
  if ($command) { return $command.Source }

  $installRoot = Join-Path $env:ProgramFiles "PostgreSQL"
  if (Test-Path $installRoot) {
    $tool = Get-ChildItem -Path $installRoot -Filter "$name.exe" -File -Recurse -ErrorAction SilentlyContinue |
      Sort-Object FullName -Descending |
      Select-Object -First 1
    if ($tool) { return $tool.FullName }
  }

  throw "$name.exe tidak ditemukan. Install PostgreSQL command-line tools terlebih dahulu."
}

$backupPath = (Resolve-Path -LiteralPath $BackupFile).Path
if ([IO.Path]::GetExtension($backupPath) -ne ".dump") { throw "File harus berformat .dump dari export-database.ps1." }
$envFile = Join-Path (Get-Location) ".env"
if (-not (Test-Path $envFile)) { throw "File .env tidak ditemukan. Buat .env dan atur DATABASE_URL ke database tujuan dahulu." }
$databaseLine = Get-Content $envFile | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -Last 1
if (-not $databaseLine) { throw "DATABASE_URL tidak ditemukan di .env." }
$connectionString = ($databaseLine -replace '^\s*DATABASE_URL\s*=\s*', '').Trim().Trim('"').Trim("'")
$databaseUri = [Uri]$connectionString
if ($databaseUri.Scheme -notin @("postgres", "postgresql")) { throw "DATABASE_URL harus memakai skema PostgreSQL." }

$credentials = $databaseUri.UserInfo.Split(":", 2)
if ($credentials.Count -ne 2) { throw "DATABASE_URL tidak memiliki username/password PostgreSQL yang valid." }
$databaseName = [Uri]::UnescapeDataString($databaseUri.AbsolutePath.TrimStart('/'))
if (-not $databaseName) { throw "Nama database tidak ditemukan di DATABASE_URL." }

Write-Host "Target database: $databaseName di $($databaseUri.Host):$(if ($databaseUri.IsDefaultPort) { 5432 } else { $databaseUri.Port })"
Write-Host "PERINGATAN: import akan mengganti tabel/data portfolio di database target. Akun admin dalam backup akan ikut dipulihkan."
$confirmation = Read-Host "Ketik IMPORT untuk melanjutkan"
if ($confirmation -cne "IMPORT") { Write-Host "Import dibatalkan."; exit 0 }

$env:PGPASSWORD = [Uri]::UnescapeDataString($credentials[1])
$queryParameters = @{}
foreach ($part in $databaseUri.Query.TrimStart('?').Split('&', [StringSplitOptions]::RemoveEmptyEntries)) {
  $pair = $part.Split('=', 2)
  if ($pair.Count -eq 2) { $queryParameters[[Uri]::UnescapeDataString($pair[0])] = [Uri]::UnescapeDataString($pair[1]) }
}
if ($queryParameters["sslmode"]) { $env:PGSSLMODE = $queryParameters["sslmode"] }
$pgRestore = Find-PostgresTool "pg_restore"

try {
  & $pgRestore --clean --if-exists --no-owner --no-acl --exit-on-error --host $databaseUri.Host --port $(if ($databaseUri.IsDefaultPort) { 5432 } else { $databaseUri.Port }) --username ([Uri]::UnescapeDataString($credentials[0])) --dbname $databaseName $backupPath
  if ($LASTEXITCODE -ne 0) { throw "pg_restore gagal dengan exit code $LASTEXITCODE." }
  Write-Host "Import database selesai. Admin dari backup tetap tersedia; gunakan username dan password yang sama seperti database asal."
} finally {
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
  Remove-Item Env:PGSSLMODE -ErrorAction SilentlyContinue
}
