/** Pinned ESM distribution, loaded only for HLS broadcasts. */
const HLS_MODULE_URL =
    'https://cdn.jsdelivr.net/npm/hls.js@1.6.13/dist/hls.mjs';

interface HlsConnection {
    attachMedia: (audio: HTMLMediaElement) => void;
    loadSource: (url: string) => void;
    on: (
        event: string,
        listener: (event: string, data: { fatal?: boolean }) => void,
    ) => void;
    destroy: () => void;
}
interface HlsConstructor {
    new (config: {
        enableWorker: boolean;
        maxBufferLength: number;
    }): HlsConnection;
    isSupported: () => boolean;
    Events: { ERROR: string };
}

export async function attachRadioHls(
    audio: HTMLMediaElement,
    url: string,
    isCurrent: () => boolean,
    onFailure: () => void,
): Promise<(() => void) | null> {
    const { default: Hls } = (await import(
        /* @vite-ignore */ HLS_MODULE_URL
    )) as { default: HlsConstructor };
    if (!isCurrent()) return null;
    if (!Hls.isSupported()) throw new Error('HLS is unsupported');
    const hls = new Hls({ enableWorker: false, maxBufferLength: 20 });
    hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal && isCurrent()) onFailure();
    });
    hls.loadSource(url);
    hls.attachMedia(audio);
    return () => hls.destroy();
}
