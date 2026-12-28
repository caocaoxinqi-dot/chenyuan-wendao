@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在重新打包并发布到 https://chenyuan-wendao-888.surge.sh ...
node tools\build.mjs
node tools\publish.mjs
pause
