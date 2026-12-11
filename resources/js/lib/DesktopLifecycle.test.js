import { EventEmitter } from 'node:events';
import { expect, it, vi } from 'vitest';
import { installBackgroundLifecycle } from '../../../nativephp/electron/src/main/background.js';

function setup() {
    const app = Object.assign(new EventEmitter(), { quit: vi.fn() });
    const trays = [];
    class Tray extends EventEmitter {
        constructor() {
            super();
            trays.push(this);
        }
        setToolTip = vi.fn();
        setContextMenu = vi.fn();
        destroy = vi.fn();
    }
    const nativeImage = { createFromPath: () => ({ resize: () => 'icon' }) };
    const window = Object.assign(new EventEmitter(), {
        webContents: Object.assign(new EventEmitter(), {
            getURL: () => 'http://127.0.0.1:8100/',
        }),
        isDestroyed: () => false,
        isMinimized: () => false,
        show: vi.fn(),
        focus: vi.fn(),
        hide: vi.fn(),
        restore: vi.fn(),
    });
    installBackgroundLifecycle({
        app,
        Tray,
        Menu: { buildFromTemplate: (items) => items },
        nativeImage,
        icon: '/icon.png',
        isSplash: () => false,
    });
    app.emit('browser-window-created', {}, window);
    window.webContents.emit('did-finish-load');
    return { app, window, trays };
}

it('hides the main window on close and restores it through the tray', () => {
    const { window, trays } = setup();
    const event = { preventDefault: vi.fn() };
    window.emit('close', event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(window.hide).toHaveBeenCalledOnce();
    trays[0].emit('click');
    expect(window.show).toHaveBeenCalledOnce();
    expect(window.focus).toHaveBeenCalledOnce();
});

it('allows an explicit app quit and releases the tray', () => {
    const { app, window, trays } = setup();
    app.emit('before-quit');
    const event = { preventDefault: vi.fn() };
    window.emit('close', event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    app.emit('will-quit');
    expect(trays[0].destroy).toHaveBeenCalledOnce();
});
