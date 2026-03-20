const { app, BrowserWindow } = require('electron');
const path = require('path');
const server = require('./server'); // Ye aapke Express server ko background me chalu kar dega

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "BAD BARRY EMAIL ENGINE",
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true, // Upar ka File/Edit wala menu hata dega
    webPreferences: {
      nodeIntegration: true
    }
  });

  // Backend start hone ke liye 1 second ka wait, fir localhost:5000 load karna
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:5000');
    // Ye line screen ke side mein Inspect Element (Console) khol degi
    mainWindow.webContents.openDevTools();
  }, 1000);

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
  if (mainWindow === null) createWindow();
});