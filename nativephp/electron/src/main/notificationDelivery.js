/** Resolve only after Electron reports delivery, and surface asynchronous OS failures. */
export function deliverNotification(notification, timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
        const finish = (error) => {
            clearTimeout(timer);
            notification.removeListener('show', shown);
            notification.removeListener('failed', failed);
            if (error) reject(error); else resolve();
        };
        const shown = () => finish();
        const failed = (_event, message) => finish(new Error(message || 'Notification delivery failed'));
        const timer = setTimeout(() => finish(new Error('Notification delivery was not confirmed')), timeoutMs);
        notification.once('show', shown);
        notification.once('failed', failed);
        try { notification.show(); } catch (error) { finish(error); }
    });
}
