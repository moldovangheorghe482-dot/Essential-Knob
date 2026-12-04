param(
    [string]$ExtensionId = ""
)

$ErrorActionPreference = "Stop"
$HostDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = (Resolve-Path (Join-Path $HostDir "..\..")).Path
$ParentDir = Split-Path -Parent $RootDir
$HostName = "com.essentialknob.companion"
$ManifestPath = Join-Path $HostDir "$HostName.json"
$CsPath = Join-Path $HostDir "essential_knob_host.cs"
$ExePath = Join-Path $HostDir "essential_knob_host.exe"
$BatPath = Join-Path $HostDir "essential_knob_host.bat"

function Get-ChromiumPathExtensionId {
    param([string]$FolderPath)
    if (-not $FolderPath -or -not (Test-Path $FolderPath)) { return $null }
    $resolved = (Resolve-Path $FolderPath).Path.TrimEnd('\')
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $bytes = [System.Text.Encoding]::Unicode.GetBytes($resolved)
    $hash = $sha.ComputeHash($bytes)
    $sb = New-Object System.Text.StringBuilder 32
    for ($i = 0; $i -lt 16; $i++) {
        $b = $hash[$i]
        $hi = ($b -shr 4) -band 0x0F
        $lo = $b -band 0x0F
        [void]$sb.Append([char]([int][char]'a' + $hi))
        [void]$sb.Append([char]([int][char]'a' + $lo))
    }
    return $sb.ToString()
}

function Extract-IdsFromSettingsMap {
    param($MapObj, [System.Collections.Generic.List[string]]$IdsOut)
    if (-not $MapObj) { return }
    foreach ($prop in $MapObj.PSObject.Properties) {
        $info = $prop.Value
        $extPath = [string]$info.path
        $extName = ""
        if ($info.manifest -and $info.manifest.name) {
            $extName = [string]$info.manifest.name
        }
        if ($extPath -match "Essential Knob" -or $extName -match "Essential Knob") {
            if ($prop.Name -match "^[a-p]{32}$" -and -not $IdsOut.Contains($prop.Name)) {
                $IdsOut.Add($prop.Name)
            }
        }
    }
}

function Find-DetectedExtensionIds {
    $found = New-Object 'System.Collections.Generic.List[string]'

    # 1. Deterministic unpacked Chromium/Opera ID for extension folder(s)
    foreach ($extFolder in @(
        (Join-Path $ParentDir "extension"),
        (Join-Path $RootDir "extension")
    )) {
        $detId = Get-ChromiumPathExtensionId -FolderPath $extFolder
        if ($detId -and -not $found.Contains($detId)) {
            $found.Add($detId)
        }
    }

    # 2. Scan installed Chrome / Opera / Edge / Brave / Vivaldi / Chromium profiles
    $bases = @(
        (Join-Path $env:APPDATA "Opera Software\Opera Stable"),
        (Join-Path $env:APPDATA "Opera Software\Opera GX Stable"),
        (Join-Path $env:APPDATA "Opera Software\Opera Developer"),
        (Join-Path $env:LOCALAPPDATA "Google\Chrome\User Data"),
        (Join-Path $env:LOCALAPPDATA "Microsoft\Edge\User Data"),
        (Join-Path $env:LOCALAPPDATA "BraveSoftware\Brave-Browser\User Data"),
        (Join-Path $env:LOCALAPPDATA "Vivaldi\User Data"),
        (Join-Path $env:LOCALAPPDATA "Chromium\User Data")
    )
    foreach ($base in $bases) {
        if (-not (Test-Path $base)) { continue }
        $prefFiles = Get-ChildItem -Path $base -Recurse -Depth 2 -ErrorAction SilentlyContinue | Where-Object {
            -not $_.PSIsContainer -and ($_.Name -eq "Preferences" -or $_.Name -eq "Secure Preferences") -and $_.Length -gt 0
        }
        foreach ($pf in $prefFiles) {
            try {
                $raw = Get-Content -Path $pf.FullName -Raw -ErrorAction SilentlyContinue
                if ($raw -and ($raw -match "Essential Knob")) {
                    $json = $raw | ConvertFrom-Json -ErrorAction SilentlyContinue
                    if ($json -and $json.extensions) {
                        Extract-IdsFromSettingsMap -MapObj $json.extensions.settings -IdsOut $found
                        Extract-IdsFromSettingsMap -MapObj $json.extensions.opsettings -IdsOut $found
                    }
                }
            } catch {}
        }
    }

    return $found.ToArray()
}

function Build-NativeHostExecutable {
    if (-not (Test-Path $CsPath)) { return $false }
    $cscCandidates = @(
        "C:\Windows\Microsoft.NET\FrameworkArm64\v4.0.30319\csc.exe",
        "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
        "C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe"
    )
    $csc = $cscCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $csc) { return $false }

    $fwDir = Split-Path -Parent $csc
    $sysMgmtDll = Join-Path $fwDir "System.Management.dll"
    $refs = @("/reference:System.dll", "/reference:System.Core.dll")
    if (Test-Path $sysMgmtDll) {
        $refs += "/reference:$sysMgmtDll"
    }

    & $csc /nologo /optimize+ /target:exe /platform:anycpu "/out:$ExePath" $refs $CsPath | Out-Null
    return (Test-Path $ExePath)
}

$ids = New-Object 'System.Collections.Generic.List[string]'
foreach ($det in (Find-DetectedExtensionIds)) {
    if (-not $ids.Contains($det)) { $ids.Add($det) }
}

if ($ExtensionId) {
    $cleanId = $ExtensionId.Trim().Trim('/') -replace '^chrome-extension://', ''
    if ($cleanId -notmatch '^[a-p]{32}$') {
        Write-Error "Ungueltige Extension-ID '$cleanId'. Erwartet werden 32 Kleinbuchstaben (a-p) aus chrome://extensions / opera://extensions."
    }
    if (-not $ids.Contains($cleanId)) { $ids.Add($cleanId) }
} elseif ($ids.Count -eq 0) {
    Write-Host ""
    Write-Host "Keine installierte Essential-Knob-Extension automatisch erkannt." -ForegroundColor Yellow
    Write-Host "Oeffne in Opera/Chrome 'opera://extensions' bzw. 'chrome://extensions', kopiere die 32-stellige ID von 'Essential Knob Studio' und fuege sie hier ein:"
    $manual = (Read-Host "Extension-ID").Trim().Trim('/') -replace '^chrome-extension://', ''
    if ($manual -notmatch '^[a-p]{32}$') {
        Write-Error "Ungueltige Extension-ID '$manual'. Abgebrochen."
    }
    $ids.Add($manual)
}

$hostTargetPath = $BatPath
$builtExe = Build-NativeHostExecutable
if ($builtExe -and (Test-Path $ExePath)) {
    $hostTargetPath = $ExePath
} else {
    # Fallback to 8.3 short path for .bat to avoid cmd.exe space-quoting issues
    $shortCmd = cmd.exe /c "for %I in (`"$BatPath`") do @echo %~sI"
    if ($shortCmd -and ($shortCmd.Trim().Length -gt 0)) {
        $hostTargetPath = $shortCmd.Trim()
    }
}

$origins = @($ids | ForEach-Object { "chrome-extension://$_/" })
$manifestObj = [ordered]@{
    name = $HostName
    description = "Essential Knob Companion Auto-Starter"
    path = $hostTargetPath
    type = "stdio"
    allowed_origins = $origins
}
$manifestJson = $manifestObj | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($ManifestPath, $manifestJson, (New-Object System.Text.UTF8Encoding($false)))

$regRoots = @(
    "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Chromium\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Microsoft\Edge\NativeMessagingHosts\$HostName",
    "HKCU:\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Vivaldi\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Opera Software\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Opera Software\Opera Stable\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Opera Software\Opera GX Stable\NativeMessagingHosts\$HostName"
)

foreach ($rk in $regRoots) {
    New-Item -Path $rk -Force | Out-Null
    Set-ItemProperty -Path $rk -Name "(Default)" -Value $ManifestPath
}

Write-Host ""
Write-Host "OK! Native Messaging Host registriert:" -ForegroundColor Green
Write-Host "  Manifest : $ManifestPath"
Write-Host "  Host Bin : $hostTargetPath"
Write-Host "  Origins  : $($origins -join ', ')"
Write-Host "Ab sofort startet desktop\app.py automatisch beim Oeffnen der Browser-Extension."
