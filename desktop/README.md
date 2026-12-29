# The Alibi Engine for Windows.

Install The-Alibi-Engine-Setup.exe on a 64-bit Windows 10 or 11 PC. The installer uses your Windows account and creates Start menu and desktop shortcuts. It includes the game, 18 English voices and the Electron runtime. Select **Use included voices** on first play to hear the full cast.

## Steam and the controller.

1. In Steam select **Games → Add a Non-Steam Game to My Library**.
2. Select **The Alibi Engine**. If the shortcut is missing, browse to `%LOCALAPPDATA%\Programs\The Alibi Engine\The Alibi Engine.exe`.
3. Launch the shortcut in Big Picture. Use a standard gamepad layout. Press a button to switch to gamepad controls. View or Create opens the controller guide.
4. Use the left stick to walk. LT or L2 walks to the exit. Click the left stick to enter a side room once it opens. Scan reveals the cyan arrow. Press Start or Options and choose **Quit to desktop** to return to Steam.

F11, Alt+Enter or the in-game fullscreen control toggles fullscreen. Voice settings, auto saves and three manual slots live in the Electron profile under `%APPDATA%\The Alibi Engine`. Web saves stay in their original browser. Close the game before updating or uninstalling it. Windows Settings removes the program and leaves the profile intact. A Steam shortcut does not install updates or sync progress.

## Building the installer.

Use a separate build directory, Node.js 24 and NSIS 3.11 with Modern UI. Download the [Electron 45.8.2 release](https://github.com/electron/electron/releases/tag/v45.8.2) for Windows x64. Verify the zip against the release SHASUMS256.txt, then unpack it. From the repository root on Linux, with the unpacked files at /tmp/alibi-win and a fresh output directory name, run the following.

```sh
npm install --prefix desktop --ignore-scripts --no-audit --no-fund
node desktop/stage.mjs /tmp/alibi-win /tmp/alibi-staged
makensis -DSTAGE=/tmp/alibi-staged -DOUTPUT=/tmp/The-Alibi-Engine-Setup.exe desktop/setup.nsi
7z t /tmp/The-Alibi-Engine-Setup.exe
```

The staging script embeds a new portable build under resources/app, brands the unsigned executable and generates a file-by-file uninstall list next to the staging directory. Preserve the Electron and Chromium license files. Only the preload bridge exposes quit and fullscreen. The page has no Node access. Keep the executable name and profile path stable across releases.

Before distribution extract the installer to a test folder and compare each staged file. Test on a Windows machine with Steam, including controller navigation, first play with sound, save and resume, fullscreen, quit, offline launch and uninstall. Building locally does not sign the installer.
