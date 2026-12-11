export interface QuranVerse {
    id: number;
    surah: number;
    surahName: string;
    ayah: number;
    page: number;
    text: string;
    searchText: string;
    audio: string;
}
export interface QuranLibrary {
    verses: QuranVerse[];
}
