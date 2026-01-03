$filePath = "c:\Users\Dell\Downloads\virtual-software-house\src\Dashboard.js"
$content = Get-Content $filePath
$newContent = $content[0..315] + $content[384..($content.Length-1)]
$newContent | Set-Content $filePath
Write-Host "Removed lines 317-384 from Dashboard.js"
