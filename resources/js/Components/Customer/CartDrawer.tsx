import React from 'react';
import { Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const CartDrawer: React.FC = () => {
    const {
        cart,
        isCartOpen,
        setIsCartOpen,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal,
    } = useCart();

    const formatPrice = (val: number) => {
        return 'Rp' + val.toLocaleString('id-ID');
    };

    return (
        <>
            {/* Floating Cart Indicator Bar on Mobile/Desktop when items exist and drawer is closed */}
            <AnimatePresence>
                {totalItems > 0 && !isCartOpen && (
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 50, opacity: 0 }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                        className="fixed bottom-[4.5rem] left-0 right-0 z-40 px-4 max-w-md mx-auto pointer-events-none"
                    >
                        <div
                            onClick={() => setIsCartOpen(true)}
                            className="pointer-events-auto flex items-center justify-between rounded-2xl bg-dawet-forest px-4 py-3 text-white shadow-xl cursor-pointer hover:bg-dawet-forest-dark transition-all ring-2 ring-dawet-mint/30"
                        >
                            <div className="flex items-center space-x-3">
                                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                                    <ShoppingBag className="h-5 w-5 text-dawet-mint" />
                                    <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white shadow">
                                        {totalItems}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-[11px] text-white/70">Total Pesanan</p>
                                    <p className="text-sm font-extrabold text-white">
                                        {formatPrice(subtotal)}
                                    </p>
                                </div>
                            </div>

                            <button className="flex items-center space-x-1.5 rounded-xl bg-dawet-pandan px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-dawet-pandan-light">
                                <span>Lihat Keranjang</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Slide-over Drawer */}
            <AnimatePresence>
                {isCartOpen && (
                    <div className="fixed inset-0 z-50 flex justify-end">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCartOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        {/* Drawer Panel */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                            className="relative z-10 w-full max-w-md bg-white shadow-2xl flex flex-col h-full"
                        >
                            {/* Drawer Header */}
                            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                                <div className="flex items-center space-x-2">
                                    <ShoppingBag className="h-5 w-5 text-dawet-pandan" />
                                    <h3 className="font-extrabold text-base text-gray-900">
                                        Keranjang Pesanan ({totalItems})
                                    </h3>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {cart.length > 0 && (
                                        <button
                                            onClick={clearCart}
                                            className="text-[11px] text-rose-500 font-semibold hover:underline"
                                        >
                                            Kosongkan
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setIsCartOpen(false)}
                                        className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Cart Items List */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {cart.length === 0 ? (
                                    <div className="py-20 text-center text-gray-400">
                                        <ShoppingBag className="mx-auto h-12 w-12 text-gray-200 mb-3" />
                                        <p className="text-sm font-semibold text-gray-700">Keranjang masih kosong</p>
                                        <p className="text-xs text-gray-400 mt-1">Pilih menu dawet favoritmu sekarang!</p>
                                    </div>
                                ) : (
                                    cart.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-2xl border border-gray-100 bg-gray-50/60 p-3.5 space-y-2.5 transition hover:bg-gray-50"
                                        >
                                            <div className="flex space-x-3 items-start">
                                                <div className="h-14 w-14 flex-shrink-0 rounded-xl bg-white p-1 flex items-center justify-center border border-gray-100">
                                                    <img
                                                        src={item.productImage}
                                                        alt={item.productName}
                                                        className="h-full w-full object-contain"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between">
                                                        <h4 className="text-xs font-bold text-gray-900 truncate pr-2">
                                                            {item.productName}
                                                        </h4>
                                                        <button
                                                            onClick={() => removeFromCart(item.id)}
                                                            className="text-gray-300 hover:text-rose-500"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>

                                                    {/* Variant & Customization Badges */}
                                                    <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-gray-600">
                                                        <span className="rounded bg-white px-1.5 py-0.5 border border-gray-200">
                                                            {item.variantName}
                                                        </span>
                                                        <span className="rounded bg-white px-1.5 py-0.5 border border-gray-200">
                                                            {item.sugarLevel.split(' ')[0]} Gula
                                                        </span>
                                                        <span className="rounded bg-white px-1.5 py-0.5 border border-gray-200">
                                                            {item.iceLevel}
                                                        </span>
                                                    </div>

                                                    {/* Toppings list */}
                                                    {item.toppings.length > 0 && (
                                                        <p className="mt-1 text-[10px] text-emerald-700">
                                                            + {item.toppings.map((t) => t.name).join(', ')}
                                                        </p>
                                                    )}

                                                    {/* Notes */}
                                                    {item.notes && (
                                                        <p className="mt-0.5 text-[10px] text-gray-400 italic">
                                                            &quot;{item.notes}&quot;
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Quantity & Price Footer */}
                                            <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                                                <span className="text-xs font-extrabold text-dawet-forest">
                                                    {formatPrice(item.totalPrice)}
                                                </span>

                                                <div className="flex items-center rounded-lg border border-gray-200 bg-white p-0.5">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                        className="h-6 w-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="w-6 text-center text-xs font-bold text-gray-900">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                        className="h-6 w-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Drawer Footer with Checkout Button */}
                            {cart.length > 0 && (
                                <div className="p-4 border-t border-gray-100 bg-white space-y-3">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 font-medium">Subtotal Pesanan</span>
                                        <span className="text-sm font-extrabold text-gray-900">
                                            {formatPrice(subtotal)}
                                        </span>
                                    </div>

                                    <Link
                                        href="/checkout"
                                        onClick={() => setIsCartOpen(false)}
                                        className="flex w-full items-center justify-center space-x-2 rounded-xl bg-dawet-forest py-3.5 text-xs font-extrabold text-white shadow-md hover:bg-dawet-pandan transition"
                                    >
                                        <span>Lanjut ke Pembayaran</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};
