import { expect, it } from 'vitest';
import { ReadingSyncClient } from './ReadingSyncClient';
import { ReadingApiError } from '@/services/readingApi';
import {
    khatmaProgress,
    projectReading,
    type ReadingDevice,
    type ReadingOperation,
    type ReadingSnapshot,
} from '@/types/reading';
const initial = (): ReadingSnapshot => ({
    user: { id: 1, name: 'Test', email: 'test@example.test' },
    positions: [],
    khatmas: [],
    reminder: null,
});
function setup() {
    let server = initial();
    const device: ReadingDevice = {
        session: { token: 'test', user: server.user },
        profiles: { '1': { snapshot: structuredClone(server), pending: [] } },
    };
    let failing = false;
    const calls: ReadingOperation[] = [];
    const api = {
        state: async () => structuredClone(server),
        apply: async (_token: string | null, operation: ReadingOperation) => {
            calls.push(structuredClone(operation));
            if (failing) throw new Error('offline');
            if (
                operation.type === 'position' &&
                (server.positions.find(
                    (item) => item.stream === operation.data.stream,
                )?.revision ?? 0) !== operation.data.expected_revision
            )
                throw new ReadingApiError('conflict', 409);
            server = projectReading({ snapshot: server, pending: [operation] });
            return structuredClone(server);
        },
    };
    const client = new ReadingSyncClient(
        device,
        { write: async () => {} },
        api,
        () => {},
    );
    return {
        client,
        calls,
        offline: (value: boolean) => {
            failing = value;
        },
        setServer: (value: ReadingSnapshot) => {
            server = value;
        },
    };
}
it('keeps manual reading separate from browsing and listening', async () => {
    const { client } = setup();
    await client.enqueue({
        type: 'position',
        data: {
            stream: 'browse',
            page: 10,
            verse_id: null,
            expected_revision: 0,
        },
    });
    await client.sync();
    await client.enqueue({
        type: 'position',
        data: {
            stream: 'listen',
            page: 20,
            verse_id: 200,
            expected_revision: 0,
        },
    });
    await client.sync();
    expect(client.snapshot?.positions.map((item) => item.page)).toEqual([
        10, 20,
    ]);
    expect(client.snapshot?.khatmas).toEqual([]);
});
it('retains offline changes and retries the identical operation ID', async () => {
    const { client, calls, offline } = setup();
    offline(true);
    await client.enqueue({
        type: 'position',
        data: {
            stream: 'browse',
            page: 50,
            verse_id: null,
            expected_revision: 0,
        },
    });
    await client.sync();
    expect(client.profile?.pending).toHaveLength(1);
    const id = client.profile!.pending[0].operation_id;
    offline(false);
    await client.sync();
    expect(client.profile?.pending).toHaveLength(0);
    expect(calls.every((operation) => operation.operation_id === id)).toBe(
        true,
    );
    expect(client.snapshot?.positions[0].page).toBe(50);
});
it('detects a stale write and only replaces the server after explicit conflict resolution', async () => {
    const { client, setServer } = setup();
    setServer({
        ...initial(),
        positions: [
            { stream: 'browse', page: 100, verse_id: null, revision: 1 },
        ],
    });
    await client.enqueue({
        type: 'position',
        data: {
            stream: 'browse',
            page: 30,
            verse_id: null,
            expected_revision: 0,
        },
    });
    await client.sync();
    expect(client.conflict).toBe(true);
    await client.resolve(true);
    expect(client.conflict).toBe(false);
    expect(client.snapshot?.positions[0]).toMatchObject({
        page: 30,
        revision: 2,
    });
});
it('retains the server version when requested', async () => {
    const { client, setServer } = setup();
    setServer({
        ...initial(),
        positions: [
            { stream: 'browse', page: 100, verse_id: null, revision: 1 },
        ],
    });
    await client.enqueue({
        type: 'position',
        data: {
            stream: 'browse',
            page: 30,
            verse_id: null,
            expected_revision: 0,
        },
    });
    await client.sync();
    await client.resolve(false);
    expect(client.snapshot?.positions[0].page).toBe(100);
    expect(client.profile?.pending).toHaveLength(0);
});
it('does not report a queued save when durable storage fails', async () => {
    const source = setup().client;
    const client = new ReadingSyncClient(
        source.device,
        {
            write: async () => {
                throw new Error('quota');
            },
        },
        { state: async () => initial(), apply: async () => initial() },
        () => {},
    );
    await expect(
        client.enqueue({
            type: 'position',
            data: {
                stream: 'browse',
                page: 20,
                verse_id: null,
                expected_revision: 0,
            },
        }),
    ).rejects.toThrow('quota');
    expect(client.profile?.pending).toHaveLength(0);
});
it('never replaces one account cache with another account response', async () => {
    const { client, setServer } = setup();
    setServer({
        ...initial(),
        user: { id: 2, name: 'Other', email: 'other@example.test' },
    });
    await client.sync();
    expect(client.error).toContain('تغيّر الحساب');
    expect(client.snapshot?.user.id).toBe(1);
});
it('counts confirmed unique pages by the khatma timezone and preserves gaps', () => {
    const progress = khatmaProgress(
        {
            id: 'test',
            title: 'Khatma',
            start_page: 1,
            end_page: 5,
            daily_goal: 2,
            timezone: 'Africa/Cairo',
            pages: [
                { page: 1, completed_on: '2026-12-12' },
                { page: 3, completed_on: '2026-12-12' },
            ],
        },
        new Date('2026-12-11T23:30:00Z'),
    );
    expect(progress).toMatchObject({
        next: 2,
        today: 2,
        completed: 2,
        remainingToday: 0,
    });
});
