export interface QuranVerse {
    id: number;
    surah: number;
    surahName: string;
    ayah: number;
    page: number;
    text: string;
    searchText: string;
    audio: string;
    juz: number;
    hizbQuarter: number;
    sajda: boolean;
    startsJuz: boolean;
    startsHizbQuarter: boolean;
}
export interface QuranLibrary {
    verses: QuranVerse[];
}
