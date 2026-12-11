<?php

namespace App\PrayerTimes;

use RuntimeException;

class GeoNamesLocationSearcher implements LocationSearcher
{
    /** @var list<array{id: string, name: string, ascii: string, aliases: string, latitude: float, longitude: float, type: string, admin: string, timezone: string}>|null */
    private static ?array $places = null;

    public function search(string $query): array
    {
        $primaryNeedle = $this->normalize(
            preg_split('/[,،]/u', $query, 2)[0] ?? $query,
        );

        if ($primaryNeedle === '') {
            return [];
        }

        return collect($this->places())
            ->map(function (array $place) use ($primaryNeedle): array {
                $haystack = $this->normalize(implode(' ', [
                    $place['name'],
                    $place['ascii'],
                    $place['aliases'],
                ]));
                $score = $this->score($haystack, $primaryNeedle);

                return ['place' => $place, 'score' => $score];
            })
            ->filter(fn (array $match): bool => $match['score'] > 0)
            ->sortByDesc('score')
            ->take(5)
            ->map(function (array $match) use ($primaryNeedle): array {
                $place = $match['place'];
                $name = $this->displayName($place, $primaryNeedle);

                return [
                    'latitude' => $place['latitude'],
                    'longitude' => $place['longitude'],
                    'name' => $name,
                    'display_name' => $name.'، مصر',
                    'country' => 'مصر',
                    'city' => null,
                    'district' => $name,
                    'type' => $place['type'],
                    'source' => 'geonames',
                ];
            })
            ->values()
            ->all();
    }

    private function score(string $haystack, string $needle): int
    {
        if ($haystack === $needle) {
            return 1000;
        }

        if (str_contains($haystack, $needle)) {
            return 800 - mb_strlen($haystack) + mb_strlen($needle);
        }

        $tokens = array_values(array_filter(explode(' ', $needle)));

        if ($tokens !== [] && collect($tokens)->every(fn (string $token): bool => str_contains($haystack, $token))) {
            return 400 + count($tokens);
        }

        return 0;
    }

    /**
     * @param  array{name: string, ascii: string, aliases: string}  $place
     */
    private function displayName(array $place, string $needle): string
    {
        $aliases = array_filter(explode(',', $place['aliases']));

        foreach ($aliases as $alias) {
            if ($this->normalize($alias) === $needle) {
                return $alias;
            }
        }

        foreach ($aliases as $alias) {
            if (preg_match('/\p{Arabic}/u', $alias) === 1) {
                return $alias;
            }
        }

        return $place['name'];
    }

    private function normalize(string $value): string
    {
        $value = mb_strtolower(trim($value));
        $value = str_replace(['أ', 'إ', 'آ', 'ى', 'ة'], ['ا', 'ا', 'ا', 'ي', 'ه'], $value);
        $value = preg_replace('/[\p{Mn}\p{P}\p{S}]+/u', ' ', $value) ?? $value;

        return preg_replace('/\s+/u', ' ', $value) ?? $value;
    }

    /**
     * @return list<array{id: string, name: string, ascii: string, aliases: string, latitude: float, longitude: float, type: string, admin: string, timezone: string}>
     */
    private function places(): array
    {
        if (self::$places !== null) {
            return self::$places;
        }

        $path = resource_path('data/geonames/EG-populated.tsv.gz');
        $handle = gzopen($path, 'rb');

        if ($handle === false) {
            throw new RuntimeException('Unable to open the bundled GeoNames Egypt index.');
        }

        $places = [];

        while (($line = gzgets($handle)) !== false) {
            $fields = explode("\t", rtrim($line, "\r\n"));

            if (count($fields) !== 9) {
                continue;
            }

            $places[] = [
                'id' => $fields[0],
                'name' => $fields[1],
                'ascii' => $fields[2],
                'aliases' => $fields[3],
                'latitude' => (float) $fields[4],
                'longitude' => (float) $fields[5],
                'type' => $fields[6],
                'admin' => $fields[7],
                'timezone' => $fields[8],
            ];
        }

        gzclose($handle);

        return self::$places = $places;
    }
}
