import React, { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';

export interface ProductVariantItem {
    id: number;
    name: string;
    additional_price: number;
}

export interface ToppingItem {
    id: number;
    name: string;
    price: number;
}

export interface ProductItem {
    id: number;
    name: string;
    slug: string;
    description: string;
    base_price: number;
    image_url: string;
    badge: string | null;
    is_available: boolean;
    is_featured: boolean;
    category_id: number;
    category_slug?: string;
    is_favorite?: boolean;
    variants: ProductVariantItem[];
    toppings: ToppingItem[];
}

interface ProductCardProps {
    product: ProductItem;
    onOpenCustomize: (product: ProductItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
    product,
    onOpenCustomize,
}) => {
    const [isFavorite, setIsFavorite] = useState(product.is_favorite ?? false);
    const [isFavLoading, setIsFavLoading] = useState(false);

    const handleToggleFavorite = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isFavLoading) return;
        setIsFavLoading(true);
        try {
            const res = await axios.post(`/products/${product.id}/favorite`);
            if (res.data && res.data.success) {
                setIsFavorite(res.data.is_favorite);
            }
        } catch {
            // If unauthorized, redirect to login
            window.location.href = '/login';
        } finally {
            setIsFavLoading(false);
        }
    };

    const formatPrice = (val: number) => {
        return 'Rp' + val.toLocaleString('id-ID');
    };

    const getBadgeStyle = (badge: string | null) => {
        if (!badge) return null;
        switch (badge.toUpperCase()) {
            case 'NEW':
                return 'bg-emerald-500 text-white';
            case 'BEST SELLER':
                return 'bg-amber-500 text-white';
            case 'SIGNATURE':
                return 'bg-dawet-sugar text-white';
            default:
                return 'bg-dawet-pandan text-white';
        }
    };

    return (
        <motion.div
            whileTap={{ scale: 0.98 }}
            onClick={() => onOpenCustomize(product)}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white p-3 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer"
        >
            {/* Top Bar inside card: Badge & Favorite button */}
            <div className="flex items-center justify-between mb-1 z-10">
                {product.badge ? (
                    <span
                        className={`rounded-md px-1.5 py-0.5 text-[9px] font-black tracking-wider uppercase ${getBadgeStyle(
                            product.badge,
                        )}`}
                    >
                        {product.badge}
                    </span>
                ) : (
                    <span />
                )}

                <button
                    onClick={handleToggleFavorite}
                    className="rounded-full p-1 text-gray-300 hover:text-rose-500 transition"
                    title="Simpan ke Favorit"
                >
                    <Heart
                        className={`h-4 w-4 transition ${
                            isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-300 hover:text-gray-400'
                        }`}
                    />
                </button>
            </div>

            {/* Product Image */}
            <div className="relative my-2 h-28 w-full flex items-center justify-center overflow-hidden">
                <motion.img
                    whileHover={{ scale: 1.06 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-contain drop-shadow-sm"
                    loading="lazy"
                />
            </div>

            {/* Product Info */}
            <div className="mt-2">
                <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-tight group-hover:text-dawet-pandan transition">
                    {product.name}
                </h4>

                <div className="mt-2.5 flex items-center justify-between">
                    <div>
                        <span className="text-[13px] font-extrabold text-dawet-forest">
                            {formatPrice(product.base_price)}
                        </span>
                    </div>

                    {/* Round Add (+) Button */}
                    <motion.button
                        whileTap={{ scale: 0.85 }}
                        whileHover={{ scale: 1.1 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onOpenCustomize(product);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-dawet-forest text-white shadow hover:bg-dawet-pandan transition"
                    >
                        <Plus className="h-4 w-4 stroke-[2.5]" />
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
};
