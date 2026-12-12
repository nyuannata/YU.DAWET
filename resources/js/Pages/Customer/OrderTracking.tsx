import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    Coffee,
    Home,
    MapPin,
    PackageCheck,
    Phone,
    QrCode,
    Sparkles,
    Store,
    Truck,
} from 'lucide-react';
import { CustomerLayout } from '../../Components/Customer/CustomerLayout';
import DynamicQrisCard from '../../Components/Customer/DynamicQrisCard';
import { motion } from 'motion/react';

interface OrderItemToppingData {
    id: number;
    topping_name_snapshot: string;
    topping_price_snapshot: number;
}

interface OrderItemData {
    id: number;
    product_name_snapshot: string;
    product_image_snapshot: string;
    variant_name_snapshot: string;
    unit_price_snapshot: number;
    sugar_level: string;
    ice_level: string;
    quantity: number;
    item_subtotal: number;
    toppings: OrderItemToppingData[];
}

interface OrderData {
    id: number;
    order_code: string;
    status: 'pending' | 'confirmed' | 'preparing' | 'ready_for_pickup' | 'on_delivery' | 'completed' | 'cancelled';
    order_type: 'pickup' | 'delivery';
    subtotal: number;
    delivery_fee: number;
    discount_amount: number;
    total_amount: number;
    delivery_address_snapshot: string | null;
    qris_payload?: string | null;
    created_at: string;
    outlet: {
        name: string;
        address: string;
        phone: string;
    };
    items: OrderItemData[];
    payment?: {
        payment_method: string;
        payment_status: string;
    };
}

interface OrderTrackingProps {
    order: OrderData;
    qrisConfig?: {
        merchantName: string;
        nmid: string;
    };
}

export default function OrderTracking({ order, qrisConfig }: OrderTrackingProps) {
    const [confirming, setConfirming] = useState(false);

    const handleConfirmPayment = () => {
        setConfirming(true);
        router.post(`/orders/${order.order_code}/confirm-payment`, {}, {
            onFinish: () => setConfirming(false),
        });
    };
    const formatPrice = (val: number) => {
        return 'Rp' + val.toLocaleString('id-ID');
    };

    const statusSteps = [
        {
            key: 'confirmed',
            label: 'Pesanan Diterima',
            desc: 'Outlet telah menerima pesanan Anda',
            icon: CheckCircle2,
        },
        {
            key: 'preparing',
            label: 'Sedang Diracik',
            desc: 'Barista sedang meracik dawet segar Anda',
            icon: Coffee,
        },
        {
            key: 'ready_for_pickup',
            label: order.order_type === 'pickup' ? 'Siap Diambil' : 'Siap Diantar',
            desc: order.order_type === 'pickup' ? 'Silakan tunjukkan QR/Kode di kasir' : 'Kurir bersiap mengantar pesanan',
            icon: order.order_type === 'pickup' ? PackageCheck : Truck,
        },
        {
            key: 'completed',
            label: 'Pesanan Selesai',
            desc: 'Selamat menikmati kesegaran YU.DAWET!',
            icon: Sparkles,
        },
    ];

    const getStatusIndex = (currentStatus: string) => {
        switch (currentStatus) {
            case 'pending':
                return 0;
            case 'confirmed':
                return 1;
            case 'preparing':
                return 2;
            case 'ready_for_pickup':
            case 'on_delivery':
                return 3;
            case 'completed':
                return 4;
            default:
                return 1;
        }
    };

    const currentStepIndex = getStatusIndex(order.status);

    return (
        <CustomerLayout showBottomNav={false} showHeader={false}>
            <Head title={`Status Pesanan ${order.order_code} - YU.DAWET`} />

            {/* Top Bar */}
            <div className="sticky top-0 z-30 flex items-center justify-between bg-dawet-forest px-4 py-3.5 text-white shadow-md">
                <div className="flex items-center space-x-3">
                    <Link href="/" className="rounded-full p-1 text-white hover:bg-white/10">
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-sm font-extrabold tracking-wide">Status Pesanan</h1>
                        <p className="text-[10px] text-white/70">{order.order_code}</p>
                    </div>
                </div>
                <Link
                    href="/"
                    className="flex items-center space-x-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
                >
                    <Home className="h-3.5 w-3.5" />
                    <span>Beranda</span>
                </Link>
            </div>

            <div className="p-4 space-y-4">
                {/* 0. Dynamic QRIS Payment Card (when QRIS selected) */}
                {order.qris_payload && order.payment?.payment_method === 'qris' && (
                    <div className="space-y-3">
                        <DynamicQrisCard
                            qrisPayload={order.qris_payload}
                            amount={order.total_amount}
                            merchantName={qrisConfig?.merchantName}
                            nmid={qrisConfig?.nmid}
                            orderCode={order.order_code}
                            isPaid={order.payment?.payment_status === 'paid'}
                        />

                        {order.payment?.payment_status !== 'paid' && (
                            <button
                                type="button"
                                disabled={confirming}
                                onClick={handleConfirmPayment}
                                className="w-full rounded-2xl bg-dawet-forest py-3.5 px-4 text-sm font-extrabold text-white shadow-md hover:bg-dawet-pandan transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>
                                    {confirming
                                        ? 'Mengonfirmasi...'
                                        : 'Konfirmasi Pembayaran QRIS Diterima'}
                                </span>
                            </button>
                        )}
                    </div>
                )}

                {/* 1. Status Hero Banner */}
                <motion.div
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="rounded-3xl bg-gradient-to-br from-dawet-forest to-dawet-forest-dark p-5 text-white shadow-lg text-center relative overflow-hidden"
                >
                    <div className="relative z-10 space-y-2">
                        <div className="inline-flex items-center space-x-1.5 rounded-full bg-dawet-mint/20 px-3 py-1 text-xs font-bold text-dawet-mint">
                            <Clock className="h-3.5 w-3.5" />
                            <span>
                                {order.status === 'completed'
                                    ? 'Pesanan Selesai'
                                    : 'Estimasi Pengambilan: ~15 Menit'}
                            </span>
                        </div>
                        <h2 className="text-lg font-black tracking-wide">
                            {order.status === 'ready_for_pickup'
                                ? 'Pesanan Siap Diambil!'
                                : order.status === 'preparing'
                                ? 'Dawet Sedang Diracik...'
                                : 'Pesanan Telah Dikonfirmasi'}
                        </h2>
                        <p className="text-xs text-white/80 max-w-xs mx-auto">
                            Tunjukkan kode pesanan atau scan QR di kasir outlet saat pesanan sudah siap.
                        </p>

                        {/* Order Code / QR Mockup */}
                        <div className="mt-4 mx-auto max-w-[200px] rounded-2xl bg-white p-3 text-gray-900 shadow-md">
                            <div className="flex justify-center mb-1">
                                <QrCode className="h-24 w-24 text-dawet-forest" />
                            </div>
                            <span className="text-[11px] font-bold tracking-wider text-gray-500 uppercase block">
                                KODE PENGAMBILAN
                            </span>
                            <span className="text-sm font-black text-dawet-forest tracking-widest block">
                                {order.order_code}
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* 2. Timeline Status */}
                <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100 space-y-4">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                        Proses Pemesanan
                    </h3>

                    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gray-100">
                        {statusSteps.map((step, idx) => {
                            const isCompleted = idx < currentStepIndex;
                            const isCurrent = idx === currentStepIndex - 1;
                            const StepIcon = step.icon;

                            return (
                                <div key={step.key} className="relative flex items-start space-x-3">
                                    <div
                                        className={`absolute -left-6 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition-all ${
                                            isCompleted
                                                ? 'bg-dawet-pandan text-white ring-4 ring-emerald-50'
                                                : isCurrent
                                                ? 'bg-dawet-forest text-white ring-4 ring-dawet-mint/30 animate-pulse'
                                                : 'bg-gray-200 text-gray-400'
                                        }`}
                                    >
                                        <StepIcon className="h-3.5 w-3.5" />
                                    </div>
                                    <div>
                                        <h4
                                            className={`text-xs font-bold ${
                                                isCurrent ? 'text-dawet-forest font-extrabold' : 'text-gray-900'
                                            }`}
                                        >
                                            {step.label}
                                        </h4>
                                        <p className="text-[11px] text-gray-500 mt-0.5">{step.desc}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Outlet Details */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-2 text-xs">
                    <span className="font-bold text-gray-500 uppercase tracking-wide flex items-center space-x-1">
                        <Store className="h-3.5 w-3.5 text-dawet-pandan" />
                        <span>Lokasi Outlet</span>
                    </span>
                    <h4 className="font-bold text-gray-900">{order.outlet.name}</h4>
                    <p className="text-gray-500 leading-relaxed">{order.outlet.address}</p>
                    {order.outlet.phone && (
                        <div className="flex items-center space-x-1.5 text-dawet-pandan font-semibold pt-1">
                            <Phone className="h-3.5 w-3.5" />
                            <span>{order.outlet.phone}</span>
                        </div>
                    )}
                </div>

                {/* 4. Order Items */}
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                        Menu yang Dipesan ({order.items.length})
                    </span>

                    <div className="divide-y divide-gray-100">
                        {order.items.map((item) => (
                            <div key={item.id} className="py-2.5 flex items-start space-x-3 text-xs">
                                <img
                                    src={item.product_image_snapshot || '/images/products/dawet-original.svg'}
                                    alt={item.product_name_snapshot}
                                    className="h-11 w-11 flex-shrink-0 rounded-xl bg-dawet-cream/60 p-0.5 object-contain border border-gray-100"
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <span className="font-bold text-gray-900">
                                            {item.product_name_snapshot}
                                        </span>
                                        <span className="font-extrabold text-dawet-forest">
                                            {formatPrice(item.item_subtotal)}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-500 mt-0.5">
                                        {item.variant_name_snapshot} • {item.sugar_level.split(' ')[0]} Gula • {item.ice_level}
                                    </p>
                                    {item.toppings.length > 0 && (
                                        <p className="text-[10px] text-emerald-700">
                                            +{item.toppings.map((t) => t.topping_name_snapshot).join(', ')}
                                        </p>
                                    )}
                                    <span className="text-[10px] font-semibold text-gray-400">
                                        Jumlah: {item.quantity}x
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Total Summary */}
                    <div className="border-t border-gray-100 pt-2.5 flex items-center justify-between text-xs font-black text-gray-900">
                        <span>Total Pembayaran</span>
                        <span className="text-sm text-dawet-forest">{formatPrice(order.total_amount)}</span>
                    </div>
                </div>

                {/* Back to Home Button */}
                <Link
                    href="/"
                    className="block w-full text-center rounded-2xl bg-dawet-forest py-3.5 text-xs font-extrabold text-white shadow-md hover:bg-dawet-pandan transition"
                >
                    Pesan Minuman Lainnya
                </Link>
            </div>
        </CustomerLayout>
    );
}
