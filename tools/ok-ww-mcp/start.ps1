param(
    [string]$Root = $env:OK_WW_ROOT,
    [string]$Python,
    [ValidateRange(0, 65535)][int]$Port = 8765
)
$ErrorActionPreference = 'Stop'
if (!$Root) { $Root = Join-Path $PSScriptRoot '..\..\..\ok-wuthering-waves' }
if (!(Test-Path -LiteralPath (Join-Path $Root 'config.py') -PathType Leaf)) {
    throw 'Point -Root or OK_WW_ROOT at the ok-wuthering-waves source directory.'
}
if (!$Python) { $Python = Join-Path $Root '.venv\Scripts\python.exe' }
if (!(Test-Path -LiteralPath $Python -PathType Leaf)) {
    throw 'Missing Python environment. Install ok-wuthering-waves dependencies and specify -Python with the interpreter path.'
}
$Python = (Resolve-Path -LiteralPath $Python).Path
Push-Location -LiteralPath $Root
try {
    & $Python -m ok mcp --config config:config --port $Port
    if ($LASTEXITCODE -ne 0) { throw "ok-script exited with code $LASTEXITCODE" }
} finally {
    Pop-Location
}
