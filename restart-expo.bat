@echo off
echo ========================================
echo  Restarting Expo with Cleared Cache
echo ========================================
echo.

cd /d "d:\Group-Meetup-Connect (2)\Group-Meetup-Connect\Group-Meetup-Connect"

echo Clearing Expo cache...
npx expo start --clear

pause
