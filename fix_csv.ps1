$path = 'C:\EXPENSE TRACKER APP\frontend\src\components\EXPENSE LIST\Expenselist.jsx'
$content = Get-Content -Raw $path
$newContent = $content -replace 'replace\(\/\\[\\\]\\"\/g', 'replace(/\"/g')
Set-Content -Path $path -Value $newContent
Write-Host 'File updated'