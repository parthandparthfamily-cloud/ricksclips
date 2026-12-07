@echo off
cd /d "%~dp0"
echo ===== Rain buys a lottery ticket: Blender Cycles render on your GPU, then MP4 =====
set "NAME=rain_lotto"
set "RES=1920x1080"
set "SAMPLES=128"
where ffmpeg >nul 2>nul || (echo ffmpeg is missing. & pause & exit /b)
set "BL="
for /d %%D in ("C:\Program Files\Blender Foundation\*") do if exist "%%~D\blender.exe" set "BL=%%~D\blender.exe"
if exist "C:\Blender\blender.exe" set "BL=C:\Blender\blender.exe"
if not defined BL for /f "delims=" %%B in ('where blender 2^>nul') do set "BL=%%B"
if not defined BL (echo Could not find Blender 5.x. & pause & exit /b)
echo Using Blender: "%BL%"
if not exist assets\rain.blend (
  if not exist assets mkdir assets
  echo Downloading the Rain rig from Blender Studio ^(CC-BY 4.0, about 67 MB^)...
  curl -fL -o assets\rain.blend "https://studio.blender.org/download-source/files/ec/a3/eca33a5611bd4ac174e6e03c4e5f4c7d-4.blend"
)
echo Rendering 360 frames (15 s). Safe to stop and re-run: it resumes where it left off.
"%BL%" -b --disable-autoexec assets\rain.blend --python scripts\lotto.py -- "%CD%\frames_lotto" anim %RES% %SAMPLES% 1-360
if not exist frames_lotto\f0360.png (echo. & echo RENDER STOPPED EARLY - screenshot the error above. Re-running this file resumes. & pause & exit /b)
if not exist Rendered mkdir Rendered
set "OUT=Rendered\%NAME%.mp4"
set /a N=1
:find
if not exist "%OUT%" goto go
set /a N+=1
set "OUT=Rendered\%NAME%_v%N%.mp4"
goto find
:go
ffmpeg -y -loglevel error -framerate 24 -i frames_lotto\f%%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 "%OUT%"
echo Done: %OUT%
pause
