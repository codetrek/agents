@echo off
setlocal
set "ENV_SETUP_FILE=%~f0"
rem Use Windows PowerShell modules even when launched from PowerShell 7.
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -Command "$source = Get-Content -LiteralPath $env:ENV_SETUP_FILE -Raw; & ([scriptblock]::Create(($source -split '(?m)^# POWERSHELL_START\r?$', 2)[1]))"
exit /b %errorlevel%

# POWERSHELL_START
$ErrorActionPreference = 'Stop'

# Windows PowerShell's New-Item requires elevation even with Developer Mode enabled.
Add-Type @'
using System.Runtime.InteropServices;
public static class EnvSetupLinks {
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    [return: MarshalAs(UnmanagedType.U1)]
    public static extern bool CreateSymbolicLink(string link, string target, uint flags);
}
'@

function Ensure-Directory($Path) {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
}

function Link-Item($Source, $Destination) {
    if (-not (Test-Path -LiteralPath $Source)) {
        throw "Link source does not exist: $Source"
    }
    $existing = Get-Item -LiteralPath $Destination -Force -ErrorAction SilentlyContinue
    if ($null -eq $existing) {
        $parent = Split-Path -Parent $Destination
        $name = Split-Path -Leaf $Destination
        $existing = Get-ChildItem -LiteralPath $parent -Force -Filter $name |
            Where-Object { $_.Name -ieq $name }
    }
    if ($null -ne $existing) {
        if ($existing.LinkType -notin @('SymbolicLink', 'Junction')) {
            throw "$Destination already exists. Move it aside and run setup again."
        }
        $target = @($existing.Target)[0]
        if ($target) {
            if ($target.StartsWith('\??\') -or $target.StartsWith('\\?\')) {
                $target = $target.Substring(4)
                if ($target -like 'UNC\*') { $target = '\\' + $target.Substring(4) }
            }
            $target = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine((Split-Path -Parent $Destination), $target))
            if ($target.TrimEnd('\') -ieq $Source.TrimEnd('\')) { return }
        }
        # Delete only the link itself, including directory links and broken links.
        $existing.Delete()
    }
    $flags = 2 # SYMBOLIC_LINK_FLAG_ALLOW_UNPRIVILEGED_CREATE
    if ((Get-Item -LiteralPath $Source).PSIsContainer) { $flags = $flags -bor 1 }
    if (-not [EnvSetupLinks]::CreateSymbolicLink($Destination, $Source, $flags)) {
        $errorCode = [System.Runtime.InteropServices.Marshal]::GetLastWin32Error()
        if ($errorCode -eq 1314) {
            throw "Creating $Destination requires an Administrator terminal or Windows Developer Mode."
        }
        throw (New-Object System.ComponentModel.Win32Exception($errorCode))
    }
    Write-Host "Linked $Destination"
}

function Install-GitPullTask($Checkout) {
    $git = (Get-Command git.exe -CommandType Application).Source
    $gitLiteral = $git.Replace("'", "''")
    $command = @"
`$env:GIT_TERMINAL_PROMPT = '0'
`$env:GIT_SSH_COMMAND = 'ssh -o BatchMode=yes -o ConnectTimeout=20'
& '$gitLiteral' -c credential.interactive=false -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=20 pull --ff-only
exit `$LASTEXITCODE
"@
    $encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($command))
    $powershell = Join-Path $PSHOME 'powershell.exe'
    $action = New-ScheduledTaskAction -Execute $powershell -WorkingDirectory $Checkout `
        -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -EncodedCommand $encoded"
    $interval = New-TimeSpan -Minutes 15
    $triggerParams = @{
        Once = $true
        At = (Get-Date).Add($interval)
        RepetitionInterval = $interval
    }
    $durationParam = (Get-Command New-ScheduledTaskTrigger).Parameters['RepetitionDuration']
    if ($null -ne $durationParam -and ($durationParam.ParameterSets.Values | Where-Object { $_.IsMandatory })) {
        $triggerParams['RepetitionDuration'] = New-TimeSpan -Days 3650
    }
    $trigger = New-ScheduledTaskTrigger @triggerParams
    $userSid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    $principal = New-ScheduledTaskPrincipal -UserId $userSid -LogonType Interactive -RunLevel Limited
    $settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew `
        -ExecutionTimeLimit (New-TimeSpan -Minutes 10) `
        -StartWhenAvailable `
        -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

    Register-ScheduledTask -TaskName "Codetrek Agents Git Pull ($userSid)" -Action $action `
        -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
}

try {
    $profileRoot = [System.IO.Path]::GetFullPath($env:USERPROFILE)
    $repo = Split-Path -Parent $env:ENV_SETUP_FILE

    $agents = Join-Path $profileRoot '.agents'
    if ($repo.TrimEnd('\') -ine $agents.TrimEnd('\')) {
        Link-Item $repo $agents
    }

    $codex = if ($env:CODEX_HOME) {
        [System.IO.Path]::GetFullPath($env:CODEX_HOME)
    } else {
        Join-Path $profileRoot '.codex'
    }
    Ensure-Directory $codex
    Link-Item (Join-Path $agents 'AGENTS.md') (Join-Path $codex 'AGENTS.md')
    Link-Item (Join-Path $agents 'agents') (Join-Path $codex 'agents')

    $claude = Join-Path $profileRoot '.claude'
    Ensure-Directory $claude
    Link-Item (Join-Path $agents 'AGENTS.md') (Join-Path $claude 'CLAUDE.md')
    Link-Item (Join-Path $agents 'skills') (Join-Path $claude 'skills')

    $copilot = Join-Path $profileRoot '.copilot'
    Ensure-Directory $copilot
    Link-Item (Join-Path $agents 'skills') (Join-Path $copilot 'skills')
    Link-Item (Join-Path $agents 'agents') (Join-Path $copilot 'agents')

    Install-GitPullTask $repo

    Write-Host 'Done!'
} catch {
    [Console]::Error.WriteLine("ERROR: " + $_.Exception.Message)
    exit 1
}
