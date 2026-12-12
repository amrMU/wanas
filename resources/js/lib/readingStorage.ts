import type { ReadingDevice } from '@/types/reading';

/** Durable offline queue, separated by central server and account. Not the source of truth. */
export class ReadingStorage {
    constructor(private namespace: string) {}
    private open(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('wanas-reading-v1', 1);
            request.onupgradeneeded = () =>
                request.result.createObjectStore('device');
            request.onerror = () =>
                reject(
                    new Error(
                        'تعذر فتح تخزين القراءة على الجهاز. لم تُحفظ تغييرات محلية.',
                    ),
                );
            request.onsuccess = () => resolve(request.result);
        });
    }
    async read(): Promise<ReadingDevice> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction('device', 'readonly');
            const request = transaction
                .objectStore('device')
                .get(this.namespace);
            transaction.oncomplete = () => {
                db.close();
                resolve(request.result ?? { session: null, profiles: {} });
            };
            transaction.onabort = () => {
                db.close();
                reject(new Error('تعذر استرجاع بيانات القراءة المحلية.'));
            };
        });
    }
    async write(device: ReadingDevice): Promise<void> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction('device', 'readwrite');
            transaction.objectStore('device').put(device, this.namespace);
            transaction.oncomplete = () => {
                db.close();
                resolve();
            };
            transaction.onabort = () => {
                db.close();
                reject(
                    new Error(
                        'تعذر حفظ التغييرات على الجهاز؛ لا تغلق الصفحة وأعد المحاولة.',
                    ),
                );
            };
        });
    }
}
