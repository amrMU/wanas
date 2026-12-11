export interface RadioProgramme {
    id: string;
    programId: string;
    title: string;
    startsAt: string;
    endsAt: string;
    cancelled: boolean;
}
export interface RadioGuide {
    stationId: string;
    date: string;
    timezone: string;
    sourceUrl: string;
    sourceName: string;
    basis: 'published_schedule';
    status: 'available' | 'stale' | 'unavailable';
    fetchedAt: string | null;
    updatedAt: string | null;
    programs: RadioProgramme[];
}
export interface RadioFollow {
    stationId: string;
    programId: string;
    leadMinutes: number;
}
export const radioTimezones: Record<string, string> = {
    cairo: 'Africa/Cairo',
    saudi: 'Asia/Riyadh',
    sharjah: 'Asia/Dubai',
    oman: 'Asia/Muscat',
};

export function radioDate(stationId: string, now = new Date()): string {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: radioTimezones[stationId],
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(now);
    const value = (type: string) =>
        parts.find((part) => part.type === type)?.value;
    return `${value('year')}-${value('month')}-${value('day')}`;
}

export function radioProgrammeState(
    program: RadioProgramme,
    now: number,
): 'cancelled' | 'past' | 'current' | 'next' {
    if (program.cancelled) return 'cancelled';
    if (Date.parse(program.endsAt) <= now) return 'past';
    return Date.parse(program.startsAt) <= now ? 'current' : 'next';
}

export function currentProgrammes(
    guide: RadioGuide,
    now: number,
): {
    previous: RadioProgramme | null;
    current: RadioProgramme | null;
    next: RadioProgramme | null;
} {
    const active = guide.programs.filter((program) => !program.cancelled);
    return {
        previous:
            active
                .filter((program) => Date.parse(program.endsAt) <= now)
                .at(-1) ?? null,
        current:
            active.find(
                (program) =>
                    Date.parse(program.startsAt) <= now &&
                    Date.parse(program.endsAt) > now,
            ) ?? null,
        next:
            active.find((program) => Date.parse(program.startsAt) > now) ??
            null,
    };
}

export function guideIsFresh(guide: RadioGuide, now: number): boolean {
    return (
        guide.status === 'available' &&
        guide.fetchedAt !== null &&
        now - Date.parse(guide.fetchedAt) < 6 * 60000
    );
}
