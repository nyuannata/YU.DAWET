import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ChevronRight,
    Clock,
    CreditCard,
    MapPin,
    QrCode,
    Receipt,
    ShieldCheck,
    Store,
    Tag,
    Truck,
} from 'lucide-react';
import { CustomerLayout } from '../../Components/Customer/CustomerLayout';
import { OutletItem } from '../../Components/Customer/OutletModal';
import { useCart } from '../../context/CartContext';
import { useDriverGps } from '../../context/DriverGpsContext';

interface VoucherItem {
    id: number;
    code: string;
    title: string;
    description: string;
    discount_type: 'percentage' | 'fixed';
    discount_amount: number;
    max_discount: number | null;
    min_order: number;
}

interface AddressItem {
    id: number;
    label: string;
    recipient_name: string;
    phone: string;
    full_address: string;
    is_default: boolean;
}

interface CheckoutProps {
    selectedOutlet: OutletItem;
    outlets: OutletItem[];
    addresses: AddressItem[];
    vouchers: VoucherItem[];
}

export default function Checkout(props: CheckoutProps) {
    return (
        <CustomerLayout showBottomNav={false} showHeader={false}>
            <Head title="Checkout Pesanan - YU.DAWET" />
            <CheckoutContent {...props} />
        </CustomerLayout>
    );
}

function CheckoutContent({
    selectedOutlet,
    addresses,
    vouchers,
}: CheckoutProps) {
    const { cart, subtotal, clearCart } = useCart();
    const { isDriver, latitude, longitude, gpsStatus, requestGps } = useDriverGps();

    const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('pickup');
    const [recipientName, setRecipientName] = useState('Pelanggan Langsung');
    const [recipientPhone, setRecipientPhone] = useState('081234567890');
    const [deliveryAddress, setDeliveryAddress] = useState(
        addresses.length > 0 ? addresses[0].full_address : 'Jl. Merdeka No. 10, Bandung',
    );
    const [customerNotes, setCustomerNotes] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<string>('qris');
    const [voucherCodeInput, setVoucherCodeInput] = useState('');
    const [appliedVoucher, setAppliedVoucher] = useState<VoucherItem | null>(null);
    const [voucherError, setVoucherError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const deliveryFee = orderType === 'delivery' ? 12000 : 0;

    // Calculate discount
    let discountAmount = 0;
    if (appliedVoucher) {
        if (subtotal >= appliedVoucher.min_order) {
            if (appliedVoucher.discount_type === 'percentage') {
                const calc = (subtotal * appliedVoucher.discount_amount) / 100;
                discountAmount = appliedVoucher.max_discount
                    ? Math.min(calc, appliedVoucher.max_discount)
                    : calc;
            } else {
                discountAmount = Math.min(appliedVoucher.discount_amount, subtotal);
            }
        }
    }

    const finalTotal = Math.max(0, subtotal + deliveryFee - discountAmount);

    const formatPrice = (val: number) => {
        return 'Rp' + val.toLocaleString('id-ID');
    };

    const handleApplyVoucher = (codeToApply?: string) => {
        const targetCode = (codeToApply || voucherCodeInput).trim().toUpperCase();
        setVoucherError('');

        const found = vouchers.find((v) => v.code === targetCode);
        if (!found) {
            setVoucherError('Kode voucher tidak valid');
            return;
        }

        if (subtotal < found.min_order) {
            setVoucherError(
                `Minimal transaksi untuk voucher ini adalah ${formatPrice(found.min_order)}`,
            );
            return;
        }

        setAppliedVoucher(found);
        setVoucherCodeInput(found.code);
    };

    const handleRemoveVoucher = () => {
        setAppliedVoucher(null);
        setVoucherCodeInput('');
        setVoucherError('');
    };

    const handleSubmitOrder = () => {
        if (cart.length === 0) {
            alert('Keranjang belanja kosong');
            return;
        }

        if (isDriver && (latitude === null || longitude === null)) {
            alert('GPS wajib diaktifkan pada perangkat driver sebelum melakukan checkout!');
            requestGps();
            return;
        }

        if (orderType === 'delivery' && !deliveryAddress.trim()) {
            alert('Silakan masukkan alamat pengiriman');
            return;
        }

        setIsSubmitting(true);

        const payload = {
            outlet_id: selectedOutlet.id,
            order_type: orderType,
            delivery_address: orderType === 'delivery' ? deliveryAddress : null,
            recipient_name: recipientName,
            recipient_phone: recipientPhone,
            driver_latitude: latitude,
            driver_longitude: longitude,
            voucher_code: appliedVoucher?.code || null,
            payment_method: paymentMethod,
            customer_notes: customerNotes,
            items: cart.map((item) => ({
                product_id: item.productId,
                variant_id: item.variantId || null,
                quantity: item.quantity,
                sugar_level: item.sugarLevel,
                ice_level: item.iceLevel,
                toppings: item.toppings.map((t) => t.id),
                notes: item.notes || null,
            })),
        };

        router.post('/checkout', payload, {
            onSuccess: () => {
                clearCart();
            },
            onError: (errors) => {
                setIsSubmitting(false);
                alert('Terjadi kesalahan saat memproses pesanan: ' + Object.values(errors).join(', '));
            },
        });
    };

    return (
        <>
            {/* Top Bar */}
            <div className="sticky top-0 z-30 flex items-center justify-between bg-dawet-forest px-4 py-3.5 text-white shadow-md">
                <div className="flex items-center space-x-3">
                    <Link
                        href="/"
                        className="rounded-full p-1 text-white hover:bg-white/10"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h1 className="text-base font-extrabold tracking-wide">Konfirmasi Pesanan</h1>
                </div>
                <div className="flex items-center space-x-1 text-xs text-dawet-mint">
                    <ShieldCheck className="h-4 w-4" />
                    <span className="font-semibold">Aman</span>
                </div>
            </div>

            <div className="p-4 space-y-4">
                {/* 1. Fulfillment Type Switcher (Pickup vs Delivery) */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-sm border border-gray-100">
                    <button
                        type="button"
                        onClick={() => setOrderType('pickup')}
                        className={`flex items-center justify-center space-x-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                            orderType === 'pickup'
                                ? 'bg-dawet-forest text-white shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Store className="h-4 w-4" />
                        <span>Pickup (Ambil Sendiri)</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setOrderType('delivery')}
                        className={`flex items-center justify-center space-x-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                            orderType === 'delivery'
                                ? 'bg-dawet-forest text-white shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Truck className="h-4 w-4" />
                        <span>Delivery (Antar)</span>
                    </button>
                </div>

                {/* 2. Outlet Information */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-gray-500 uppercase tracking-wide flex items-center space-x-1">
                            <Store className="h-3.5 w-3.5 text-dawet-pandan" />
                            <span>Outlet Penyiapan</span>
                        </span>
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Buka Sekarang
                        </span>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">{selectedOutlet.name}</h3>
                        <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">
                            {selectedOutlet.address}
                        </p>
                    </div>
                    <div className="flex items-center space-x-3 text-[11px] text-gray-600 pt-1 border-t border-gray-100">
                        <span className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-dawet-pandan" />
                            <span>Estimasi Siap: 15-20 Menit</span>
                        </span>
                    </div>
                </div>

                {/* 3. Delivery Address Form (If Delivery selected) */}
                {orderType === 'delivery' && (
                    <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-gray-500 uppercase tracking-wide flex items-center space-x-1">
                                <MapPin className="h-3.5 w-3.5 text-rose-500" />
                                <span>Alamat Pengiriman</span>
                            </span>
                        </div>

                        <div>
                            <label className="text-[11px] font-semibold text-gray-600">Alamat Lengkap</label>
                            <textarea
                                rows={2}
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                placeholder="Tuliskan nama jalan, nomor rumah, patokan..."
                                className="mt-1 w-full text-xs rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                            />
                        </div>
                    </div>
                )}

                {/* 4. Customer Contact */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                        Informasi Pemesan
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[11px] font-semibold text-gray-600">Nama Penerima</label>
                            <input
                                type="text"
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                className="mt-1 w-full text-xs rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                            />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-gray-600">No. WhatsApp</label>
                            <input
                                type="tel"
                                value={recipientPhone}
                                onChange={(e) => setRecipientPhone(e.target.value)}
                                className="mt-1 w-full text-xs rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                            />
                        </div>
                    </div>
                </div>

                {/* 5. Order Summary (Items List) */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center space-x-1">
                            <Receipt className="h-3.5 w-3.5 text-dawet-pandan" />
                            <span>Rincian Menu ({cart.length} Item)</span>
                        </span>
                        <Link href="/" className="text-xs font-bold text-dawet-pandan hover:underline">
                            + Tambah Menu
                        </Link>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {cart.map((item) => (
                            <div key={item.id} className="py-2.5 flex items-start space-x-3">
                                <img
                                    src={item.productImage}
                                    alt={item.productName}
                                    className="h-12 w-12 flex-shrink-0 rounded-xl bg-dawet-cream/50 object-contain p-0.5 border border-gray-100"
                                />
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-xs font-bold text-gray-900 truncate">
                                        {item.productName}
                                    </h4>
                                    <p className="text-[10px] text-gray-500">
                                        {item.variantName} • {item.sugarLevel.split(' ')[0]} Gula • {item.iceLevel}
                                    </p>
                                    {item.toppings.length > 0 && (
                                        <p className="text-[10px] text-emerald-700">
                                            +{item.toppings.map((t) => t.name).join(', ')}
                                        </p>
                                    )}
                                    <div className="mt-1 flex items-center justify-between">
                                        <span className="text-[11px] font-semibold text-gray-600">
                                            {item.quantity}x @ {formatPrice(item.unitPrice)}
                                        </span>
                                        <span className="text-xs font-extrabold text-dawet-forest">
                                            {formatPrice(item.totalPrice)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Catatan untuk Pesanan */}
                    <div className="pt-2 border-t border-gray-100">
                        <input
                            type="text"
                            placeholder="Catatan untuk seluruh pesanan (opsional)..."
                            value={customerNotes}
                            onChange={(e) => setCustomerNotes(e.target.value)}
                            className="w-full text-xs rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                        />
                    </div>
                </div>

                {/* 6. Voucher Promo Section */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center space-x-1">
                        <Tag className="h-3.5 w-3.5 text-amber-500" />
                        <span>Kupon & Diskon Promo</span>
                    </span>

                    {appliedVoucher ? (
                        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                            <div>
                                <div className="flex items-center space-x-1.5">
                                    <span className="font-extrabold text-xs text-emerald-800">
                                        {appliedVoucher.code}
                                    </span>
                                    <span className="rounded bg-emerald-200/60 px-1.5 py-0.2 text-[9px] font-bold text-emerald-800">
                                        Tersedia
                                    </span>
                                </div>
                                <p className="text-[11px] text-emerald-700 mt-0.5">
                                    Hemat {formatPrice(discountAmount)}
                                </p>
                            </div>
                            <button
                                onClick={handleRemoveVoucher}
                                className="text-xs font-bold text-rose-500 hover:underline"
                            >
                                Hapus
                            </button>
                        </div>
                    ) : (
                        <div className="flex space-x-2">
                            <input
                                type="text"
                                placeholder="Masukkan kode promo (misal: DAWETENAK)"
                                value={voucherCodeInput}
                                onChange={(e) => setVoucherCodeInput(e.target.value)}
                                className="flex-1 text-xs uppercase rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-dawet-pandan focus:ring-dawet-pandan"
                            />
                            <button
                                type="button"
                                onClick={() => handleApplyVoucher()}
                                className="rounded-xl bg-dawet-forest px-4 text-xs font-bold text-white hover:bg-dawet-pandan"
                            >
                                Terapkan
                            </button>
                        </div>
                    )}

                    {voucherError && (
                        <p className="text-[11px] text-rose-500 font-medium">{voucherError}</p>
                    )}

                    {/* Quick Voucher Chips */}
                    {!appliedVoucher && vouchers.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                            <p className="text-[10px] text-gray-400">Pilih promo yang tersedia:</p>
                            <div className="flex flex-wrap gap-1.5">
                                {vouchers.map((v) => (
                                    <button
                                        key={v.id}
                                        type="button"
                                        onClick={() => handleApplyVoucher(v.code)}
                                        className="rounded-lg border border-dashed border-amber-400 bg-amber-50/60 px-2 py-1 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
                                    >
                                        🏷️ {v.code}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* 7. Payment Method */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center space-x-1">
                        <CreditCard className="h-3.5 w-3.5 text-dawet-pandan" />
                        <span>Metode Pembayaran</span>
                    </span>

                    <div className="space-y-2">
                        {/* QRIS */}
                        <div
                            onClick={() => setPaymentMethod('qris')}
                            className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                                paymentMethod === 'qris'
                                    ? 'border-dawet-pandan bg-emerald-50/70 ring-1 ring-dawet-pandan'
                                    : 'border-gray-200 bg-white hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-center space-x-2.5">
                                <div className="h-7 w-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700">
                                    <QrCode className="h-4 w-4" />
                                </div>
                                <div>
                                    <span className="font-bold text-gray-900 block">QRIS (Instant)</span>
                                    <span className="text-[10px] text-gray-500">Gopay, OVO, ShopeePay, BCA, Dana</span>
                                </div>
                            </div>
                            {paymentMethod === 'qris' && <Check className="h-4 w-4 text-dawet-pandan stroke-[3]" />}
                        </div>

                        {/* Cash on Pickup */}
                        {orderType === 'pickup' && (
                            <div
                                onClick={() => setPaymentMethod('cash_on_pickup')}
                                className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                                    paymentMethod === 'cash_on_pickup'
                                        ? 'border-dawet-pandan bg-emerald-50/70 ring-1 ring-dawet-pandan'
                                        : 'border-gray-200 bg-white hover:bg-gray-50'
                                }`}
                            >
                                <div className="flex items-center space-x-2.5">
                                    <div className="h-7 w-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700">
                                        <Store className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <span className="font-bold text-gray-900 block">Bayar di Outlet (Tunai)</span>
                                        <span className="text-[10px] text-gray-500">Bayar saat mengambil pesanan</span>
                                    </div>
                                </div>
                                {paymentMethod === 'cash_on_pickup' && (
                                    <Check className="h-4 w-4 text-dawet-pandan stroke-[3]" />
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* 8. Total Payment Breakdown */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-2 text-xs">
                    <span className="font-bold text-gray-500 uppercase tracking-wide block mb-1">
                        Ringkasan Biaya
                    </span>
                    <div className="flex justify-between text-gray-600">
                        <span>Subtotal Pesanan</span>
                        <span className="font-semibold text-gray-900">{formatPrice(subtotal)}</span>
                    </div>
                    {orderType === 'delivery' && (
                        <div className="flex justify-between text-gray-600">
                            <span>Biaya Pengiriman (Ongkir)</span>
                            <span className="font-semibold text-gray-900">{formatPrice(deliveryFee)}</span>
                        </div>
                    )}
                    {discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-600 font-semibold">
                            <span>Diskon Voucher ({appliedVoucher?.code})</span>
                            <span>-{formatPrice(discountAmount)}</span>
                        </div>
                    )}
                    <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-sm font-black text-gray-900">
                        <span>Total Pembayaran</span>
                        <span className="text-base text-dawet-forest">{formatPrice(finalTotal)}</span>
                    </div>
                </div>

                {/* Submit Order Button */}
                {isDriver && (latitude === null || longitude === null) ? (
                    <button
                        type="button"
                        onClick={requestGps}
                        className="w-full rounded-2xl bg-amber-600 py-4 px-4 text-sm font-extrabold text-white shadow-lg hover:bg-amber-700 transition flex items-center justify-center gap-2"
                    >
                        <MapPin className="h-4 w-4" />
                        <span>
                            {gpsStatus === 'checking'
                                ? 'Mencari Lokasi GPS Driver...'
                                : 'Aktifkan GPS Driver untuk Checkout'}
                        </span>
                    </button>
                ) : (
                    <button
                        type="button"
                        disabled={isSubmitting || cart.length === 0}
                        onClick={handleSubmitOrder}
                        className="w-full rounded-2xl bg-dawet-forest py-4 px-4 text-sm font-extrabold text-white shadow-lg hover:bg-dawet-pandan transition disabled:opacity-50 flex items-center justify-between"
                    >
                        <span>
                            {isSubmitting
                                ? 'Memproses Pesanan...'
                                : paymentMethod === 'qris'
                                ? 'Bayar dengan QRIS Dynamic'
                                : 'Pesan Sekarang'}
                        </span>
                        <span className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-black">
                            {formatPrice(finalTotal)}
                        </span>
                    </button>
                )}
            </div>
        </>
    );
}
