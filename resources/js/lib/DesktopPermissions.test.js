import { expect, it } from 'vitest';
import { allowsApplicationPermission } from '../../../nativephp/electron/src/main/permissions.js';
const contents = {
    isDestroyed: () => false,
    getURL: () => 'http://127.0.0.1:8100/settings',
};
it('permits location and notifications for the application origin', () => {
    expect(
        allowsApplicationPermission(
            contents,
            'geolocation',
            'http://127.0.0.1:8100',
        ),
    ).toBe(true);
    expect(
        allowsApplicationPermission(
            contents,
            'notifications',
            'http://127.0.0.1:8100',
        ),
    ).toBe(true);
});
it('rejects foreign origins, other ports and unrelated permissions', () => {
    expect(
        allowsApplicationPermission(
            contents,
            'geolocation',
            'https://example.com',
        ),
    ).toBe(false);
    expect(
        allowsApplicationPermission(
            contents,
            'geolocation',
            'http://127.0.0.1:9000',
        ),
    ).toBe(false);
    expect(
        allowsApplicationPermission(contents, 'media', 'http://127.0.0.1:8100'),
    ).toBe(false);
});
