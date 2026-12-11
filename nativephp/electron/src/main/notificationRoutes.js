import { app, BrowserWindow, Notification } from 'electron';
import express from 'express';
import { deliverNotification } from './notificationDelivery.js';

const router = express.Router();
const pending = new Set();
router.post('/', async (req, res) => {
    if (!Notification.isSupported()) return res.status(503).json({ message: 'إشعارات سطح المكتب غير متاحة على هذا النظام.' });
    const { title, body, silent, reference } = req.body;
    const notification = new Notification({ title, body, silent: silent ?? true, id: reference });
    pending.add(notification);
    notification.on('close', () => pending.delete(notification));
    notification.on('click', () => {
        pending.delete(notification);
        const window = BrowserWindow.getAllWindows().find((window) => !window.isDestroyed() && /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/)/.test(window.webContents.getURL()));
        if (window) { if (window.isMinimized()) window.restore(); window.show(); window.focus(); }
    });
    try {
        await deliverNotification(notification);
        res.json({ reference, delivered: true });
    } catch {
        pending.delete(notification);
        notification.close();
        const message = process.platform === 'darwin'
            ? (!app.isPackaged
                ? 'تعذر عرض إشعار macOS من نسخة التطوير. يلزم تطبيق macOS موقّع، ثم السماح له من إعدادات النظام ← الإشعارات.'
                : 'رفض macOS الإشعار. راجع توقيع التطبيق وإذن الإشعارات ووضع التركيز في إعدادات النظام.')
            : process.platform === 'win32'
                ? 'تعذر عرض إشعار Windows. ثبّت التطبيق باختصار قائمة ابدأ، وراجع إعدادات الإشعارات وعدم الإزعاج.'
                : 'تعذر عرض إشعار Linux. تأكد من وجود خدمة إشعارات سطح المكتب واتصال جلسة D-Bus.';
        res.status(503).json({ message });
    }
});
export default router;
