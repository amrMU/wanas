<?php

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

it('returns the complete aligned Quran with original text and one reciter and caches it', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'api.alquran.cloud/v1/quran/quran-uthmani' => Http::response(quranEditionFixture('quran-uthmani')),
        'api.alquran.cloud/v1/quran/quran-simple-clean' => Http::response(quranEditionFixture('quran-simple-clean')),
    ]);

    $response = $this->getJson(route('api.quran'));

    $response->assertOk()->assertJsonCount(6236, 'data.verses')
        ->assertJsonPath('data.verses.0.juz', 1)
        ->assertJsonPath('data.verses.0.hizbQuarter', 1)
        ->assertJsonPath('data.verses.0.startsJuz', true)
        ->assertJsonPath('data.verses.0.startsHizbQuarter', true)
        ->assertJsonPath('data.verses.1.startsHizbQuarter', false)
        ->assertJsonPath('data.verses.4.sajda', true)
        ->assertJsonPath('data.verses.5.sajda', false)
        ->assertJsonPath('data.verses.26.startsHizbQuarter', true)
        ->assertJsonPath('data.verses.6235.juz', 30)
        ->assertJsonPath('data.verses.6235.hizbQuarter', 240)
        ->assertJsonPath('data.verses.0.text', 'نَصُّ اخْتِبَارٍ')
        ->assertJsonPath('data.verses.0.searchText', 'نص اختبار')
        ->assertJsonPath('data.verses.0.audio', 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3')
        ->assertJsonPath('data.verses.6235.page', 604);
    $this->getJson(route('api.quran'))->assertOk();
    Http::assertSentCount(2);
});

it('returns 503 when the Quran provider is unavailable', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake(['api.alquran.cloud/v1/quran/quran-uthmani' => Http::response([], 503)]);

    $this->getJson(route('api.quran'))->assertServiceUnavailable()
        ->assertJsonPath('message', 'تعذر تحميل المصحف الآن. تأكد من الاتصال وحاول مرة أخرى.');
});

it('returns 503 rather than serving incomplete or misidentified Quran data', function (string $failure) {
    Cache::flush();
    Http::preventStrayRequests();
    $uthmani = quranEditionFixture('quran-uthmani');
    $simple = quranEditionFixture('quran-simple-clean');
    match ($failure) {
        'edition' => $uthmani['data']['edition']['identifier'] = 'another-edition',
        'missing-surah' => array_pop($uthmani['data']['surahs']),
        'missing-verse' => array_pop($uthmani['data']['surahs'][113]['ayahs']),
        'duplicate' => $uthmani['data']['surahs'][0]['ayahs'][1]['number'] = 1,
        'invalid-page' => $uthmani['data']['surahs'][0]['ayahs'][0]['page'] = 605,
        'empty-text' => $uthmani['data']['surahs'][0]['ayahs'][0]['text'] = '',
        'invalid-juz' => $uthmani['data']['surahs'][0]['ayahs'][0]['juz'] = 31,
        'invalid-quarter' => $uthmani['data']['surahs'][0]['ayahs'][0]['hizbQuarter'] = 241,
        'missing-marker' => $uthmani['data']['surahs'][0]['ayahs'][0]['sajda'] = null,
        'invalid-sajda' => $uthmani['data']['surahs'][0]['ayahs'][0]['sajda'] = ['id' => 1],
        'misaligned' => $simple['data']['surahs'][0]['ayahs'][0]['numberInSurah'] = 2,
    };
    Http::fake([
        'api.alquran.cloud/v1/quran/quran-uthmani' => Http::response($uthmani),
        'api.alquran.cloud/v1/quran/quran-simple-clean' => Http::response($simple),
    ]);

    $this->getJson(route('api.quran'))->assertServiceUnavailable();
})->with(['edition', 'missing-surah', 'missing-verse', 'duplicate', 'invalid-page', 'empty-text', 'misaligned', 'invalid-juz', 'invalid-quarter', 'missing-marker', 'invalid-sajda']);

/** Synthetic transport data only; never used as Quran content outside tests.
 * @return array<string, mixed>
 */
function quranEditionFixture(string $edition): array
{
    $surahs = [];
    $id = 0;
    for ($surah = 1; $surah <= 114; $surah++) {
        $ayahs = [];
        $count = $surah === 114 ? 21 : 55;
        for ($ayah = 1; $ayah <= $count; $ayah++) {
            $id++;
            $ayahs[] = ['number' => $id, 'numberInSurah' => $ayah, 'juz' => (int) floor(($id - 1) * 30 / 6236) + 1, 'hizbQuarter' => (int) floor(($id - 1) * 240 / 6236) + 1, 'sajda' => $id === 5 ? ['id' => 1, 'recommended' => true, 'obligatory' => false] : false, 'page' => (int) floor(($id - 1) * 604 / 6236) + 1, 'text' => $edition === 'quran-uthmani' ? 'نَصُّ اخْتِبَارٍ' : 'نص اختبار'];
        }
        $surahs[] = ['number' => $surah, 'name' => 'سورة اختبار', 'ayahs' => $ayahs];
    }

    return ['data' => ['edition' => ['identifier' => $edition], 'surahs' => $surahs]];
}
