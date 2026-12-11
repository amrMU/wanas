import { expect, it } from 'vitest';
import {
    currentProgrammes,
    guideIsFresh,
    radioDate,
    radioProgrammeState,
    type RadioGuide,
} from './radioGuide';

const guide: RadioGuide = {
    stationId: 'saudi',
    date: '2026-12-11',
    timezone: 'Asia/Riyadh',
    sourceName: 'مصدر اختباري',
    sourceUrl: 'https://example.test',
    basis: 'published_schedule',
    status: 'available',
    fetchedAt: '2026-12-11T11:00:00Z',
    updatedAt: '2026-12-11T10:50:00Z',
    programs: [
        {
            id: 'previous',
            programId: 'a',
            title: 'سابق',
            startsAt: '2026-12-11T10:00:00Z',
            endsAt: '2026-12-11T10:30:00Z',
            cancelled: false,
        },
        {
            id: 'current',
            programId: 'b',
            title: 'حالي',
            startsAt: '2026-12-11T11:00:00Z',
            endsAt: '2026-12-11T11:30:00Z',
            cancelled: false,
        },
        {
            id: 'cancelled',
            programId: 'c',
            title: 'ملغى',
            startsAt: '2026-12-11T11:30:00Z',
            endsAt: '2026-12-11T11:45:00Z',
            cancelled: true,
        },
        {
            id: 'next',
            programId: 'd',
            title: 'قادم',
            startsAt: '2026-12-11T12:00:00Z',
            endsAt: '2026-12-11T12:30:00Z',
            cancelled: false,
        },
    ],
};

it('selects previous, scheduled current and next programmes at exact boundaries', () => {
    const selected = currentProgrammes(
        guide,
        Date.parse('2026-12-11T11:00:00Z'),
    );
    expect(selected.previous?.id).toBe('previous');
    expect(selected.current?.id).toBe('current');
    expect(selected.next?.id).toBe('next');
    expect(
        radioProgrammeState(
            guide.programs[1],
            Date.parse('2026-12-11T11:30:00Z'),
        ),
    ).toBe('past');
});

it('does not invent a current programme during an unpublished gap', () => {
    expect(
        currentProgrammes(guide, Date.parse('2026-12-11T11:35:00Z')).current,
    ).toBeNull();
});

it('uses the station date across midnight rather than the device date', () => {
    expect(radioDate('saudi', new Date('2026-12-11T22:00:00Z'))).toBe(
        '2026-12-12',
    );
    expect(radioDate('cairo', new Date('2026-12-11T21:30:00Z'))).toBe(
        '2026-12-11',
    );
});

it('disables reminders for stale data and locally expired snapshots', () => {
    expect(guideIsFresh(guide, Date.parse('2026-12-11T11:02:00Z'))).toBe(true);
    expect(
        guideIsFresh(
            { ...guide, status: 'stale' },
            Date.parse('2026-12-11T11:02:00Z'),
        ),
    ).toBe(false);
    expect(guideIsFresh(guide, Date.parse('2026-12-11T11:07:00Z'))).toBe(false);
});
