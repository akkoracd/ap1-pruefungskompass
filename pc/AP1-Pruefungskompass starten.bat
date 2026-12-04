@echo off
rem AP1 Pruefungskompass starten - oeffnet die App in einem eigenen Fenster (Edge/Chrome App-Modus)
setlocal
set "HTML=%~dp0AP1-Pruefungskompass.html"
set "URL=file:///%HTML:\=/%"
set "B=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%B%" set "B=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%B%" set "B=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%B%" (
  start "" "%B%" --app="%URL%"
) else (
  start "" "%HTML%"
)
