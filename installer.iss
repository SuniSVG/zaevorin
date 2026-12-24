; Inno Setup 6 Script for Ravishton v6.2 Desktop Studio
#ifndef MyAppVersion
  #define MyAppVersion "6.2.0"
#endif

[Setup]
AppId={{DEC2B9C6-4E85-461F-BEDF-D618389E2124}
AppName=Ravishton
AppVersion={#MyAppVersion}
AppPublisher=Nguyen Ngoc Dat (0xDAT)
AppPublisherURL=https://github.com/0xdatprofile/ravishton
AppSupportURL=https://github.com/0xdatprofile/ravishton/issues
DefaultDirName={autopf}\Ravishton
DefaultGroupName=Ravishton
DisableProgramGroupPage=yes
PrivilegesRequired=admin
OutputDir=.
OutputBaseFilename=Ravishton-Setup
SetupIconFile=assets\icon.ico
UninstallDisplayIcon={app}\Ravishton.exe
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Tạo lối tắt kèm Icon Logo trên Desktop"; GroupDescription: "Tùy chọn thêm:"

[Files]
Source: "Ravishton.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "Ravishton.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "LICENSE"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Ravishton"; Filename: "{app}\Ravishton.exe"
Name: "{autodesktop}\Ravishton"; Filename: "{app}\Ravishton.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\Ravishton.exe"; Description: "Mở Ravishton v{#MyAppVersion} ngay"; Flags: nowait postinstall skipifsilent
