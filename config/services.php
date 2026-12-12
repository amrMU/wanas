<?php

return [
    'reading' => ['url' => env('WANAS_SYNC_URL'), 'verification_required' => env('WANAS_EMAIL_VERIFICATION_REQUIRED', true)],

    'quran' => [
        'url' => env('QURAN_API_URL', 'https://api.alquran.cloud'),
        'audio_url' => env('QURAN_AUDIO_URL', 'https://cdn.islamic.network/quran/audio/128/ar.alafasy'),
    ],

    'aladhan' => [
        'url' => env('ALADHAN_URL', 'https://api.aladhan.com'),
    ],

    'nominatim' => [
        'url' => env('NOMINATIM_URL', 'https://nominatim.openstreetmap.org'),
        'user_agent' => env('NOMINATIM_USER_AGENT', 'Wanas/1.0 (open-source desktop prayer app)'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'radio_schedule' => [
        'cache_store' => env('RADIO_SCHEDULE_CACHE_STORE', 'file'),
        // A feed must supply a dated schedule with explicit UTC offsets and stable programme/airing IDs.
        // Missing feeds stay unavailable; never infer an on-air programme from undated weekly times.
        'stations' => [
            'cairo' => ['timezone' => 'Africa/Cairo', 'source_name' => 'ماسبيرو', 'source_url' => 'https://www.maspero.eg/stream/7', 'feed_url' => env('RADIO_CAIRO_SCHEDULE_URL')],
            'saudi' => ['timezone' => 'Asia/Riyadh', 'source_name' => 'سعودي راديو+', 'source_url' => 'https://radioplus.sba.sa/program-grid/4', 'feed_url' => env('RADIO_SAUDI_SCHEDULE_URL')],
            'sharjah' => ['timezone' => 'Asia/Dubai', 'source_name' => 'إذاعة الشارقة للقرآن الكريم', 'source_url' => 'https://quranradiosharjah.ae/', 'feed_url' => env('RADIO_SHARJAH_SCHEDULE_URL')],
            'oman' => ['timezone' => 'Asia/Muscat', 'source_name' => 'عين', 'source_url' => 'https://ayn.om/', 'feed_url' => env('RADIO_OMAN_SCHEDULE_URL')],
        ],
    ],
];
