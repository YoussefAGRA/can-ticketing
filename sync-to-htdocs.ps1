# Script PowerShell pour synchroniser le projet vers htdocs
# Exécutez ce script depuis le dossier du projet

$sourcePath = Get-Location
$destinationPath = "C:\xampp\htdocs\can-ticketing"

Write-Host "Synchronisation du projet vers htdocs..." -ForegroundColor Cyan
Write-Host "Source: $sourcePath" -ForegroundColor Yellow
Write-Host "Destination: $destinationPath" -ForegroundColor Yellow
Write-Host ""

# Vérifier que le dossier de destination existe
if (-not (Test-Path $destinationPath)) {
    Write-Host "Création du dossier de destination..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $destinationPath -Force | Out-Null
}

# Copier tous les fichiers
Write-Host "Copie des fichiers..." -ForegroundColor Cyan
Copy-Item -Path "$sourcePath\*" -Destination $destinationPath -Recurse -Force -Exclude ".git","node_modules"

Write-Host ""
Write-Host "✅ Synchronisation terminée !" -ForegroundColor Green
Write-Host ""
Write-Host "Vous pouvez maintenant accéder à l'application :" -ForegroundColor Cyan
Write-Host "http://localhost/can-ticketing/" -ForegroundColor Yellow
