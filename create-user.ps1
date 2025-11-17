# Script to create a Gameshift user
# Make sure your Next.js app is running first (npm run dev)

$body = @{
    referenceId = "user-1"
    email = "test@example.com"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/users/create" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body
    
    Write-Host "User created successfully!" -ForegroundColor Green
    Write-Host "Reference ID: $($response.user.referenceId)" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Now update lib/data/mockUsers.ts with this referenceId:" -ForegroundColor Yellow
    Write-Host "gameshiftReferenceId: '$($response.user.referenceId)'" -ForegroundColor Yellow
} catch {
    Write-Host "Error creating user:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host $_.ErrorDetails.Message -ForegroundColor Red
    }
}

