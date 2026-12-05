import { createInertiaApp } from '@inertiajs/react';
import AppLayout from './pages/layouts/AppLayout';

import $ from 'jquery';

Object.assign(window, {
    $,
    jQuery: $,
});

const appName = import.meta.env.VITE_APP_NAME || 'Wanas';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
            return AppLayout;
        },
    progress: {
        color: '#4B5563',
    },
});
