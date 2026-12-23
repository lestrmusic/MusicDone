param([string]$LogFile = "")
$ErrorActionPreference = "SilentlyContinue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$root = (Get-Location).Path
$outPath = Join-Path $root "REVIEW.md"
$notesPath = Join-Path $root ".agents\review_notes.tmp"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$sb = New-Object System.Text.StringBuilder

[void]$sb.AppendLine("# REVIEW REPORT")
[void]$sb.AppendLine("Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')")
[void]$sb.AppendLine("")

[void]$sb.AppendLine("## 1. Summary & Checks")
if (Test-Path $notesPath) {
    [void]$sb.AppendLine([System.IO.File]::ReadAllText($notesPath, [System.Text.Encoding]::UTF8))
    Remove-Item $notesPath -Force -ErrorAction SilentlyContinue
} else {
    [void]$sb.AppendLine("(No agent notes provided)")
}
[void]$sb.AppendLine("")

[void]$sb.AppendLine("## 2. Git Status")
[void]$sb.AppendLine('```text')
$status = (git -c core.quotepath=false status --short 2>&1) -join "`n"
[void]$sb.AppendLine($status)
[void]$sb.AppendLine('```')
[void]$sb.AppendLine("")

[void]$sb.AppendLine("## 3. Git Diff")
[void]$sb.AppendLine('```diff')
$hasHead = $false
git rev-parse --verify HEAD 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) { $hasHead = $true }
$diffArgs = @("-c", "core.quotepath=false", "diff")
if ($hasHead) { $diffArgs += "HEAD" }
$diffArgs += @("--", ".", ":(exclude)*lock*", ":(exclude)*.lock", ":(exclude)*.min.*", ":(exclude)vendor/*", ":(exclude)dist/*", ":(exclude)build/*", ":(exclude)REVIEW.md", ":(exclude).agents/*")
$diff = (& git @diffArgs 2>&1) -join "`n"
[void]$sb.AppendLine($diff)
[void]$sb.AppendLine('```')
[void]$sb.AppendLine("")

$skipExt = @(".png",".jpg",".jpeg",".gif",".webp",".ico",".pdf",".zip",".7z",".rar",".exe",".dll",".ablx",".wav",".mp3",".mp4",".mov",".db",".sqlite",".woff",".woff2")
$untracked = git -c core.quotepath=false ls-files --others --exclude-standard -- . ":(exclude)REVIEW.md" ":(exclude).agents/*" ":(exclude)vendor/*" ":(exclude)dist/*" ":(exclude)build/*"
if ($untracked) {
    [void]$sb.AppendLine("## 4. New Files (up to 200 lines each)")
    foreach ($f in $untracked) {
        if (-not (Test-Path $f -PathType Leaf)) { continue }
        $ext = [System.IO.Path]::GetExtension($f).ToLower()
        if ($skipExt -contains $ext) {
            [void]$sb.AppendLine("- Skipped binary file: $f")
            continue
        }
        [void]$sb.AppendLine("### $f")
        [void]$sb.AppendLine('```')
        $lines = Get-Content -Path $f -Encoding UTF8 -TotalCount 200
        [void]$sb.AppendLine(($lines -join "`n"))
        [void]$sb.AppendLine('```')
    }
    [void]$sb.AppendLine("")
}

if ($LogFile -and (Test-Path $LogFile -PathType Leaf)) {
    [void]$sb.AppendLine("## 5. Log Tail ($LogFile, last 40 lines)")
    [void]$sb.AppendLine('```text')
    $logTail = Get-Content -Path $LogFile -Encoding UTF8 -Tail 40
    [void]$sb.AppendLine(($logTail -join "`n"))
    [void]$sb.AppendLine('```')
}

[System.IO.File]::WriteAllText($outPath, $sb.ToString(), $utf8NoBom)
$lineCount = ($sb.ToString() -split "`n").Count
Write-Output "REVIEW.md ready. Total lines: $lineCount"
if ($lineCount -gt 1500) {
    Write-Output "WARNING: REVIEW.md exceeds 1500 lines. Split the task next time."
}
