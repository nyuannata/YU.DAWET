import React from 'react';
import { Coffee, Crown, Flame, PlusCircle, Sparkles, CupSoda } from 'lucide-react';

export interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    icon: string;
}

interface CategoryPillsProps {
    categories: CategoryItem[];
    activeCategory: string;
    onSelectCategory: (slug: string) => void;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
    categories,
    activeCategory,
    onSelectCategory,
}) => {
    const getIcon = (slug: string) => {
        switch (slug) {
            case 'semua':
                return <Coffee className="h-3.5 w-3.5" />;
            case 'dawet-original':
                return <Sparkles className="h-3.5 w-3.5" />;
            case 'dawet-premium':
                return <Crown className="h-3.5 w-3.5" />;
            case 'dawet-special':
                return <Flame className="h-3.5 w-3.5" />;
            case 'dawet-topping':
                return <PlusCircle className="h-3.5 w-3.5" />;
            default:
                return <CupSoda className="h-3.5 w-3.5" />;
        }
    };

    return (
        <div className="mt-3.5">
            <div className="flex items-center space-x-2 overflow-x-auto px-4 pb-1 no-scrollbar">
                {categories.map((cat) => {
                    const isActive = activeCategory === cat.slug;
                    return (
                        <button
                            key={cat.id}
                            onClick={() => onSelectCategory(cat.slug)}
                            className={`flex flex-shrink-0 items-center space-x-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                                isActive
                                    ? 'bg-dawet-forest text-white shadow-sm ring-1 ring-dawet-forest'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-dawet-mint/60 hover:bg-gray-50'
                            }`}
                        >
                            <span className={isActive ? 'text-dawet-mint' : 'text-gray-500'}>
                                {getIcon(cat.slug)}
                            </span>
                            <span>{cat.name}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
