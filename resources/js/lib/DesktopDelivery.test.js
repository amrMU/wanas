import { EventEmitter } from 'node:events';
import { expect, it } from 'vitest';
import { deliverNotification } from '../../../nativephp/electron/src/main/notificationDelivery.js';
it('waits for actual Electron show event', async () => {
    const notification = new EventEmitter();
    notification.show = () => queueMicrotask(() => notification.emit('show'));
    await expect(deliverNotification(notification)).resolves.toBeUndefined();
});
it('rejects an asynchronous OS failure', async () => {
    const notification = new EventEmitter();
    notification.show = () =>
        queueMicrotask(() => notification.emit('failed', {}, 'unsigned'));
    await expect(deliverNotification(notification)).rejects.toThrow('unsigned');
});
it('does not claim success when the OS never confirms', async () => {
    const notification = new EventEmitter();
    notification.show = () => {};
    await expect(deliverNotification(notification, 5)).rejects.toThrow(
        'not confirmed',
    );
});
