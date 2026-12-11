/** Keep the installed app reachable while its main window is hidden. */
export function installBackgroundLifecycle({ app, Tray, Menu, nativeImage, icon, isSplash }) {
    let quitting = false;
    let tray = null;
    let mainWindow = null;
    const configured = new WeakSet();

    const restore = () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
    };

    app.on('before-quit', () => { quitting = true; });
    app.on('activate', restore);
    app.on('browser-window-created', (_event, window) => {
        if (isSplash(window)) return;
        window.webContents.on('did-finish-load', () => {
            if (configured.has(window)) return;
            const url = window.webContents.getURL();
            if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/)/.test(url) || window.isDestroyed()) return;
            configured.add(window);
            mainWindow = window;
            if (!tray) {
                tray = new Tray(nativeImage.createFromPath(icon).resize({ width: 20, height: 20 }));
                tray.setToolTip('وَنَس — يعمل في الخلفية');
                tray.setContextMenu(Menu.buildFromTemplate([
                    { label: 'فتح وَنَس', click: restore },
                    { type: 'separator' },
                    { label: 'خروج كامل وإيقاف التنبيهات', click: () => app.quit() },
                ]));
                tray.on('double-click', restore);
                tray.on('click', restore);
            }
            window.on('close', (event) => {
                if (quitting) return;
                event.preventDefault();
                window.hide();
            });
        });
    });
    app.once('will-quit', () => { tray?.destroy(); tray = null; });
}
