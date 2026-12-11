import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import { join } from 'path';

export default defineConfig({
    main: {
        build: {
            rollupOptions: {
                plugins: [
                    {
                        name: 'watch-external',
                        buildStart() {
                            this.addWatchFile(
                                join(process.env.APP_PATH, 'app', 'Providers', 'NativeAppServiceProvider.php'),
                            );
                        },
                    },
                ],
            },
        },
        plugins: [
            {
                name: 'wanas-notification-delivery',
                enforce: 'pre',
                resolveId(source, importer) {
                    if (source === './api/notification.js' && importer?.replaceAll('\\', '/').endsWith('/electron-plugin/dist/server/api.js')) {
                        return join(process.cwd(), 'src/main/notificationRoutes.js');
                    }
                },
            },
            externalizeDepsPlugin(),
        ],
    },
});
