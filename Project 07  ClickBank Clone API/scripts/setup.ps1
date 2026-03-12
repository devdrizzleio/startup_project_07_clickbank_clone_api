<#
.SYNOPSIS
    Setup script for ClickBank Clone API
.DESCRIPTION
    Configures environment, installs dependencies, and starts Docker containers
.PARAMETER Environment
    Target environment: dev or prod
.PARAMETER Docker
    Use Docker Compose for setup
#>

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("dev", "prod")]
    [string]$Environment = "dev",
    
    [Parameter(Mandatory=$false)]
    [switch]$Docker
)

Write-Host "💰 Setting up ClickBank Clone API - Environment: $Environment" -ForegroundColor Cyan

# Create .env if not exists
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Created .env file from .env.example" -ForegroundColor Green
    
    if ($Environment -eq "prod") {
        # Generate secure JWT secret
        $jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object { [char]$_ })
        (Get-Content .env) -replace 'JWT_SECRET=.*', "JWT_SECRET=$jwtSecret" | Set-Content .env
        Write-Host "✅ Generated secure JWT secret" -ForegroundColor Green
    }
}

# Install dependencies
Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed" -ForegroundColor Green

if ($Docker) {
    Write-Host "Starting Docker containers..." -ForegroundColor Yellow
    docker-compose -f docker/docker-compose.yml up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to start Docker containers" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Docker containers started" -ForegroundColor Green
    
    # Wait for Neo4j
    Write-Host "Waiting for Neo4j to be ready..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
}

Write-Host @"

✅ Setup complete!

Next steps:
1. Update .env file with your configuration
2. Run 'npm run dev' to start development server
3. Import Thunder Client collection from tests/thunder-collection.json
4. Test the API endpoints

Services:
- API: http://localhost:3000
- Neo4j Browser: http://localhost:7474 (neo4j/password123)

Happy affiliate marketing! 🚀
"@ -ForegroundColor Green