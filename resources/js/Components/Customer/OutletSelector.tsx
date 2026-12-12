import React, { useState } from 'react';
import { ChevronDown, MapPin, Navigation, RefreshCw } from 'lucide-react';
import { OutletItem, OutletModal } from './OutletModal';

interface OutletSelectorProps {
    outlets: OutletItem[];
    selectedOutlet: OutletItem | null;
}

export const OutletSelector: React.FC<OutletSelectorProps> = ({
    outlets,
    selectedOutlet,
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <div className="relative mx-4 mt-3 overflow-hidden rounded-2xl bg-white p-3.5 shadow-sm border border-gray-100">
                <div className="flex items-center space-x-3">
                    {/* Left Thumbnail Cup Image */}
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-dawet-cream/60 p-1 flex items-center justify-center border border-dawet-mint/30">
                        <img
                            src="/images/products/dawet-original.svg"
                            alt="Outlet Banner"
                            className="h-full w-full object-contain"
                        />
                    </div>

                    {/* Right Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-1.5">
                                <MapPin className="h-4 w-4 text-rose-500 fill-rose-500" />
                                <span className="text-[11px] font-black tracking-wider text-gray-800 uppercase">
                                    PILIH OUTLET
                                </span>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center space-x-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-dawet-pandan hover:bg-emerald-100"
                            >
                                <Navigation className="h-3 w-3" />
                                <span>Terdekat</span>
                            </button>
                        </div>

                        {/* Outlet Dropdown Button */}
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="mt-1 flex w-full items-center justify-between text-left text-xs text-gray-600 hover:text-gray-900"
                        >
                            <span className="truncate pr-1">
                                Ganti outlet (saat ini:{' '}
                                <strong className="font-semibold text-gray-900">
                                    {selectedOutlet?.name.replace(/^(DAWET\.IN|YU\.DAWET) - /, '') || 'Pilih Outlet'}
                                </strong>
                                )
                            </span>
                            <ChevronDown className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* Bottom Bar within Card */}
                <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2 text-[11px]">
                    <div className="flex items-center space-x-1.5 text-gray-600 truncate">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="truncate">
                            Outlet: <strong>{selectedOutlet?.city || 'Bandung'}</strong> ({selectedOutlet?.opening_time.substring(0, 5)} - {selectedOutlet?.closing_time.substring(0, 5)})
                        </span>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center space-x-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-dawet-pandan hover:bg-emerald-50 flex-shrink-0"
                    >
                        <RefreshCw className="h-3 w-3" />
                        <span>Ganti</span>
                    </button>
                </div>
            </div>

            {/* Modal Dialog */}
            <OutletModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                outlets={outlets}
                selectedOutlet={selectedOutlet}
            />
        </>
    );
};
