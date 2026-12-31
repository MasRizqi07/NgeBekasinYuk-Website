param([ValidateSet("setup","test","build","start","browser","dev","seed","env")]$Task="setup")
$ErrorActionPreference = "Stop"
Push-Location "$PSScriptRoot/../apps/web"
try {
$state = ".next-qa"
$secrets = "$state/.env"
if (!(Test-Path $secrets)) {
    if ($Task -ne "setup") { throw "Run setup first" }
    New-Item -ItemType Directory -Force $state | Out-Null
    @("POSTGRES_PASSWORD","AUTH_SECRET","ADMIN_STEP_UP_SECRET","TOTP_ENCRYPTION_KEY") | ForEach-Object {
        "$_=$([guid]::NewGuid().ToString('N'))$([guid]::NewGuid().ToString('N'))"
    } | Set-Content $secrets -Encoding ascii
}
Get-Content $secrets | ForEach-Object {
    $key,$value = $_.Split('=')
    Set-Item "env:$key" $value
}
$env:DATABASE_URL="postgresql://postgres:$($env:POSTGRES_PASSWORD)@127.0.0.1:15437/nby_qa?schema=public"
$env:APP_ENV="test"
$env:QA_LOCAL_HTTP="1"
$env:SESSION_COOKIE_NAME="ngebekasinyuk_session"
$env:DEMO_KYC_PROVIDER=$env:DEMO_WITHDRAWAL_PROVIDER=$env:DEMO_PAYMENT_PROVIDER="true"
$env:NEXT_PUBLIC_APP_URL=$env:PLAYWRIGHT_TEST_BASE_URL="http://localhost:3327"
$env:LISTING_UPLOAD_DIR="$PWD/$state/uploads"
$env:NEXT_TELEMETRY_DISABLED="1"
function Invoke-ProjectCommand {
    & pnpm @args
    if ($LASTEXITCODE) { throw "Command failed: pnpm $args" }
}
switch ($Task) {
    setup {
        if (!(docker ps -aq --filter "name=^/nby-qa-local$")) {
            docker run -d --name nby-qa-local -p 127.0.0.1:15437:5432 -e POSTGRES_PASSWORD -e POSTGRES_DB=nby_qa postgres:16-alpine
        } else { docker start nby-qa-local }
        if ($LASTEXITCODE) { throw "Docker failed" }
        for ($i=0; $i -lt 30; $i++) {
            docker exec nby-qa-local pg_isready -h 127.0.0.1 -U postgres -d nby_qa | Out-Null
            if (!$LASTEXITCODE) { break }
            Start-Sleep 1
        }
        Invoke-ProjectCommand exec prisma validate
        Invoke-ProjectCommand exec prisma generate
        Invoke-ProjectCommand exec prisma migrate deploy
        Invoke-ProjectCommand exec prisma migrate status
    }
    seed { Invoke-ProjectCommand run db:seed }
    test { Invoke-ProjectCommand exec vitest run --no-file-parallelism }
    build { Invoke-ProjectCommand run build }
    start { Invoke-ProjectCommand exec next start -H localhost -p 3327 }
    browser { Invoke-ProjectCommand run test:e2e }
    dev { Invoke-ProjectCommand exec next dev -H localhost -p 3327 }
}
} finally { Pop-Location }
