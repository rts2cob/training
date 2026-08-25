param(
  [string[]]$Arguments = @('test')
)

. (Join-Path $PSScriptRoot 'activate-node-env.ps1')

$npxPath = Join-Path $env:NODE_HOME 'npx.cmd'
& $npxPath playwright @Arguments
exit $LASTEXITCODE