@echo off
setlocal
set "PROJECT_ROOT=%~dp0.."
"%PROJECT_ROOT%\.tools\node-v20.19.3-win-x64\node.exe" %*
endlocal
