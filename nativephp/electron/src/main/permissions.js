const appPermissions = new Set(['geolocation', 'geolocation-approximate', 'notifications', 'clipboard-sanitized-write']);

export function allowsApplicationPermission(contents, permission, requestingUrl) {
    if (!contents || contents.isDestroyed() || !appPermissions.has(permission)) return false;
    try {
        const application = new URL(contents.getURL());
        const requesting = new URL(requestingUrl);
        return ['http:', 'https:'].includes(application.protocol) && ['127.0.0.1', 'localhost'].includes(application.hostname) && application.origin === requesting.origin;
    } catch { return false; }
}

export function installApplicationPermissions(session) {
    session.setPermissionCheckHandler((contents, permission, origin, details) => allowsApplicationPermission(contents, permission, details?.requestingUrl || origin));
    session.setPermissionRequestHandler((contents, permission, callback, details) => callback(allowsApplicationPermission(contents, permission, details.requestingUrl)));
}
