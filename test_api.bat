@echo off
echo Testing /api/conversations endpoint directly...
echo.
echo Step 1: Login as Admin
curl -X POST http://localhost:5000/api/login -H "Content-Type: application/json" -d "{\"email\":\"fahadkhalid790@gmail.com\",\"password\":\"123321qwe\"}" > temp_login.json

echo.
echo Step 2: Extract token and call /api/conversations
for /f "tokens=2 delims=:," %%a in ('type temp_login.json ^| findstr "token"') do set TOKEN=%%a
set TOKEN=%TOKEN:"=%
set TOKEN=%TOKEN:~0,-1%

echo.
echo Calling /api/conversations...
curl -H "Authorization: Bearer %TOKEN%" http://localhost:5000/api/conversations

echo.
echo.
echo Done! Check if conversations have 'other_user_id' field above.
del temp_login.json
