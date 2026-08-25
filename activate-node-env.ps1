$nodeHome = Join-Path $PSScriptRoot '.tools\nodejs\node-v24.19.0-win-x64'

if (-not (Test-Path (Join-Path $nodeHome 'node.exe'))) {
  throw 'Portable Node.js runtime not found under .tools\nodejs\node-v24.19.0-win-x64'
}

$env:PATH = "$nodeHome;$env:PATH"
$env:NODE_HOME = $nodeHome

Write-Output "Portable Node environment activated: $nodeHome"
Write-Output "node version: $(& (Join-Path $nodeHome 'node.exe') --version)"
