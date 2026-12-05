# Puts an "AgentCity" shortcut with the AgentCity tower icon on your Windows desktop.
# Run once from the project folder:  powershell -ExecutionPolicy Bypass -File tools\desktop-shortcut.ps1
# It starts the app the same way as double-clicking "Start San Fran Jado.bat" (which updates itself first).
$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root 'Start San Fran Jado.bat'
$icon = Join-Path $root 'assets\agentcity.ico'
if (-not (Test-Path $target)) { Write-Host "Could not find 'Start San Fran Jado.bat' in $root. Run this from the project folder."; exit 1 }
$desktop = [Environment]::GetFolderPath('Desktop')   # works with OneDrive desktops too
$shell = New-Object -ComObject WScript.Shell
$link = $shell.CreateShortcut((Join-Path $desktop 'AgentCity.lnk'))
$link.TargetPath = $target
$link.WorkingDirectory = $root
$link.IconLocation = "$icon,0"
$link.Description = 'AgentCity: your content team, in a city'
$link.Save()
Write-Host "Done: 'AgentCity' is on your desktop ($desktop)."
