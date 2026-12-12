import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { ProductItem, ProductVariantItem, ToppingItem } from './ProductCard';
import { useCart } from '../../context/CartContext';

interface ProductCustomizationModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: ProductItem | null;
}

export const ProductCustomizationModal: React.FC<ProductCustomizationModalProps> = ({
    isOpen,
    onClose,
    product,
}) => {
    const { addToCart, setIsCartOpen } = useCart();

    const [selectedVariant, setSelectedVariant] = useState<ProductVariantItem | null>(null);
    const [selectedSugar, setSelectedSugar] = useState<string>('Normal Sugar (100%)');
    const [selectedIce, setSelectedIce] = useState<string>('Normal Ice');
    const [selectedToppings, setSelectedToppings] = useState<ToppingItem[]>([]);
    const [notes, setNotes] = useState<string>('');
    const [quantity, setQuantity] = useState<number>(1);

    useEffect(() => {
        if (product) {
            setSelectedVariant(product.variants[0] || null);
            setSelectedSugar('Normal Sugar (100%)');
            setSelectedIce('Normal Ice');
            setSelectedToppings([]);
            setNotes('');
            setQuantity(1);
        }
    }, [product]);

    if (!product) return null;

    const sugarOptions = [
        { label: '0%', value: 'No Sugar (0%)' },
        { label: '50%', value: 'Less Sugar (50%)' },
        { label: '100%', value: 'Normal Sugar (100%)' },
        { label: '120%', value: 'Extra Sugar (120%)' },
    ];

    const iceOptions = [
        { label: 'Normal', value: 'Normal Ice' },
        { label: 'Sedikit Es', value: 'Less Ice' },
        { label: 'Tanpa Es', value: 'No Ice' },
    ];

    const toggleTopping = (topping: ToppingItem) => {
        setSelectedToppings((prev) => {
            const exists = prev.some((t) => t.id === topping.id);
            if (exists) {
                return prev.filter((t) => t.id !== topping.id);
            } else {
                return [...prev, topping];
            }
        });
    };

    const variantPrice = selectedVariant?.additional_price || 0;
    const toppingsTotal = selectedToppings.reduce((acc, t) => acc + t.price, 0);
    const singleItemPrice = product.base_price + variantPrice + toppingsTotal;
    const finalTotalPrice = singleItemPrice * quantity;

    const handleAddToCart = () => {
        addToCart({
            productId: product.id,
            productName: product.name,
            productImage: product.image_url,
            variantId: selectedVariant?.id,
            variantName: selectedVariant?.name || 'Regular',
            variantPrice: variantPrice,
            basePrice: product.base_price,
            sugarLevel: selectedSugar,
            iceLevel: selectedIce,
            toppings: selectedToppings,
            quantity: quantity,
            notes: notes.trim() || undefined,
        });

        onClose();
        setIsCartOpen(true);
    };

    const formatPrice = (val: number) => {
        return 'Rp' + val.toLocaleString('id-ID');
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

                    {/* Bottom Sheet / Modal */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 26, stiffness: 280 }}
                        className="relative z-10 w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl max-h-[90vh] flex flex-col"
                    >
                        {/* Header Bar */}
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <span className="text-sm font-bold text-gray-900">Kustomisasi Minuman</span>
                            <button
                                onClick={onClose}
                                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="overflow-y-auto p-4 space-y-5 flex-1 pr-2">
                            {/* Product Header */}
                            <div className="flex space-x-3.5 items-start">
                                <div className="h-20 w-20 flex-shrink-0 rounded-2xl bg-dawet-cream/60 p-1 flex items-center justify-center border border-gray-100">
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="h-full w-full object-contain"
                                    />
                                </div>
                                <div className="flex-1">
                                    {product.badge && (
                                        <span className="inline-block rounded bg-dawet-pandan px-1.5 py-0.5 text-[9px] font-bold text-white mb-1">
                                            {product.badge}
                                        </span>
                                    )}
                                    <h3 className="text-base font-extrabold text-gray-900 leading-tight">
                                        {product.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500 leading-relaxed line-clamp-2">
                                        {product.description}
                                    </p>
                                    <div className="mt-1 text-sm font-black text-dawet-forest">
                                        {formatPrice(product.base_price)}
                                    </div>
                                </div>
                            </div>

                            {/* Pilihan Ukuran (Size) */}
                            {product.variants.length > 0 && (
                                <div className="border-t border-gray-100 pt-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                                            Ukuran Cup <span className="text-rose-500">*</span>
                                        </h4>
                                        <span className="text-[10px] text-gray-400">Pilih 1</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {product.variants.map((v) => {
                                            const isSelected = selectedVariant?.id === v.id;
                                            return (
                                                <button
                                                    key={v.id}
                                                    type="button"
                                                    onClick={() => setSelectedVariant(v)}
                                                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium transition ${
                                                        isSelected
                                                            ? 'border-dawet-pandan bg-emerald-50 text-dawet-forest ring-1 ring-dawet-pandan'
                                                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <span>{v.name}</span>
                                                    <span className="text-[11px] font-bold">
                                                        {v.additional_price > 0 ? `+${formatPrice(v.additional_price)}` : 'Termasuk'}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Tingkat Gula Aren (Sweetness) */}
                            <div className="border-t border-gray-100 pt-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                                        Tingkat Gula Aren <span className="text-rose-500">*</span>
                                    </h4>
                                    <span className="text-[10px] text-gray-400">Pilih 1</span>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {sugarOptions.map((s) => {
                                        const isSelected = selectedSugar === s.value;
                                        return (
                                            <button
                                                key={s.value}
                                                type="button"
                                                onClick={() => setSelectedSugar(s.value)}
                                                className={`py-2 px-1 text-center rounded-xl border text-[11px] font-semibold transition ${
                                                    isSelected
                                                        ? 'border-dawet-pandan bg-dawet-forest text-white'
                                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                                }`}
                                            >
                                                {s.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Level Es (Ice Level) */}
                            <div className="border-t border-gray-100 pt-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                                        Level Es <span className="text-rose-500">*</span>
                                    </h4>
                                    <span className="text-[10px] text-gray-400">Pilih 1</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {iceOptions.map((ice) => {
                                        const isSelected = selectedIce === ice.value;
                                        return (
                                            <button
                                                key={ice.value}
                                                type="button"
                                                onClick={() => setSelectedIce(ice.value)}
                                                className={`py-2 px-2 text-center rounded-xl border text-xs font-medium transition ${
                                                    isSelected
                                                        ? 'border-dawet-pandan bg-emerald-50 text-dawet-forest ring-1 ring-dawet-pandan'
                                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                                }`}
                                            >
                                                {ice.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Pilihan Topping */}
                            {product.toppings.length > 0 && (
                                <div className="border-t border-gray-100 pt-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                                            Tambah Topping
                                        </h4>
                                        <span className="text-[10px] text-gray-400">Opsional</span>
                                    </div>
                                    <div className="space-y-2">
                                        {product.toppings.map((topping) => {
                                            const isSelected = selectedToppings.some((t) => t.id === topping.id);
                                            return (
                                                <div
                                                    key={topping.id}
                                                    onClick={() => toggleTopping(topping)}
                                                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                                                        isSelected
                                                            ? 'border-dawet-pandan bg-emerald-50/70 text-dawet-forest'
                                                            : 'border-gray-100 text-gray-700 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <div className="flex items-center space-x-2.5">
                                                        <div
                                                            className={`h-4 w-4 rounded flex items-center justify-center border transition ${
                                                                isSelected
                                                                    ? 'bg-dawet-pandan border-dawet-pandan text-white'
                                                                    : 'border-gray-300 bg-white'
                                                            }`}
                                                        >
                                                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                                        </div>
                                                        <span className="font-medium">{topping.name}</span>
                                                    </div>
                                                    <span className="font-semibold text-dawet-forest">
                                                        +{formatPrice(topping.price)}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Catatan untuk Barista */}
                            <div className="border-t border-gray-100 pt-3">
                                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide mb-1.5">
                                    Catatan Tambahan
                                </h4>
                                <input
                                    type="text"
                                    placeholder="Contoh: santan dipisah, kurangi es sedikit lagi..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    maxLength={150}
                                    className="w-full text-xs rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                                />
                            </div>
                        </div>

                        {/* Bottom Action Footer with Quantity & Add to Cart */}
                        <div className="p-4 border-t border-gray-100 bg-white rounded-b-3xl flex items-center space-x-3">
                            {/* Quantity Stepper */}
                            <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 p-1">
                                <button
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    disabled={quantity <= 1}
                                    className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-white disabled:opacity-30"
                                >
                                    <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-8 text-center text-xs font-extrabold text-gray-900">
                                    {quantity}
                                </span>
                                <button
                                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                                    className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-white"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            {/* Add to Cart Button with Live Price */}
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={handleAddToCart}
                                className="flex-1 rounded-xl bg-dawet-forest py-3 px-4 text-xs font-extrabold text-white shadow-md hover:bg-dawet-pandan transition flex items-center justify-between"
                            >
                                <span>Tambah ke Keranjang</span>
                                <span className="rounded bg-white/20 px-2 py-0.5 text-[11px] font-black">
                                    {formatPrice(finalTotalPrice)}
                                </span>
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
