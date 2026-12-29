Unicode true
RequestExecutionLevel user
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!define GAME "The Alibi Engine"
!define PRODUCT "${GAME}.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\TheAlibiEngine"
Name "${GAME}"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\${GAME}"
SetCompressor /SOLID zlib
VIProductVersion "2.1.1.0"
VIAddVersionKey "ProductName" "${GAME}"
VIAddVersionKey "FileDescription" "${GAME} - The Night Line Setup"
VIAddVersionKey "FileVersion" "2.1.1"
VIAddVersionKey "LegalCopyright" "Invict Game Studio"
!define MUI_ICON "alibi.ico"
!define MUI_UNICON "alibi.ico"
!define MUI_WELCOMEPAGE_TITLE "The Alibi Engine$\r$\nThe Night Line"
!define MUI_WELCOMEPAGE_TEXT "An investigation in Vesper City, 2187.$\r$\n$\r$\nThis edition includes English voices, artwork and controller support. No network connection is needed to play.$\r$\n$\r$\nClose the game before installing an update.$\r$\n$\r$\nInstall location:$\r$\n$INSTDIR"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${PRODUCT}"
!define MUI_FINISHPAGE_RUN_NOTCHECKED
!define MUI_FINISHPAGE_TEXT "You can start the game from your desktop or Start menu.$\r$\n$\r$\nTo launch with a controller, open Steam, choose Games > Add a Non-Steam Game to My Library, then select The Alibi Engine.$\r$\n$\r$\nF11 toggles fullscreen."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "This edition requires 64-bit Windows 10 or later."
    Abort
  ${EndIf}
FunctionEnd

Section "Game"
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File /r "${STAGE}\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${GAME}.lnk" "$INSTDIR\${PRODUCT}"
  CreateShortcut "$DESKTOP\${GAME}.lnk" "$INSTDIR\${PRODUCT}"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${GAME}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${PRODUCT}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "2.1.1"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Invict Game Studio"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  !include "${STAGE}.nsh"
  Delete "$SMPROGRAMS\${GAME}.lnk"
  Delete "$DESKTOP\${GAME}.lnk"
  DeleteRegKey HKCU "${UNKEY}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
