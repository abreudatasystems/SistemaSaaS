# Script PowerShell para configurar Apache no XAMPP

Write-Host "=========================================" -ForegroundColor Green
Write-Host "CONFIGURANDO APACHE PARA BARBER_ADS" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Parar Apache
Write-Host "[1/5] Parando Apache..." -ForegroundColor Yellow
& "d:\XAMPP\apache\bin\httpd.exe" -k stop
Start-Sleep -Seconds 3

# Backup
Write-Host "[2/5] Fazendo backup de httpd.conf..." -ForegroundColor Yellow
Copy-Item "d:\XAMPP\apache\conf\httpd.conf" "d:\XAMPP\apache\conf\httpd.conf.backup" -Force

# Habilitar mod_rewrite
Write-Host "[3/5] Habilitando mod_rewrite..." -ForegroundColor Yellow
$content = Get-Content "d:\XAMPP\apache\conf\httpd.conf"
$content = $content -replace "#LoadModule rewrite_module", "LoadModule rewrite_module"
$content | Set-Content "d:\XAMPP\apache\conf\httpd.conf"

# AllowOverride All
Write-Host "[4/5] Configurando AllowOverride All..." -ForegroundColor Yellow
$content = Get-Content "d:\XAMPP\apache\conf\httpd.conf"
$content = $content -replace "AllowOverride None", "AllowOverride All"
$content | Set-Content "d:\XAMPP\apache\conf\httpd.conf"

# Iniciar Apache
Write-Host "[5/5] Iniciando Apache..." -ForegroundColor Yellow
& "d:\XAMPP\apache\bin\httpd.exe" -k start
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host "CONCLUÍDO!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Apache foi reiniciado com:" -ForegroundColor Cyan
Write-Host "- mod_rewrite HABILITADO" -ForegroundColor Cyan
Write-Host "- AllowOverride ALL configurado" -ForegroundColor Cyan
Write-Host ""
Write-Host "Agora acesse: http://localhost/Barber_ADS/public/admin/master/login" -ForegroundColor Yellow
Write-Host ""
Read-Host "Pressione ENTER para sair"
