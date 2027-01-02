@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Nướng ánh sáng cả thành phố (các phố đã vẽ) bằng Blender : 9 giờ, 10 cm, 64 tia. Chạy lại được : nhóm nào xong rồi thì bỏ qua.
set "BL=%~dp0blender_portable\blender.exe"
if not exist "%BL%" set "BL=%~dp0..\do_toc_do\blender_portable\blender.exe"
if not exist "%BL%" (
  echo Không thấy Blender. Đặt thư mục này cạnh thư mục do_toc_do cũ, hoặc chép blender_portable vào đây.
  pause & exit /b
)
echo Bắt đầu %date% %time% > gio.txt
call :chay lo.txt du_lieu_tp ra_thanh_pho
call :chay lo38.txt du_lieu_b38 ra_b38
echo Xong %date% %time% >> gio.txt
echo.
echo Xong cả thành phố. Nén hai thư mục ra_thanh_pho, ra_b38 và tệp gio.txt rồi gửi cho Claude.
pause
exit /b

:chay
if not exist "%~1" exit /b
if not exist "%~3" mkdir "%~3"
for /f "usebackq tokens=1,2" %%a in ("%~1") do (
  if not exist "%~3\xong_%%a.txt" (
    echo.
    echo ===== %~3 nhóm %%a : %%b =====
    "%BL%" -b --python-exit-code 1 -P nuong_bl.py -- "%~dp0%~2" "%~dp0%~3" %%b 64 9
    if not errorlevel 1 echo xong> "%~3\xong_%%a.txt"
  )
)
exit /b
