
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const qrcode = require('qrcode');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'renderer.js'),
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile('index.html');

  ipcMain.handle('generate-qr', async (event, url) => {
    const qrPath = path.join(__dirname, 'tab_qrcode.png');
    await qrcode.toFile(qrPath, url);
    return qrPath;
  });

  ipcMain.handle('summarize-page', async () => {
    return "This is a placeholder summary of the current page using AI.";
  });
}

app.whenReady().then(createWindow);
