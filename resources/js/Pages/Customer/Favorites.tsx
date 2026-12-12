import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Heart } from 'lucide-react';
import { CustomerLayout } from '../../Components/Customer/CustomerLayout';
import { ProductCard, ProductItem } from '../../Components/Customer/ProductCard';
import { ProductCustomizationModal } from '../../Components/Customer/ProductCustomizationModal';

interface FavoritesProps {
    favorites: ProductItem[];
}

export default function Favorites({ favorites }: FavoritesProps) {
    const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);

    return (
        <CustomerLayout showBottomNav={true}>
            <Head title="Minuman Favorit - YU.DAWET" />

            <div className="p-4 space-y-4">
                <div className="flex items-center space-x-3">
                    <Link href="/" className="rounded-full p-1 text-gray-600 hover:bg-gray-100">
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h1 className="text-base font-extrabold text-gray-900">Menu Favorit Saya</h1>
                </div>

                {favorites.length === 0 ? (
                    <div className="rounded-3xl bg-white p-8 text-center shadow-sm border border-gray-100 mt-6">
                        <Heart className="mx-auto h-12 w-12 text-rose-200 mb-3" />
                        <h3 className="text-sm font-bold text-gray-700">Belum ada menu favorit</h3>
                        <p className="mt-1 text-xs text-gray-400">
                            Tekan ikon hati pada produk yang kamu sukai untuk menyimpannya di sini.
                        </p>
                        <Link
                            href="/"
                            className="mt-4 inline-block rounded-xl bg-dawet-forest px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-dawet-pandan"
                        >
                            Jelajahi Menu
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {favorites.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onOpenCustomize={setSelectedProduct}
                            />
                        ))}
                    </div>
                )}
            </div>

            <ProductCustomizationModal
                isOpen={!!selectedProduct}
                onClose={() => setSelectedProduct(null)}
                product={selectedProduct}
            />
        </CustomerLayout>
    );
}
