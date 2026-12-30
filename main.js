// Dino King — Electron shell.
//
// The window loads exactly the same page as the web build; the game logic,
// rendering and UI are untouched. Flags:
//   --classic   launch in pure chrome://dino parity mode
//   --dk        launch in Dino King mode (default)
//   --landing   launch the landing page instead of the game
//   --debug     enable the ?debug=1 demo keys (1..8 grant abilities)
const { app, BrowserWindow, Menu, shell } = require("electron");
const path = require("path");

function parseFlags(argv) {
  const classic = argv.includes("--classic");
  const landing = argv.includes("--landing");
  const debug = argv.includes("--debug");
  return { classic, landing, debug };
}

function createWindow() {
  const { classic, landing, debug } = parseFlags(
    process.argv.slice(app.isPackaged ? 1 : 2),
  );

  const query = {};
  if (!classic) query.dk = "1";
  if (debug) query.debug = "1";

  const win = new BrowserWindow({
    width: 720,
    height: 500,
    minWidth: 640,
    minHeight: 380,
    backgroundColor: "#f7f7f7",
    title: "Dino King",
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  win.once("ready-to-show", () => win.show());
  if (landing) {
    win.loadFile(path.join(__dirname, "landing.html"));
  } else {
    win.loadFile(path.join(__dirname, "index.html"), { query });
  }
  return win;
}

function hardenContents(contents) {
  // The game is a local page; do not let it navigate anywhere or open windows.
  contents.on("will-navigate", (event, url) => {
    if (!url.startsWith("file:")) event.preventDefault();
  });
  contents.setWindowOpenHandler(() => ({ action: "deny" }));
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const win = createWindow();
  hardenContents(win.webContents);
  win.webContents.on("web-contents-created", (_e, contents) => {
    if (contents.getType() === "window") hardenContents(contents);
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      const w = createWindow();
      hardenContents(w.webContents);
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
