; @@NAME_UPPER@@  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
; NO LICENCE IS GRANTED. See LICENCE.txt.
;
; The Windows installer, made the way Carpe Diem's and Inkwell's are: built by Inno Setup on GitHub's Windows machine
; from the folder build of @@NAME@@ (dist_installed\@@NAME@@). It installs for the current user only, with no
; administrator password, into
;   %LOCALAPPDATA%\Programs\@@NAME@@
; puts @@NAME@@ in the Start menu (and on the Desktop if you tick it), and registers an uninstaller in Settings, Apps.
;
; Your library is NOT in that folder. It lives in
;   %LOCALAPPDATA%\@@DATA@@\storage
; so installing, updating and uninstalling never touch it; before each install a COPY of it is made in
;   %LOCALAPPDATA%\@@DATA@@\backups\setup-<date and time>

#ifndef AppVersion
  #define AppVersion "@@PASS@@"
#endif
#ifndef SourceDir
  #define SourceDir "..\dist_installed\@@NAME@@"
#endif
#ifndef OutputDir
  #define OutputDir "..\dist"
#endif

[Setup]
AppId={{@@GUID@@}
AppName=@@NAME@@
AppVersion={#AppVersion}
AppVerName=@@NAME@@, build {#AppVersion}
AppPublisher=Yannie D. Forest
AppCopyright=Copyright (c) 2026 Yannie D. Forest. All rights reserved.
DefaultDirName={localappdata}\Programs\@@NAME@@
DefaultGroupName=@@NAME@@
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
OutputDir={#OutputDir}
OutputBaseFilename=@@NAME_DASH@@-{#AppVersion}-Windows-Setup
SetupIconFile=..\@@FILE@@.ico
UninstallDisplayIcon={app}\@@NAME@@.exe
UninstallDisplayName=@@NAME@@
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
ArchitecturesInstallIn64BitMode=x64

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "french"; MessagesFile: "compiler:Languages\French.isl"
; build 224: @@NAME@@'s eight languages; Inno Setup has no Haitian Creole of its own, so Kreyol.isl stands beside this file
Name: "kreyol"; MessagesFile: "compiler:Default.isl,Kreyol.isl"
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "portuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"
Name: "italian"; MessagesFile: "compiler:Languages\Italian.isl"
Name: "dutch"; MessagesFile: "compiler:Languages\Dutch.isl"
Name: "german"; MessagesFile: "compiler:Languages\German.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{userprograms}\@@NAME@@"; Filename: "{app}\@@NAME@@.exe"; WorkingDir: "{app}"; Comment: "@@NAME@@, build {#AppVersion}"
Name: "{userdesktop}\@@NAME@@"; Filename: "{app}\@@NAME@@.exe"; WorkingDir: "{app}"; Comment: "@@NAME@@, build {#AppVersion}"; Tasks: desktopicon

[Registry]
; build 164: Windows lists @@NAME@@ among its web browsers (Settings, Default apps); the app writes the same at every start
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@"; ValueType: string; ValueName: ""; ValueData: "@@NAME@@"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: """{app}\@@NAME@@.exe"",0"
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\@@NAME@@.exe"""
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities"; ValueType: string; ValueName: "ApplicationName"; ValueData: "@@NAME@@"
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities"; ValueType: string; ValueName: "ApplicationDescription"; ValueData: "@@NAME@@: search, browse and keep, on this computer"
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities"; ValueType: string; ValueName: "ApplicationIcon"; ValueData: """{app}\@@NAME@@.exe"",0"
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities\URLAssociations"; ValueType: string; ValueName: "http"; ValueData: "@@NAME@@URL"
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities\URLAssociations"; ValueType: string; ValueName: "https"; ValueData: "@@NAME@@URL"
Root: HKCU; Subkey: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities\StartMenu"; ValueType: string; ValueName: "StartMenuInternet"; ValueData: "@@NAME@@"
Root: HKCU; Subkey: "Software\RegisteredApplications"; ValueType: string; ValueName: "@@NAME@@"; ValueData: "Software\Clients\StartMenuInternet\@@NAME@@\Capabilities"; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\@@NAME@@URL"; ValueType: string; ValueName: ""; ValueData: "@@NAME@@ link"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\@@NAME@@URL"; ValueType: string; ValueName: "URL Protocol"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\@@NAME@@URL\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: """{app}\@@NAME@@.exe"",0"
Root: HKCU; Subkey: "Software\Classes\@@NAME@@URL\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\@@NAME@@.exe"" ""%1"""

[Run]
Filename: "{app}\@@NAME@@.exe"; Description: "{cm:LaunchProgram,@@NAME@@}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
Filename: "{sys}\taskkill.exe"; Parameters: "/F /IM ""@@NAME@@.exe"" /T"; Flags: runhidden; RunOnceId: "Stop@@NAME_ID@@"

[UninstallDelete]
Type: files; Name: "{app}\@@FILE@@_crash.log"

[Code]
{ Before anything changes: close a running @@NAME@@, and copy the folder that holds your library to backups. A copy
  only; nothing is moved or deleted. }
procedure CurStepChanged(CurStep: TSetupStep);
var
  Code: Integer;
  Src, Dst: String;
begin
  if CurStep = ssInstall then
  begin
    Exec(ExpandConstant('{sys}\taskkill.exe'), '/F /IM "@@NAME@@.exe" /T', '', SW_HIDE, ewWaitUntilTerminated, Code);
    Src := ExpandConstant('{localappdata}\@@DATA@@\storage');
    if DirExists(Src) then
    begin
      Dst := ExpandConstant('{localappdata}\@@DATA@@\backups\setup-') + GetDateTimeString('yyyymmdd-hhnnss', #0, #0) + '\storage';
      Exec(ExpandConstant('{sys}\robocopy.exe'), '"' + Src + '" "' + Dst + '" /E /R:1 /W:1 /NFL /NDL /NJH /NJS /XD Cache "Code Cache" GPUCache DawnCache GrShaderCache ShaderCache',
           '', SW_HIDE, ewWaitUntilTerminated, Code);
    end;
  end;
end;
