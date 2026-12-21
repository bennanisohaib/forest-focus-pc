!include "nsDialogs.nsh"
!include "LogicLib.nsh"

!ifndef BUILD_UNINSTALLER

Var OptionsDialog
Var ChkDesktop
Var ChkKeepData
Var CreateDesktopState
Var KeepDataState
Var OldVersionFound
Var OldUninstallPath

!macro customInit
  StrCpy $CreateDesktopState ${BST_CHECKED}
  StrCpy $KeepDataState ${BST_CHECKED}
  StrCpy $OldVersionFound ""
  StrCpy $OldUninstallPath ""

  ReadRegStr $OldVersionFound HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "DisplayVersion"
  ReadRegStr $OldUninstallPath HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "UninstallString"

  ${If} $OldVersionFound == ""
    ReadRegStr $OldVersionFound HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "DisplayVersion"
    ReadRegStr $OldUninstallPath HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "UninstallString"
  ${EndIf}

  ${If} $OldVersionFound != ""
    MessageBox MB_YESNO|MB_ICONQUESTION "An existing version of ${PRODUCT_NAME} ($OldVersionFound) is already installed.$\r$\n$\r$\nDo you want to remove version $OldVersionFound and install version ${VERSION}?" /SD IDYES IDYES forest_upgrade_yes IDNO forest_upgrade_no
    forest_upgrade_no:
      Abort
    forest_upgrade_yes:
      nsExec::Exec 'taskkill /F /IM "Forest Focus PC.exe" /T'
      nsExec::Exec 'taskkill /F /IM "Forest.exe" /T'
      ; Keep existing data safely until the user makes their choice on the Options page.
      ${If} $OldUninstallPath != ""
        ExecWait '$OldUninstallPath /S --keep-app-data'
      ${EndIf}
  ${Else}
    nsExec::Exec 'taskkill /F /IM "Forest Focus PC.exe" /T'
  ${EndIf}
!macroend

!macro customPageAfterChangeDir
  Page custom ForestOptionsPageCreate ForestOptionsPageLeave
!macroend

Function ForestOptionsPageCreate
  nsDialogs::Create 1018
  Pop $OptionsDialog
  ${If} $OptionsDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 22u "Choose installation options for ${PRODUCT_NAME} v${VERSION}:"
  Pop $0

  ${NSD_CreateCheckbox} 10u 32u 95% 14u "Create a shortcut on the Desktop"
  Pop $ChkDesktop
  ${NSD_SetState} $ChkDesktop $CreateDesktopState

  ${NSD_CreateCheckbox} 10u 56u 95% 14u "Keep existing data and create a backup before upgrading"
  Pop $ChkKeepData
  ${NSD_SetState} $ChkKeepData $KeepDataState

  ${NSD_CreateLabel} 24u 74u 92% 30u "Backup is saved to %APPDATA%\forest-focus-pc\backups\pre-v${VERSION}\ before installing. Uncheck to start with a fresh profile."
  Pop $0

  nsDialogs::Show
FunctionEnd

Function ForestOptionsPageLeave
  ${NSD_GetState} $ChkDesktop $CreateDesktopState
  ${NSD_GetState} $ChkKeepData $KeepDataState
FunctionEnd

!macro customInstall
  StrCpy $R0 "$APPDATA\forest-focus-pc"
  StrCpy $R2 "$APPDATA\forest-pc"
  StrCpy $R1 "$R0\backups\pre-v${VERSION}"

  ${If} $KeepDataState == ${BST_CHECKED}
    ${If} ${FileExists} "$R0\forest-data-v3.json"
    ${OrIf} ${FileExists} "$R2\forest-data-v3.json"
    ${OrIf} ${FileExists} "$R2\forest-data.json"
      CreateDirectory "$R1"
      ${If} ${FileExists} "$R0\forest-data-v3.json"
        CopyFiles /SILENT "$R0\forest-data-v3.json" "$R1\forest-data-v3.json"
      ${EndIf}
      ${If} ${FileExists} "$R2\forest-data-v3.json"
        CopyFiles /SILENT "$R2\forest-data-v3.json" "$R1\legacy-forest-data-v3.json"
      ${EndIf}
      ${If} ${FileExists} "$R2\forest-data.json"
        CopyFiles /SILENT "$R2\forest-data.json" "$R1\legacy-forest-data.json"
      ${EndIf}
    ${EndIf}
  ${Else}
    Delete "$R0\forest-data-v3.json"
    Delete "$R0\forest-data-v3.json.bak"
  ${EndIf}

  ${If} $CreateDesktopState == ${BST_CHECKED}
    CreateShortCut "$DESKTOP\${SHORTCUT_NAME}.lnk" "$INSTDIR\${PRODUCT_FILENAME}.exe" "" "$INSTDIR\resources\icon.ico" 0
  ${Else}
    Delete "$DESKTOP\${SHORTCUT_NAME}.lnk"
  ${EndIf}
  ; Also update Start Menu shortcut to display our emerald pine tree icon
  CreateShortCut "$SMPROGRAMS\${SHORTCUT_NAME}.lnk" "$INSTDIR\${PRODUCT_FILENAME}.exe" "" "$INSTDIR\resources\icon.ico" 0
!macroend

!endif
