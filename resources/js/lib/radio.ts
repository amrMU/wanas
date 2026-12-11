export interface RadioStation {
    id: string;
    name: string;
    country: string;
    city: string;
    flag: string;
    description: string;
    streamUrl: string;
    website: string;
}

// Curated broadcast stations only. Do not replace this with reciter playlists.
export const radioStations: readonly RadioStation[] = [
    {
        id: 'cairo',
        name: 'إذاعة القرآن الكريم من القاهرة',
        country: 'مصر',
        city: 'القاهرة',
        flag: '🇪🇬',
        description:
            'البث المباشر لإذاعة القرآن الكريم من القاهرة، وفق جدول الإذاعة.',
        streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        website: 'https://www.maspero.eg/stream/7',
    },
    {
        id: 'saudi',
        name: 'إذاعة القرآن الكريم السعودية',
        country: 'السعودية',
        city: 'الرياض',
        flag: '🇸🇦',
        description:
            'البث المباشر لإذاعة القرآن الكريم السعودية، وفق جدول الإذاعة.',
        streamUrl:
            'https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8',
        website: 'https://www.aloula.sa/',
    },
    {
        id: 'sharjah',
        name: 'إذاعة الشارقة للقرآن الكريم',
        country: 'الإمارات',
        city: 'الشارقة',
        flag: '🇦🇪',
        description:
            'البث المباشر لإذاعة الشارقة للقرآن الكريم، وفق جدول الإذاعة.',
        streamUrl:
            'https://l3.itworkscdn.net/smcquranlive/quranradiolive/icecast.audio',
        website: 'https://quranradiosharjah.ae/',
    },
    {
        id: 'oman',
        name: 'إذاعة القرآن الكريم العُمانية',
        country: 'عُمان',
        city: 'مسقط',
        flag: '🇴🇲',
        description:
            'البث المباشر لإذاعة القرآن الكريم العُمانية، وفق جدول الإذاعة.',
        streamUrl:
            'https://partwota.cdn.mgmlcdn.com/quranrdoorg/quranrdo.stream_aac/chunklist.m3u8',
        website: 'https://ayn.om/',
    },
];

export const radioStatusLabels = {
    stopped: 'متوقف',
    loading: 'جارٍ الاتصال بالبث…',
    playing: 'بث مباشر',
    reconnecting: 'انقطع البث؛ جارٍ إعادة الاتصال…',
    offline: 'لا يوجد اتصال بالإنترنت؛ سيعود البث عند الاتصال.',
    blocked: 'منع النظام تشغيل الصوت. اضغط التشغيل للمحاولة مجددًا.',
    interrupted: 'متوقف مؤقتًا أثناء الأذان أو التلاوة',
    error: 'تعذر الاتصال بالبث. اضغط التشغيل للمحاولة مجددًا.',
};

export type RadioStatus = keyof typeof radioStatusLabels;

export function isRadioActive(status: RadioStatus): boolean {
    return !['stopped', 'error', 'blocked'].includes(status);
}
