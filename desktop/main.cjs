'use strict';
const {app, BrowserWindow, ipcMain, Menu, session} = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const profile = path.join(app.getPath('appData'), 'The Alibi Engine');
fs.mkdirSync(profile, {recursive:true});
app.setPath('userData',profile);
app.setPath('sessionData',profile);
app.setAppUserModelId('Invict.TheAlibiEngine');
let win;
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance',()=>{
    if(!win || win.isDestroyed())return;
    if(win.isMinimized())win.restore();
    win.show();win.focus();
  });
  app.on('window-all-closed',()=>app.quit());
  app.whenReady().then(()=>{
    Menu.setApplicationMenu(null);
    const ses=session.defaultSession;
    ses.setPermissionRequestHandler((_contents,_permission,respond)=>respond(false));
    ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},
      (_request,reply)=>reply({cancel:true}));
    win=new BrowserWindow({
      width:1280,height:720,minWidth:640,minHeight:360,fullscreen:true,
      backgroundColor:'#03060b',title:'The Alibi Engine',
      icon:path.join(__dirname,'alibi.ico'),show:false,autoHideMenuBar:true,
      webPreferences:{
        preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,
        sandbox:true,nodeIntegration:false,webSecurity:true,devTools:false,
        autoplayPolicy:'no-user-gesture-required'
      }
    });
    const page=win.webContents;
    page.setWindowOpenHandler(()=>({action:'deny'}));
    page.on('will-navigate',e=>e.preventDefault());
    function full(){win.setFullScreen(!win.isFullScreen())}
    page.on('before-input-event',(event,key)=>{
      if(key.type==='keyDown'&&!key.isAutoRepeat&&(key.key==='F11'||(key.alt&&key.key==='Enter'))){
        event.preventDefault();full()
      }
    });
    ipcMain.on('toggle-game-screen',event=>{if(event.senderFrame===page.mainFrame)full()});
    ipcMain.on('quit-game',event=>{if(event.senderFrame===page.mainFrame)app.quit()});
    win.once('ready-to-show',()=>win.show());
    win.loadFile(path.join(__dirname,'game.html')).catch(()=>app.quit());
  });
}
