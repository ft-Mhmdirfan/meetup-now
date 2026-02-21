@echo off
echo Adding Node.js firewall rules...
netsh advfirewall firewall add rule name="Node.js Expo Server" dir=in action=allow program="%ProgramFiles%\nodejs\node.exe" enable=yes
netsh advfirewall firewall add rule name="Node.js Expo Server Out" dir=out action=allow program="%ProgramFiles%\nodejs\node.exe" enable=yes
echo Done! Firewall rules added.
pause
