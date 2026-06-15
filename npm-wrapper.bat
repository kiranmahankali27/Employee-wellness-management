@echo off
REM Wrapper script to use portable Node.js
set "NODE_PATH=%~dp0.tools\node-v20.19.3-win-x64"
set "PATH=%NODE_PATH%;%PATH%"
call "%NODE_PATH%\npm.cmd" %*
