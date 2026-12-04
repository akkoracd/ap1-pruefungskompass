# Erstellt die Verknuepfung "AP1 Pruefungskompass" (Desktop + Startmenue) mit eigenem Symbol.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$html = Join-Path $root 'AP1-Pruefungskompass.html'
$ico  = Join-Path $root 'AP1-Pruefungskompass.ico'
if (-not (Test-Path $html)) { Write-Host 'AP1-Pruefungskompass.html nicht gefunden. Bitte die ZIP-Datei zuerst komplett entpacken.' -ForegroundColor Red; exit 1 }

$candidates = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
)
$browser = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
$uri = ([System.Uri]$html).AbsoluteUri

$shell = New-Object -ComObject WScript.Shell
$places = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($dir in $places) {
  if (-not $dir) { continue }
  $lnk = $shell.CreateShortcut((Join-Path $dir 'AP1 Pruefungskompass.lnk'))
  if ($browser) { $lnk.TargetPath = $browser; $lnk.Arguments = "--app=`"$uri`"" }
  else          { $lnk.TargetPath = $html;    $lnk.Arguments = '' }
  $lnk.WorkingDirectory = $root
  $lnk.IconLocation = "$ico,0"
  $lnk.Description = 'AP1 Pruefungskompass - Lern-App fuer die AP1 (offline)'
  $lnk.Save()
  Write-Host "Verknuepfung erstellt: $dir" -ForegroundColor Green
}
if (-not $browser) { Write-Host 'Hinweis: Edge/Chrome nicht gefunden - die Verknuepfung oeffnet deinen Standardbrowser.' -ForegroundColor Yellow }
Write-Host ''
Write-Host 'Fertig! Starte den AP1 Pruefungskompass jetzt ueber das Symbol auf dem Desktop oder im Startmenue.'
