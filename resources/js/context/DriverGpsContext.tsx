import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import { PageProps } from '../types';

export type GpsStatus = 'idle' | 'checking' | 'active' | 'denied' | 'unavailable';

interface DriverGpsContextValue {
    latitude: number | null;
    longitude: number | null;
    gpsStatus: GpsStatus;
    errorMessage: string | null;
    isDriver: boolean;
    lastSyncedAt: string | null;
    requestGps: () => void;
}

const DriverGpsContext = createContext<DriverGpsContextValue>({
    latitude: null,
    longitude: null,
    gpsStatus: 'idle',
    errorMessage: null,
    isDriver: false,
    lastSyncedAt: null,
    requestGps: () => {},
});

export const useDriverGps = () => useContext(DriverGpsContext);

export const DriverGpsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;
    const isDriver = user?.role === 'driver';

    const [latitude, setLatitude] = useState<number | null>(user?.latitude ?? null);
    const [longitude, setLongitude] = useState<number | null>(user?.longitude ?? null);
    const [gpsStatus, setGpsStatus] = useState<GpsStatus>(isDriver ? 'checking' : 'idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(user?.last_location_at ?? null);

    const lastPostTimeRef = useRef<number>(0);
    const watchIdRef = useRef<number | null>(null);

    const syncLocationToServer = useCallback(
        async (lat: number, lng: number, force = false) => {
            if (!user) {
                return;
            }
            const now = Date.now();
            if (!force && now - lastPostTimeRef.current < 15000) {
                return;
            }
            lastPostTimeRef.current = now;
            try {
                const res = await axios.post('/driver/location', {
                    latitude: lat,
                    longitude: lng,
                });
                if (res.data?.last_location_at) {
                    setLastSyncedAt(res.data.last_location_at);
                }
            } catch (err) {
                console.error('Gagal mengirim lokasi GPS driver:', err);
            }
        },
        [user],
    );

    const startWatching = useCallback(() => {
        if (!('geolocation' in navigator)) {
            setGpsStatus('unavailable');
            setErrorMessage('Perangkat/browser tidak mendukung fitur GPS.');
            return;
        }

        setGpsStatus('checking');
        setErrorMessage(null);

        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
        }

        watchIdRef.current = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                setLatitude(lat);
                setLongitude(lng);
                setGpsStatus('active');
                setErrorMessage(null);
                syncLocationToServer(lat, lng);
            },
            (err) => {
                if (err.code === err.PERMISSION_DENIED) {
                    setGpsStatus('denied');
                    setErrorMessage('Izin GPS ditolak. Wajib aktifkan lokasi di browser/device Anda.');
                } else if (err.code === err.POSITION_UNAVAILABLE) {
                    setGpsStatus('unavailable');
                    setErrorMessage('Sinyal GPS tidak tersedia. Pastikan GPS device menyala.');
                } else {
                    setGpsStatus('unavailable');
                    setErrorMessage('Gagal mendapatkan lokasi GPS. Coba lagi di area terbuka.');
                }
            },
            {
                enableHighAccuracy: true,
                maximumAge: 10000,
                timeout: 15000,
            },
        );
    }, [syncLocationToServer]);

    useEffect(() => {
        if (isDriver) {
            startWatching();
        }
        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
        };
    }, [isDriver, startWatching]);

    return (
        <DriverGpsContext.Provider
            value={{
                latitude,
                longitude,
                gpsStatus,
                errorMessage,
                isDriver,
                lastSyncedAt,
                requestGps: startWatching,
            }}
        >
            {children}
        </DriverGpsContext.Provider>
    );
};
