$lines = Get-Content 'server.js'
$lines[0..4945] | Set-Content 'server_fixed.js' -Encoding UTF8
Write-Host "Fixed file created successfully"
