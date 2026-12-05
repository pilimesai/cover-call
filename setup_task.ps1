$pythonPath = "C:\Users\User\AppData\Local\Python\pythoncore-3.14-64\python.exe"
$scriptPath = "d:\vibe code\cover call\generate_data.py"
$workDir    = "d:\vibe code\cover call"

$cmdArgs = "-NoProfile -WindowStyle Hidden -Command `"Set-Location '$workDir'; git pull --rebase --autostash origin main; & '$pythonPath' '$scriptPath'; & '$pythonPath' fetch_margins.py; & '$pythonPath' fetch_panic_margin.py; & '$pythonPath' fetch_elnino.py; & '$pythonPath' fetch_water.py; & '$pythonPath' fetch_super_elnino.py; Start-Sleep -Seconds 4; & '$pythonPath' calendar-spread/fetch_data.py; git add data/data.json data/margins.json data/panic_margin.json data/elnino_tracker.json data/water_tracker.json data/super_elnino.json calendar-spread/data/market.json; if ((git status --porcelain data/ calendar-spread/data/)) { git commit -m 'chore: auto-update historical data'; git push origin main }`""

$action = New-ScheduledTaskAction `
    -Execute "powershell.exe" `
    -Argument $cmdArgs `
    -WorkingDirectory $workDir

$triggers = @(
    (New-ScheduledTaskTrigger -Daily -At "15:30"),
    (New-ScheduledTaskTrigger -Daily -At "21:15")
)

$settings = New-ScheduledTaskSettingsSet `
    -ExecutionTimeLimit (New-TimeSpan -Minutes 10) `
    -StartWhenAvailable `
    -RunOnlyIfNetworkAvailable

Register-ScheduledTask `
    -TaskName "CoverCall_UpdateData" `
    -Action $action `
    -Trigger $triggers `
    -Settings $settings `
    -Description "Auto update Cover Call, Panic Margin, and Calendar Spread data after TW stock market close" `
    -Force

Write-Host "Task registered successfully. Runs daily at 15:30 and 21:15."
