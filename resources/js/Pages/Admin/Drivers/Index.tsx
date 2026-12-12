import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ExternalLink, MapPin, Navigation, Phone, RefreshCw, ShoppingBag, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface DriverItem {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    driver_code: string | null;
    latitude: number | null;
    longitude: number | null;
    is_gps_active: boolean;
    is_online: boolean;
    is_active: boolean;
    last_location_at: string | null;
    last_location_human: string;
    orders_count: number;
    total_sales: number;
}

interface Props {
    drivers: DriverItem[];
}

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
}

export default function DriversIndex({ drivers: initialDrivers }: Props) {
    const [drivers, setDrivers] = useState<DriverItem[]>(initialDrivers);
    const [selectedDriverId, setSelectedDriverId] = useState<number | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markersLayerRef = useRef<L.LayerGroup | null>(null);

    const fetchLocations = async () => {
        setIsRefreshing(true);
        try {
            const res = await axios.get('/admin/drivers/locations');
            if (Array.isArray(res.data?.drivers)) {
                setDrivers(res.data.drivers);
            }
        } catch (err) {
            console.error('Gagal memuat lokasi driver:', err);
        } finally {
            setIsRefreshing(false);
        }
    };

    // Initialize Leaflet map once
    useEffect(() => {
        if (!mapContainerRef.current || mapInstanceRef.current) {
            return;
        }

        const firstWithCoords = drivers.find((d) => d.latitude !== null && d.longitude !== null);
        const center: [number, number] = firstWithCoords
            ? [firstWithCoords.latitude!, firstWithCoords.longitude!]
            : [-6.9175, 107.6191]; // Default Bandung

        const map = L.map(mapContainerRef.current).setView(center, 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        const layerGroup = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
        markersLayerRef.current = layerGroup;

        return () => {
            map.remove();
            mapInstanceRef.current = null;
            markersLayerRef.current = null;
        };
    }, []);

    // Update markers when drivers data changes
    useEffect(() => {
        const layer = markersLayerRef.current;
        if (!layer) {
            return;
        }

        layer.clearLayers();

        drivers.forEach((driver) => {
            if (driver.latitude === null || driver.longitude === null) {
                return;
            }

            const markerIcon = L.divIcon({
                className: 'custom-driver-marker',
                html: `<div style="display:flex;align-items:center;gap:4px;background:${
                    driver.is_online ? '#174C32' : '#6B7280'
                };color:white;padding:4px 8px;border-radius:9999px;font-size:11px;font-weight:700;box-shadow:0 4px 10px rgba(0,0,0,0.25);white-space:nowrap;border:2px solid white;">
                    <span style="width:7px;height:7px;border-radius:50%;background:${
                        driver.is_online ? '#4ADE80' : '#D1D5DB'
                    };display:inline-block;"></span>
                    ${driver.name}
                </div>`,
                iconSize: [120, 28],
                iconAnchor: [60, 14],
            });

            const marker = L.marker([driver.latitude, driver.longitude], { icon: markerIcon });
            marker.bindPopup(`
                <div style="font-size:12px;min-width:160px;">
                    <strong>${driver.name}</strong><br/>
                    <span style="color:#6B7280;">${driver.driver_code ?? '-'}</span><br/>
                    <span>Status: <b>${driver.is_online ? 'Online (GPS Aktif)' : 'Offline'}</b></span><br/>
                    <span>Update: ${driver.last_location_human}</span><br/>
                    <span>Penjualan: ${driver.orders_count} transaksi (${formatRupiah(driver.total_sales)})</span>
                </div>
            `);
            marker.addTo(layer);
        });
    }, [drivers]);

    // Auto-refresh every 10 seconds
    useEffect(() => {
        const timer = setInterval(fetchLocations, 10000);
        return () => clearInterval(timer);
    }, []);

    const focusDriverOnMap = (driver: DriverItem) => {
        setSelectedDriverId(driver.id);
        if (driver.latitude !== null && driver.longitude !== null && mapInstanceRef.current) {
            mapInstanceRef.current.flyTo([driver.latitude, driver.longitude], 16, { duration: 0.8 });
        }
    };

    const onlineCount = drivers.filter((d) => d.is_online).length;

    return (
        <AdminLayout title="Live Tracking Driver">
            <Head title="Tracking Driver — Admin YU.DAWET" />

            {/* Summary Bar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm border border-gray-100">
                        <Users size={18} className="text-dawet-forest" />
                        <div>
                            <p className="text-[11px] text-gray-500">Total Driver</p>
                            <p className="text-sm font-bold text-gray-900">{drivers.length}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm border border-gray-100">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <div>
                            <p className="text-[11px] text-gray-500">GPS Online</p>
                            <p className="text-sm font-bold text-emerald-700">{onlineCount} Driver</p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={fetchLocations}
                    disabled={isRefreshing}
                    className="inline-flex items-center gap-2 rounded-xl bg-dawet-forest px-4 py-2 text-xs font-semibold text-white hover:bg-dawet-pandan transition disabled:opacity-50"
                >
                    <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                    {isRefreshing ? 'Memperbarui...' : 'Refresh Lokasi'}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Interactive Map */}
                <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b px-4 py-3">
                        <div className="flex items-center gap-2">
                            <Navigation size={16} className="text-dawet-pandan" />
                            <h2 className="text-sm font-semibold text-gray-900">Peta Lokasi Driver (Live)</h2>
                        </div>
                        <span className="text-[11px] text-gray-400">Auto-update tiap 10 detik</span>
                    </div>
                    <div ref={mapContainerRef} className="h-[460px] w-full z-0" />
                </div>

                {/* Driver List */}
                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm flex flex-col max-h-[515px]">
                    <div className="border-b px-4 py-3">
                        <h2 className="text-sm font-semibold text-gray-900">Daftar Driver Terdaftar</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto divide-y">
                        {drivers.length === 0 ? (
                            <div className="py-12 text-center text-gray-400 text-sm">
                                Belum ada driver yang mendaftar.
                            </div>
                        ) : (
                            drivers.map((driver) => (
                                <div
                                    key={driver.id}
                                    onClick={() => focusDriverOnMap(driver)}
                                    className={`cursor-pointer p-4 transition hover:bg-gray-50 ${
                                        selectedDriverId === driver.id ? 'bg-dawet-mint-light/50' : ''
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`h-2.5 w-2.5 rounded-full ${
                                                        driver.is_online ? 'bg-emerald-500' : 'bg-gray-300'
                                                    }`}
                                                />
                                                <p className="text-sm font-bold text-gray-900">{driver.name}</p>
                                            </div>
                                            <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                                                {driver.driver_code ?? 'DRV'}
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                driver.is_online
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {driver.is_online ? 'GPS Aktif' : 'Offline'}
                                        </span>
                                    </div>

                                    <div className="mt-2 space-y-1 text-xs text-gray-600">
                                        {driver.phone && (
                                            <p className="flex items-center gap-1.5">
                                                <Phone size={12} className="text-gray-400" />
                                                <span>{driver.phone}</span>
                                            </p>
                                        )}
                                        <p className="flex items-center gap-1.5">
                                            <ShoppingBag size={12} className="text-gray-400" />
                                            <span>
                                                {driver.orders_count} transaksi ·{' '}
                                                <strong className="text-dawet-forest">
                                                    {formatRupiah(driver.total_sales)}
                                                </strong>
                                            </span>
                                        </p>
                                        <p className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                            <MapPin size={12} />
                                            <span>Update: {driver.last_location_human}</span>
                                        </p>
                                    </div>

                                    <div className="mt-2.5 flex items-center justify-between gap-2">
                                        {driver.latitude !== null && driver.longitude !== null ? (
                                            <a
                                                href={`https://www.google.com/maps?q=${driver.latitude},${driver.longitude}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-dawet-pandan hover:underline"
                                            >
                                                <ExternalLink size={11} />
                                                Buka Google Maps
                                            </a>
                                        ) : (
                                            <span className="text-[11px] text-gray-400">Belum ada koordinat</span>
                                        )}

                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.patch(`/admin/drivers/${driver.id}/toggle-active`);
                                            }}
                                            className={`rounded-lg px-2 py-1 text-[10px] font-semibold border ${
                                                driver.is_active
                                                    ? 'border-gray-200 text-gray-600 hover:bg-gray-100'
                                                    : 'border-red-200 text-red-600 bg-red-50'
                                            }`}
                                        >
                                            {driver.is_active ? 'Aktif' : 'Nonaktif'}
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
