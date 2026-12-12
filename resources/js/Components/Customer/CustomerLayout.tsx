import React from 'react';
import { MapPin, RefreshCw, AlertTriangle } from 'lucide-react';
import { CartProvider } from '../../context/CartContext';
import { DriverGpsProvider, useDriverGps } from '../../context/DriverGpsContext';
import { Header } from './Header';
import { CartDrawer } from './CartDrawer';
import { BottomNav } from './BottomNav';

interface CustomerLayoutProps {
    children: React.ReactNode;
    showBottomNav?: boolean;
    showHeader?: boolean;
}

const DriverGpsBanner: React.FC = () => {
    const { isDriver, gpsStatus, latitude, longitude, errorMessage, requestGps } = useDriverGps();

    if (!isDriver) {
        return null;
    }

    if (gpsStatus === 'active' && latitude !== null && longitude !== null) {
        return (
            <div className="flex items-center justify-between bg-emerald-50 border-b border-emerald-100 px-4 py-1.5 text-[11px] text-emerald-800">
                <div className="flex items-center gap-1.5 font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>GPS Driver Aktif</span>
                    <span className="text-emerald-600/80 font-mono">
                        ({latitude.toFixed(4)}, {longitude.toFixed(4)})
                    </span>
                </div>
                <button
                    type="button"
                    onClick={requestGps}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                >
                    <RefreshCw className="h-3 w-3" />
                    Sync
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-between gap-2 bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900">
            <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <div>
                    <p className="font-bold">GPS Wajib Diaktifkan</p>
                    <p className="text-[11px] text-amber-800">
                        {errorMessage || 'Menunggu sinyal GPS perangkat driver...'}
                    </p>
                </div>
            </div>
            <button
                type="button"
                onClick={requestGps}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700"
            >
                <MapPin className="h-3 w-3" />
                Aktifkan
            </button>
        </div>
    );
};

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({
    children,
    showBottomNav = true,
    showHeader = true,
}) => {
    return (
        <DriverGpsProvider>
            <CartProvider>
                <div className="min-h-screen bg-gray-100 flex justify-center">
                    {/* Mobile viewport container */}
                    <div className="w-full max-w-md bg-dawet-cream min-h-screen relative shadow-2xl flex flex-col pb-32">
                        {showHeader && <Header />}
                        <DriverGpsBanner />
                        <main className="flex-1">{children}</main>
                        <CartDrawer />
                        {showBottomNav && <BottomNav />}
                    </div>
                </div>
            </CartProvider>
        </DriverGpsProvider>
    );
};
