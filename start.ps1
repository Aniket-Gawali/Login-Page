$username = Read-Host 'Enter the demo username'
$securePassword = Read-Host 'Enter the demo password' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $env:LOGIN_USERNAME = $username
    $env:LOGIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    node (Join-Path $PSScriptRoot 'server.js')
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    Remove-Item Env:LOGIN_USERNAME -ErrorAction SilentlyContinue
    Remove-Item Env:LOGIN_PASSWORD -ErrorAction SilentlyContinue
}
