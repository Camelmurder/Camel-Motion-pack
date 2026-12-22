# Camel Motion Pack per-user installation. No changes to CSXS settings or program files.
$ErrorActionPreference = "Stop"
$source = Join-Path $PSScriptRoot "extension"
$manifest = Join-Path $source "CSXS\manifest.xml"
[xml]$xml = Get-Content -LiteralPath $manifest -Raw
$id = 'id.urbancognition.camelmotionpack'
if ($xml.ExtensionManifest.ExtensionBundleId -ne $id) { throw "Camel Motion Pack manifest mismatch." }
$root = Join-Path $env:APPDATA "Adobe\CEP\extensions"
$dest = Join-Path $root $id
if (Test-Path -LiteralPath $dest) {
    $existing = Get-Item -LiteralPath $dest
    if ($existing.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Check extension path." }
    [xml]$prior = Get-Content -LiteralPath (Join-Path $dest 'CSXS\manifest.xml') -Raw
    if ($prior.ExtensionManifest.ExtensionBundleId -ne $id) { throw "Destination is in use." }
    $backup = Join-Path $env:LOCALAPPDATA ("Camel Motion Pack\Backups\" + (Get-Date -Format "yyyyMMdd_HHmmss_fff"))
    New-Item -ItemType Directory -Path $backup -Force | Out-Null
    Copy-Item -LiteralPath $dest -Destination $backup -Recurse
    Write-Output "Backup $backup"
}
$files = @('CSXS\manifest.xml','index.html','tools.js','brand.js','ui.js','ui.css','preview.js','host\main.jsx','host\text.jsx','host\animate.jsx','host\fx.jsx','host\cursors.js','host\interaction.jsx')
foreach ($name in $files) {
    if (-not (Test-Path -LiteralPath (Join-Path $source $name) -PathType Leaf)) {throw "Missing $name"}
}
foreach ($name in $files) {
    $a = Join-Path $source $name
    $b = Join-Path $dest $name
    $parent = Split-Path $b
    New-Item -Path $parent -ItemType Directory -Force | Out-Null
    if ((Get-Item -LiteralPath $parent).Attributes -band [IO.FileAttributes]::ReparsePoint) {throw "Check folder $parent"}
    Copy-Item -LiteralPath $a -Destination $b -Force
    if ((Get-FileHash -LiteralPath $a).Hash -ne (Get-FileHash -LiteralPath $b).Hash) {throw "Check $name"}
}
Write-Output "Verified $($files.Count) files at $dest"
Write-Output "After Effects > Window > Extensions > Camel Motion Pack"

