<?php

namespace App;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use UnexpectedValueException;

class QuranLibrary
{
    /** @return array{verses: list<array{id: int, surah: int, surahName: string, ayah: int, page: int, text: string, searchText: string, audio: string, juz: int, hizbQuarter: int, sajda: bool, startsJuz: bool, startsHizbQuarter: bool}>} */
    public function get(): array
    {
        return Cache::remember('quran-library:v2:'.hash('sha256', config('services.quran.url').config('services.quran.audio_url')), now()->addDays(7), function (): array {
            $uthmani = $this->edition('quran-uthmani');
            $simple = $this->edition('quran-simple-clean');
            $verses = [];
            $pages = [];

            foreach ($uthmani as $index => $verse) {
                $search = $simple[$index];

                if ($verse['id'] !== $search['id'] || $verse['surah'] !== $search['surah'] || $verse['ayah'] !== $search['ayah']) {
                    throw new UnexpectedValueException('Quran editions do not align.');
                }

                $pages[$verse['page']] = true;
                $previous = $uthmani[$index - 1] ?? null;
                $verses[] = [...$verse, 'startsJuz' => $previous === null || $previous['juz'] !== $verse['juz'], 'startsHizbQuarter' => $previous === null || $previous['hizbQuarter'] !== $verse['hizbQuarter'], 'searchText' => $search['text'], 'audio' => rtrim(config('services.quran.audio_url'), '/').'/'.$verse['id'].'.mp3'];
            }

            if (count($pages) !== 604) {
                throw new UnexpectedValueException('Incomplete Quran pagination.');
            }

            return ['verses' => $verses];
        });
    }

    /** @return list<array{id: int, surah: int, surahName: string, ayah: int, page: int, text: string, juz: int, hizbQuarter: int, sajda: bool}> */
    private function edition(string $edition): array
    {
        $response = Http::baseUrl(config('services.quran.url'))->acceptJson()
            ->connectTimeout(4)->timeout(20)
            ->retry([200], 0, fn (\Throwable $exception): bool => $exception instanceof ConnectionException || ($exception instanceof RequestException && ($exception->response->serverError() || $exception->response->status() === 429)), throw: false)
            ->get('/v1/quran/'.$edition)->throw();
        $surahs = $response->json('data.surahs');

        if ($response->json('data.edition.identifier') !== $edition || ! is_array($surahs) || count($surahs) !== 114) {
            throw new UnexpectedValueException('Invalid Quran edition.');
        }

        $verses = [];
        foreach ($surahs as $surahIndex => $surah) {
            if (($surah['number'] ?? null) !== $surahIndex + 1 || ! is_string($surah['name'] ?? null) || ! is_array($surah['ayahs'] ?? null) || count($surah['ayahs']) === 0) {
                throw new UnexpectedValueException('Invalid Quran surah.');
            }
            foreach ($surah['ayahs'] as $index => $ayah) {
                if (($ayah['number'] ?? null) !== count($verses) + 1 || ($ayah['numberInSurah'] ?? null) !== $index + 1 || ! is_int($ayah['page'] ?? null) || $ayah['page'] < 1 || $ayah['page'] > 604 || ! is_string($ayah['text'] ?? null) || trim($ayah['text']) === '') {
                    throw new UnexpectedValueException('Invalid Quran verse.');
                }
                $sajda = $ayah['sajda'] ?? null;
                if (! is_int($ayah['juz'] ?? null) || $ayah['juz'] < 1 || $ayah['juz'] > 30 || ! is_int($ayah['hizbQuarter'] ?? null) || $ayah['hizbQuarter'] < 1 || $ayah['hizbQuarter'] > 240 || ($sajda !== false && (! is_array($sajda) || ! is_int($sajda['id'] ?? null) || $sajda['id'] < 1 || $sajda['id'] > 15 || ! is_bool($sajda['recommended'] ?? null) || ! is_bool($sajda['obligatory'] ?? null)))) {
                    throw new UnexpectedValueException('Invalid Quran markers.');
                }
                $verses[] = ['id' => $ayah['number'], 'surah' => $surah['number'], 'surahName' => $surah['name'], 'ayah' => $ayah['numberInSurah'], 'page' => $ayah['page'], 'text' => $ayah['text'], 'juz' => $ayah['juz'], 'hizbQuarter' => $ayah['hizbQuarter'], 'sajda' => is_array($sajda)];
            }
        }
        if (count($verses) !== 6236) {
            throw new UnexpectedValueException('Incomplete Quran text.');
        }

        return $verses;
    }
}
