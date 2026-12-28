'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('vesperPC',{
  quit:()=>ipcRenderer.send('quit-game'),
  fullscreen:()=>ipcRenderer.send('toggle-game-screen')
});
