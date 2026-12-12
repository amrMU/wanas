<?php

$origins = env('WANAS_SYNC_ALLOWED_ORIGINS', '');
if (! is_string($origins)) {
    throw new InvalidArgumentException('WANAS_SYNC_ALLOWED_ORIGINS must be a comma-separated string.');
}

return [
    'paths' => ['api/v1/reading/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['GET', 'POST', 'OPTIONS'],
    'allowed_origins' => array_values(array_unique(array_filter([config('app.url'), ...explode(',', $origins)]))),
    'allowed_origins_patterns' => ['#^https?://(127\.0\.0\.1|localhost)(:[0-9]+)?$#'],
    'allowed_headers' => ['Accept', 'Authorization', 'Content-Type', 'X-XSRF-TOKEN', 'X-Requested-With'],
    'exposed_headers' => [],
    'max_age' => 600,
    'supports_credentials' => true,
];
