import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock, PackageCheck, ShoppingBag } from 'lucide-react';
import { CustomerLayout } from '../../Components/Customer/CustomerLayout';

interface OrderSummaryItem {
    id: number;
    order_code: string;
    customer_name?: string | null;
    status: string;
    total_amount: number;
    created_at: string;
    outlet?: {
        name: string;
    };
    items?: {
        product_name_snapshot: string;
        quantity: number;
    }[];
}

interface OrderHistoryProps {
    orders: OrderSummaryItem[];
    isDriver?: boolean;
    totalDriverSales?: number;
}

export default function OrderHistory({
    orders,
    isDriver = false,
    totalDriverSales = 0,
}: OrderHistoryProps) {
    const formatPrice = (val: number) => {
        return 'Rp' + val.toLocaleString('id-ID');
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-emerald-100 text-emerald-800';
            case 'preparing':
                return 'bg-amber-100 text-amber-800';
            case 'ready_for_pickup':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <CustomerLayout showBottomNav={true}>
            <Head title={isDriver ? 'Riwayat Penjualan Driver - YU.DAWET' : 'Riwayat Pesanan - YU.DAWET'} />

            <div className="p-4 space-y-4">
                <div className="flex items-center space-x-3">
                    <Link href="/" className="rounded-full p-1 text-gray-600 hover:bg-gray-100">
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h1 className="text-base font-extrabold text-gray-900">
                        {isDriver ? 'Riwayat Penjualan Driver' : 'Riwayat Pesanan'}
                    </h1>
                </div>

                {isDriver && (
                    <div className="rounded-2xl bg-gradient-to-r from-dawet-forest to-dawet-pandan p-4 text-white shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[11px] text-white/80">Total Penjualan Selesai</p>
                            <p className="text-lg font-extrabold">{formatPrice(totalDriverSales)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[11px] text-white/80">Transaksi</p>
                            <p className="text-base font-bold">{orders.length}</p>
                        </div>
                    </div>
                )}

                {orders.length === 0 ? (
                    <div className="rounded-3xl bg-white p-8 text-center shadow-sm border border-gray-100 mt-6">
                        <ShoppingBag className="mx-auto h-12 w-12 text-gray-200 mb-3" />
                        <h3 className="text-sm font-bold text-gray-700">Belum ada riwayat pesanan</h3>
                        <p className="mt-1 text-xs text-gray-400">
                            Nikmati kesegaran racikan dawet otentik hari ini!
                        </p>
                        <Link
                            href="/"
                            className="mt-4 inline-block rounded-xl bg-dawet-forest px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-dawet-pandan"
                        >
                            Pesan Sekarang
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {orders.map((ord) => (
                            <Link
                                key={ord.id}
                                href={`/orders/${ord.order_code}/tracking`}
                                className="block rounded-2xl bg-white p-4 shadow-sm border border-gray-100 hover:shadow-md transition"
                            >
                                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 text-xs">
                                    <span className="font-extrabold text-dawet-forest">
                                        {ord.order_code}
                                    </span>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${getStatusBadge(
                                            ord.status,
                                        )}`}
                                    >
                                        {ord.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <div className="py-2.5 space-y-1 text-xs">
                                    <p className="font-bold text-gray-900">
                                        {isDriver
                                            ? `Pembeli: ${ord.customer_name || 'Pelanggan Langsung'}`
                                            : (ord.outlet?.name || 'Outlet YU.DAWET')}
                                    </p>
                                    <p className="text-[11px] text-gray-500">
                                        {ord.items && ord.items.length > 0
                                            ? ord.items.map((i) => `${i.product_name_snapshot} (${i.quantity}x)`).join(', ')
                                            : 'Menu minuman'}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-xs">
                                    <span className="text-gray-400 text-[11px]">
                                        {new Date(ord.created_at).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                        })}
                                    </span>
                                    <span className="font-black text-sm text-gray-900">
                                        {formatPrice(ord.total_amount)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </CustomerLayout>
    );
}
