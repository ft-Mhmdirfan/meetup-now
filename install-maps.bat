@echo off
echo ========================================
echo  Installing Map Package
echo ========================================
echo.

cd /d "d:\Group-Meetup-Connect (2)\Group-Meetup-Connect\Group-Meetup-Connect"

echo Installing react-native-maps...
call npx expo install react-native-maps

echo.
echo ========================================
echo  Installation Complete!
echo ========================================
echo.
echo Starting Expo with cleared cache...
echo.

call npx expo start --clear

pause
