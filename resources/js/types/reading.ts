export interface ReadingUser {
    phone?: string | null;
    email_verified_at?: string | null;
    id: number;
    name: string;
    email: string;
}
export interface ReadingPosition {
    stream: 'browse' | 'listen';
    page: number;
    verse_id: number | null;
    revision: number;
}
export interface Khatma {
    id: string;
    title: string;
    start_page: number;
    end_page: number;
    daily_goal: number;
    timezone: string;
    pages: { page: number; completed_on: string }[];
}
export interface ReadingReminder {
    enabled: boolean;
    time: string;
    timezone: string;
    revision: number;
}
export interface ReadingSnapshot {
    requires_verification?: boolean;
    user: ReadingUser;
    positions: ReadingPosition[];
    khatmas: Khatma[];
    reminder: ReadingReminder | null;
}
export type ReadingChange =
    | {
          type: 'position';
          data: Omit<ReadingPosition, 'revision'> & {
              expected_revision: number;
          };
      }
    | { type: 'khatma'; data: Omit<Khatma, 'pages'> }
    | {
          type: 'complete';
          data: { khatma_id: string; page: number; completed_on: string };
      }
    | {
          type: 'reminder';
          data: Omit<ReadingReminder, 'revision'> & {
              expected_revision: number;
          };
      };
export type ReadingOperation = ReadingChange & {
    operation_id: string;
    owner_id: number;
};
export interface ReadingProfile {
    reminderReceipts?: string[];
    snapshot: ReadingSnapshot;
    pending: ReadingOperation[];
}
export interface ReadingDevice {
    session: { token: string | null; user: ReadingUser } | null;
    profiles: Record<string, ReadingProfile>;
}

export function localDate(timezone: string, date = new Date()): string {
    const parts = new Intl.DateTimeFormat('en', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
    const part = (name: string) =>
        parts.find((item) => item.type === name)?.value;
    return `${part('year')}-${part('month')}-${part('day')}`;
}
export function khatmaProgress(khatma: Khatma, date = new Date()) {
    const pages = new Set(khatma.pages.map((entry) => entry.page));
    let next = khatma.start_page;
    while (pages.has(next) && next <= khatma.end_page) next++;
    const today = khatma.pages.filter(
        (entry) => entry.completed_on === localDate(khatma.timezone, date),
    ).length;
    const total = khatma.end_page - khatma.start_page + 1;
    return {
        next: next <= khatma.end_page ? next : null,
        today,
        completed: pages.size,
        total,
        remainingToday: Math.max(
            0,
            Math.min(khatma.daily_goal - today, total - pages.size),
        ),
    };
}
export function projectReading(profile: ReadingProfile): ReadingSnapshot {
    const state: ReadingSnapshot = structuredClone(profile.snapshot);
    for (const operation of profile.pending) {
        if (operation.type === 'position') {
            const position = operation.data;
            state.positions = [
                ...state.positions.filter(
                    (item) => item.stream !== position.stream,
                ),
                {
                    stream: position.stream,
                    page: position.page,
                    verse_id: position.verse_id,
                    revision: position.expected_revision + 1,
                },
            ];
        } else if (operation.type === 'khatma') {
            if (!state.khatmas.some((item) => item.id === operation.data.id))
                state.khatmas.unshift({ ...operation.data, pages: [] });
        } else if (operation.type === 'complete') {
            const khatma = state.khatmas.find(
                (item) => item.id === operation.data.khatma_id,
            );
            if (
                khatma &&
                !khatma.pages.some((item) => item.page === operation.data.page)
            )
                khatma.pages.push({
                    page: operation.data.page,
                    completed_on: operation.data.completed_on,
                });
        } else if (operation.type === 'reminder') {
            state.reminder = {
                enabled: operation.data.enabled,
                time: operation.data.time,
                timezone: operation.data.timezone,
                revision: operation.data.expected_revision + 1,
            };
        }
    }
    return state;
}
