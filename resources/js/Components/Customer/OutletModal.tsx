import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Clock, MapPin, Navigation, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface OutletItem {
    id: number;
    name: string;
    slug: string;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
    phone: string;
    opening_time: string;
    closing_time: string;
    is_active: boolean;
}

interface OutletModalProps {
    isOpen: boolean;
    onClose: () => void;
    outlets: OutletItem[];
    selectedOutlet: OutletItem | null;
}

export const OutletModal: React.FC<OutletModalProps> = ({
    isOpen,
    onClose,
    outlets,
    selectedOutlet,
}) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filtered = outlets.filter(
        (o) =>
            o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            o.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
            o.city.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const handleSelect = (outlet: OutletItem) => {
        router.post(
            '/outlet/select',
            { outlet_id: outlet.id },
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
            },
        );
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Modal Panel */}
                    <motion.div
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: '100%', opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                        className="relative z-10 w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl max-h-[85vh] flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Pilih Outlet YU.DAWET</h3>
                                <p className="text-xs text-gray-500">Pilih outlet terdekat untuk pemesanan Anda</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="mt-3 relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Cari nama kota, mall, atau jalan..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                            />
                        </div>

                        {/* Outlets List */}
                        <div className="mt-4 overflow-y-auto space-y-3 flex-1 pr-1">
                            {filtered.map((outlet) => {
                                const isSelected = selectedOutlet?.id === outlet.id;
                                return (
                                    <div
                                        key={outlet.id}
                                        onClick={() => handleSelect(outlet)}
                                        className={`cursor-pointer rounded-2xl p-4 transition-all border ${
                                            isSelected
                                                ? 'border-dawet-pandan bg-dawet-mint/10 shadow-sm'
                                                : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="space-y-1">
                                                <div className="flex items-center space-x-2">
                                                    <span className="font-semibold text-sm text-gray-900">
                                                        {outlet.name}
                                                    </span>
                                                    {isSelected && (
                                                        <span className="rounded-full bg-dawet-pandan px-2 py-0.5 text-[10px] font-bold text-white">
                                                            Terpilih
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500 leading-relaxed">
                                                    {outlet.address}
                                                </p>
                                                <div className="flex items-center space-x-4 pt-1 text-[11px] text-gray-600">
                                                    <span className="flex items-center space-x-1">
                                                        <Clock className="h-3 w-3 text-dawet-pandan" />
                                                        <span>{outlet.opening_time.substring(0, 5)} - {outlet.closing_time.substring(0, 5)}</span>
                                                    </span>
                                                    <span className="flex items-center space-x-1 text-dawet-pandan font-medium">
                                                        <Navigation className="h-3 w-3" />
                                                        <span>{outlet.city}</span>
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="ml-2 mt-1">
                                                <div
                                                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                                                        isSelected
                                                            ? 'border-dawet-pandan bg-dawet-pandan'
                                                            : 'border-gray-300'
                                                    }`}
                                                >
                                                    {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {filtered.length === 0 && (
                                <div className="py-8 text-center text-gray-500">
                                    <MapPin className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                                    <p className="text-sm">Outlet tidak ditemukan</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
