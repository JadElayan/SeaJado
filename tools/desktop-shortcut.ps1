# Puts a "San Fran Jado" shortcut with your city icon on the Windows desktop (the pixel city, assets\san-fran-jado.ico).
# Run once from the project folder:   powershell -ExecutionPolicy Bypass -File tools\desktop-shortcut.ps1
# Prefer the AgentCity tower logo?     powershell -ExecutionPolicy Bypass -File tools\desktop-shortcut.ps1 -Icon tower
# The shortcut starts the app from the project folder, exactly like double-clicking "Start San Fran Jado.bat" (it updates itself first).
param([ValidateSet('city','tower')][string]$Icon = 'city')
$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root 'Start San Fran Jado.bat'
$ico = Join-Path $root ($(if ($Icon -eq 'tower') { 'assets\agentcity.ico' } else { 'assets\san-fran-jado.ico' }))
foreach ($f in @($target, $ico)) { if (-not (Test-Path $f)) { Write-Host "Missing: $f  (run this from the project folder after 'git pull')" -ForegroundColor Red; exit 1 } }
$desktop = [Environment]::GetFolderPath('Desktop')   # works with OneDrive desktops too
# Remove older AgentCity / San Fran Jado shortcuts so there is just one, and stale copies of the launcher on the desktop
Get-ChildItem $desktop -Filter *.lnk -ErrorAction SilentlyContinue | Where-Object { $_.BaseName -match '^(AgentCity|San Fran Jado)$' } | Remove-Item -ErrorAction SilentlyContinue
$stale = Join-Path $desktop 'Start San Fran Jado.bat'
if ((Test-Path $stale) -and ((Resolve-Path $stale).Path -ne (Resolve-Path $target).Path)) { Remove-Item $stale; Write-Host "Removed an old copy of the launcher from the desktop (the shortcut replaces it)." }
$shell = New-Object -ComObject WScript.Shell
$link = $shell.CreateShortcut((Join-Path $desktop 'San Fran Jado.lnk'))
$link.TargetPath = $target
$link.WorkingDirectory = $root
$link.IconLocation = "$ico,0"
$link.Description = 'San Fran Jado · AgentCity'
$link.Save()
try { ie4uinit.exe -show } catch {}
Write-Host "Done: 'San Fran Jado' is on your desktop with the $Icon icon ($desktop)." -ForegroundColor Green
