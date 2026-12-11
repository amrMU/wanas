<!DOCTYPE html>
<html lang="ar" dir="rtl" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="wanas-runtime" content="{{ config('nativephp-internal.running') ? 'desktop' : 'web' }}">
    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    @fonts

    @viteReactRefresh

    @vite([
        'resources/css/app.css',
        'resources/js/app.tsx',
        "resources/js/pages/{$page['component']}.tsx"
    ])

    <x-inertia::head>
        <title>{{ config('app.name', 'Wanas') }}</title>
    </x-inertia::head>
</head>

<body>
    <x-inertia::app />
</body>
</html>
