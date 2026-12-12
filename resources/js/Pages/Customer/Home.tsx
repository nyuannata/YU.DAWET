import React, { useState, useMemo } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { CustomerLayout } from '../../Components/Customer/CustomerLayout';
import { OutletSelector } from '../../Components/Customer/OutletSelector';
import { OutletItem } from '../../Components/Customer/OutletModal';
import { PromoCarousel, PromoItem } from '../../Components/Customer/PromoCarousel';
import { SearchBar } from '../../Components/Customer/SearchBar';
import { CategoryPills, CategoryItem } from '../../Components/Customer/CategoryPills';
import { ProductCard, ProductItem } from '../../Components/Customer/ProductCard';
import { ProductCustomizationModal } from '../../Components/Customer/ProductCustomizationModal';
import { Coffee, QrCode, Store } from 'lucide-react';
import { PageProps } from '@/types';

interface HomeProps {
    outlets: OutletItem[];
    selectedOutlet: OutletItem | null;
    categories: CategoryItem[];
    products: ProductItem[];
    promos: PromoItem[];
}

export default function Home({
    outlets,
    selectedOutlet,
    categories,
    products,
    promos,
}: HomeProps) {
    const { auth } = usePage<PageProps>().props;
    const isDriver = auth?.user?.role === 'driver';

    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('semua');
    const [selectedProductForCustomize, setSelectedProductForCustomize] = useState<ProductItem | null>(null);

    // Filter products based on search query and active category
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch =
                product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                product.description.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesCategory =
                activeCategory === 'semua' || product.category_slug === activeCategory;

            return matchesSearch && matchesCategory;
        });
    }, [products, searchQuery, activeCategory]);

    return (
        <CustomerLayout>
            <Head title={isDriver ? 'Kasir Driver POS - YU.DAWET' : 'Pesan Dawet Online - YU.DAWET'} />

            {isDriver ? (
                <div className="mx-4 mt-3 rounded-2xl bg-gradient-to-r from-dawet-forest to-dawet-pandan p-4 text-white shadow-md">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                                <Store className="h-5 w-5 text-dawet-mint" />
                            </div>
                            <div>
                                <p className="text-xs font-extrabold tracking-wide">MODE KASIR DRIVER</p>
                                <p className="text-[11px] text-white/80">
                                    {auth.user?.name} · {auth.user?.driver_code ?? 'DRV'}
                                </p>
                            </div>
                        </div>
                        <QrCode className="h-6 w-6 text-dawet-mint/90" />
                    </div>
                    <p className="mt-2.5 text-[11px] text-white/85">
                        Tunjukkan menu ke pembeli → pilih varian & topping → tekan Checkout untuk menampilkan QRIS Dynamic.
                    </p>
                </div>
            ) : (
                <>
                    {/* Outlet Selector Card */}
                    <OutletSelector
                        outlets={outlets}
                        selectedOutlet={selectedOutlet}
                    />

                    {/* Promotional Banner Carousel */}
                    <PromoCarousel promos={promos} />
                </>
            )}

            {/* Search Bar */}
            <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Cari menu YU.DAWET..."
            />

            {/* Category Filter Pills */}
            <CategoryPills
                categories={categories}
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
            />

            {/* Product Catalog Grid (2 Kolom Mobile-First) */}
            <div className="mx-4 mt-4">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xs font-black uppercase tracking-wider text-gray-800">
                        {activeCategory === 'semua' ? 'Semua Menu Minuman' : activeCategory.replace('-', ' ')}
                    </h2>
                    <span className="text-[11px] font-semibold text-gray-400">
                        {filteredProducts.length} Produk
                    </span>
                </div>

                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onOpenCustomize={setSelectedProductForCustomize}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
                        <Coffee className="mx-auto h-10 w-10 text-gray-300 mb-2" />
                        <h4 className="text-sm font-bold text-gray-700">Menu tidak ditemukan</h4>
                        <p className="mt-1 text-xs text-gray-400">
                            Coba kata kunci pencarian lain atau pilih kategori Semua.
                        </p>
                    </div>
                )}
            </div>

            {/* Product Customization Modal / Bottom Sheet */}
            <ProductCustomizationModal
                isOpen={!!selectedProductForCustomize}
                onClose={() => setSelectedProductForCustomize(null)}
                product={selectedProductForCustomize}
            />
        </CustomerLayout>
    );
}
