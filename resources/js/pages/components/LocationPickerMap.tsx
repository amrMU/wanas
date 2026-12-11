import { useEffect, useRef } from 'react';
import maplibregl, {
    type Map as MapLibreMap,
    type Marker,
    type StyleSpecification,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const defaultCenter = { latitude: 26.8206, longitude: 30.8025 };
const mapTileUrl =
    import.meta.env.VITE_MAP_TILE_URL ??
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const mapStyle: StyleSpecification = {
    version: 8,
    sources: {
        openStreetMap: {
            type: 'raster',
            tiles: [mapTileUrl],
            tileSize: 256,
            attribution:
                '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        },
    },
    layers: [
        {
            id: 'openStreetMap',
            type: 'raster',
            source: 'openStreetMap',
        },
    ],
};

interface Props {
    latitude: number | null;
    longitude: number | null;
    onCoordinatesChange: (latitude: number, longitude: number) => void;
}

export default function LocationPickerMap({
    latitude,
    longitude,
    onCoordinatesChange,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<MapLibreMap | null>(null);
    const markerRef = useRef<Marker | null>(null);
    const changeHandlerRef = useRef(onCoordinatesChange);
    const initialCoordinatesRef = useRef({ latitude, longitude });

    useEffect(() => {
        changeHandlerRef.current = onCoordinatesChange;
    }, [onCoordinatesChange]);

    useEffect(() => {
        if (!containerRef.current) {
            return;
        }

        const initial = initialCoordinatesRef.current;
        const hasCoordinates =
            initial.latitude !== null && initial.longitude !== null;
        const center = hasCoordinates
            ? ([initial.longitude, initial.latitude] as [number, number])
            : ([defaultCenter.longitude, defaultCenter.latitude] as [
                  number,
                  number,
              ]);
        const map = new maplibregl.Map({
            container: containerRef.current,
            style: mapStyle,
            center,
            zoom: hasCoordinates ? 15 : 5,
            attributionControl: {},
        });
        const marker = new maplibregl.Marker({ draggable: true })
            .setLngLat(center)
            .addTo(map);

        marker.on('dragend', () => {
            const coordinates = marker.getLngLat();
            changeHandlerRef.current(coordinates.lat, coordinates.lng);
        });
        map.on('click', (event) => {
            marker.setLngLat(event.lngLat);
            changeHandlerRef.current(event.lngLat.lat, event.lngLat.lng);
        });
        map.addControl(new maplibregl.NavigationControl(), 'top-left');
        mapRef.current = map;
        markerRef.current = marker;

        return () => {
            marker.remove();
            map.remove();
            markerRef.current = null;
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const marker = markerRef.current;

        if (!map || !marker || latitude === null || longitude === null) {
            return;
        }

        const current = marker.getLngLat();

        if (
            Math.abs(current.lat - latitude) < 0.000001 &&
            Math.abs(current.lng - longitude) < 0.000001
        ) {
            return;
        }

        marker.setLngLat([longitude, latitude]);
        map.flyTo({ center: [longitude, latitude], zoom: 16 });
    }, [latitude, longitude]);

    return (
        <div className="wn-location-map-shell">
            <div
                aria-label="خريطة اختيار الموقع. اسحب الدبوس أو اضغط على الخريطة."
                className="wn-location-map"
                ref={containerRef}
                role="application"
            />
            <div className="wn-map-hint">
                <i aria-hidden="true" className="bi bi-hand-index-thumb"></i>
                اسحب الدبوس فوق منزلك أو اضغط على موضعك في الخريطة، ثم اعتمد
                الموقع.
            </div>
        </div>
    );
}
