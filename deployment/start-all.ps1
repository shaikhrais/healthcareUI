<#
start-all.ps1
Opens three PowerShell windows to start:
  1) backend dev server (npm run dev)
  2) generated tests (npx jest ...)
  3) Expo web (npm run web or npx expo start --web)

Usage: right-click -> Run with PowerShell, or from a PowerShell prompt:
  .\start-all.ps1
#>

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition

# create a backup of the previous launcher (if not already backed up)
$backupPath = Join-Path $repoRoot 'start-all.ps1.bak'
if (-not (Test-Path $backupPath)) {
	Copy-Item -Path (Join-Path $repoRoot 'start-all.ps1') -Destination $backupPath -Force -ErrorAction SilentlyContinue
}

$backendCmd = @"
cd `"$repoRoot\backend`"
if (-not (Test-Path node_modules)) { npm install }
if (-not (Test-Path .env) -and (Test-Path .env.example)) { Copy-Item .env.example .env -Force; Write-Host '.env created — edit MONGODB_URI & JWT_SECRET if needed' }
npm run dev
"@

$testCmd = @"
cd `"$repoRoot\backend`"
npx jest backend/tests/generated-code --runInBand --coverage=false
"@

$expoCmd = @"
cd `"$repoRoot`"
if (-not (Test-Path node_modules)) { npm install }
# prefer npm run web if available in package.json scripts
if (Test-Path package.json) {
	$pkg = Get-Content package.json -Raw
	if ($pkg -match '"web"\s*:\s*"') {
		npm run web
	} else {
		npx expo start --web
	}
} else {
	npx expo start --web
}
"@

Write-Host "Opening Backend window..."
Start-Process powershell -ArgumentList "-NoProfile","-NoExit","-Command",$backendCmd -WorkingDirectory (Join-Path $repoRoot 'backend') -WindowStyle Normal
Start-Sleep -Milliseconds 500

Write-Host "Opening Tests window..."
Start-Process powershell -ArgumentList "-NoProfile","-NoExit","-Command",$testCmd -WorkingDirectory (Join-Path $repoRoot 'backend') -WindowStyle Normal
Start-Sleep -Milliseconds 500

Write-Host "Opening Expo web window..."
Start-Process powershell -ArgumentList "-NoProfile","-NoExit","-Command",$expoCmd -WorkingDirectory $repoRoot -WindowStyle Normal

Write-Host "All windows started. Check each PowerShell window for logs."