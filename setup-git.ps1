# Script para inicializar o repositório Git do GYMcontrol
# Execute este script após instalar o Git no seu sistema

Write-Host "Iniciando configuração do Git para GYMcontrol..." -ForegroundColor Green

# Verificar se Git está disponível
$gitPath = "C:\Program Files\Git\bin\git.exe"
$gitCmd = "git"

if (-not (Test-Path $gitPath)) {
    Write-Host "❌ Git não encontrado em $gitPath" -ForegroundColor Red
    Write-Host "Por favor, instale o Git em https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Usar o caminho completo do Git
$env:Path = "C:\Program Files\Git\bin;$env:Path"

# Inicializar repositório
Write-Host "`nInicializando repositório Git..." -ForegroundColor Cyan
& $gitPath init
& $gitPath config user.name "GYMcontrol User"
& $gitPath config user.email "user@gymcontrol@example.com"

# Adicionar remoto
Write-Host "`nConectando ao repositório remoto..." -ForegroundColor Cyan
& $gitPath remote add origin https://github.com/nicolasrorigues-tech/GYMcontrol.git

# Adicionar arquivos
Write-Host "`nAdicionando arquivos ao staging..." -ForegroundColor Cyan
& $gitPath add .

# Fazer commit
Write-Host "`nFazendo primeiro commit..." -ForegroundColor Cyan
& $gitPath commit -m "Initial commit: GYMcontrol workout tracker application"

# Renomear branch para main
Write-Host "`nRenomeando branch para 'main'..." -ForegroundColor Cyan
& $gitPath branch -M main

# Push
Write-Host "`nEnviando arquivos para GitHub..." -ForegroundColor Cyan
Write-Host "⚠️  Você será solicitado a inserir suas credenciais do GitHub" -ForegroundColor Yellow
& $gitPath push -u origin main

# Verificar status final
Write-Host "`n✅ Configuração concluída!" -ForegroundColor Green
Write-Host "`nStatus do repositório:" -ForegroundColor Cyan
& $gitPath status
& $gitPath log --oneline -1
