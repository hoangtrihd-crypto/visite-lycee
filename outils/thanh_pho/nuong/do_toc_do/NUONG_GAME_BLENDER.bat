@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Nướng khu Ngã Sáu bằng Blender, ra thẳng ô ánh sáng của game (thư mục ra_game). Đặt tệp này và nuong_bl.py vào thư mục do_toc_do.
set "BL=%~dp0blender_portable\blender.exe"
if not exist "%BL%" (
  echo Chưa có Blender. Chạy CHAY_DO_TOC_DO.bat, chọn 3 một lần để tải Blender, rồi chạy lại tệp này.
  pause & exit /b
)
echo.
echo   Nướng ô ánh sáng của game bằng Blender (khu Ngã Sáu, 7 giờ)
echo   1. 64 tia, card đồ họa (mặc định)
echo   2. 24 tia, card đồ họa
echo   3. 64 tia, chỉ CPU
set /p c=Chọn (Enter = 1): 
if "%c%"=="" set c=1
set T=64& set M=
if "%c%"=="2" set T=24
if "%c%"=="3" set M=cpu
"%BL%" -b -P nuong_bl.py -- "%~dp0du_lieu" "%~dp0ra_game" -11_4,-10_4 %T% 7 %M%
echo.
echo Xong. Thời gian ở dòng KET_QUA phía trên, ảnh ở thư mục ra_game.
pause
