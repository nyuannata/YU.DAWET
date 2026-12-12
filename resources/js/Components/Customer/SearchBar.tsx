import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface SearchBarProps {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
    value,
    onChange,
    placeholder = 'Cari menu YU.DAWET...',
}) => {
    return (
        <div className="mx-4 mt-3">
            <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        className="w-full rounded-2xl border-gray-200 bg-white py-2.5 pl-10 pr-9 text-xs font-medium text-gray-800 placeholder-gray-400 shadow-sm focus:border-dawet-pandan focus:bg-white focus:ring-1 focus:ring-dawet-pandan"
                    />
                    {value && (
                        <button
                            onClick={() => onChange('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
                <button
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-gray-200 bg-white text-gray-600 shadow-sm hover:bg-gray-50 hover:text-dawet-pandan"
                    title="Filter"
                >
                    <SlidersHorizontal className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
};
