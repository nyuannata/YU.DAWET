import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ChevronDown, ExternalLink, MapPin } from 'lucide-react';
import { FormEvent } from 'react';

interface User {
    name: string;
    email: string;
    phone: string | null;
    driver_code?: string | null;
}

interface Outlet {
    name: string;
    address: string;
}

interface Payment {
    payment_status: string;
    payment_method: string;
    amount: number;
}

interface OrderItemTopping {
    topping_name_snapshot: string;
    topping_price_snapshot: number;
}

interface OrderItem {
    id: number;
    quantity: number;
    product_name_snapshot: string;
    variant_name_snapshot: string | null;
    unit_price_snapshot: number;
    item_subtotal: number;
    sugar_level: string;
    ice_level: string;
    item_notes: string | null;
    toppings: OrderItemTopping[];
}

interface Order {
    id: number;
    order_code: string;
    status: string;
    order_type: string;
    customer_name: string | null;
    total_amount: number;
    delivery_fee: number;
    customer_notes: string | null;
    delivery_address_snapshot: string | null;
    driver_latitude: number | null;
    driver_longitude: number | null;
    created_at: string;
    user: User | null;
    driver: User | null;
    outlet: Outlet;
    payment: Payment | null;
    items: OrderItem[];
}

interface Props {
    order: Order;
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending:          { label: 'Menunggu Bayar', color: 'text-yellow-700', bg: 'bg-yellow-100' },
    confirmed:        { label: 'Dikonfirmasi',   color: 'text-blue-700',   bg: 'bg-blue-100' },
    preparing:        { label: 'Diproses',       color: 'text-indigo-700', bg: 'bg-indigo-100' },
    ready_for_pickup: { label: 'Siap Ambil',     color: 'text-teal-700',   bg: 'bg-teal-100' },
    on_delivery:      { label: 'Dikirim',        color: 'text-orange-700', bg: 'bg-orange-100' },
    completed:        { label: 'Selesai',        color: 'text-green-700',  bg: 'bg-green-100' },
    cancelled:        { label: 'Dibatalkan',     color: 'text-red-700',    bg: 'bg-red-100' },
};

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export default function OrderShow({ order }: Props) {
    const { data, setData, patch, processing } = useForm({ status: order.status });

    const handleUpdateStatus = (e: FormEvent) => {
        e.preventDefault();
        patch(`/admin/orders/${order.id}/status`);
    };

    const currentStatus = statusConfig[order.status] ?? { label: order.status, color: 'text-gray-700', bg: 'bg-gray-100' };

    return (
        <AdminLayout title={`Pesanan #${order.order_code}`}>
            <Head title={`Pesanan #${order.order_code} — Admin YU.DAWET`} />

            <div className="mb-5 flex items-center justify-between">
                <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900">
                    <ArrowLeft size={15} />
                    Kembali ke daftar pesanan
                </Link>
                <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${currentStatus.bg} ${currentStatus.color}`}>
                    {currentStatus.label}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Order items */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-4 font-semibold text-gray-900">Item Pesanan</h2>
                        <div className="space-y-3">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex items-start gap-3 rounded-lg bg-gray-50 p-3">
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900">{item.product_name_snapshot}</p>
                                        {item.variant_name_snapshot && (
                                            <p className="text-xs text-gray-500">Ukuran: {item.variant_name_snapshot}</p>
                                        )}
                                        <p className="text-xs text-gray-500">Gula: {item.sugar_level} · Es: {item.ice_level}</p>
                                        {item.toppings.length > 0 && (
                                            <p className="text-xs text-gray-500">
                                                Topping: {item.toppings.map((t) => t.topping_name_snapshot).join(', ')}
                                            </p>
                                        )}
                                        {item.item_notes && <p className="text-xs text-dawet-pandan mt-0.5">Catatan: {item.item_notes}</p>}
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-sm font-semibold text-gray-900">{formatRupiah(item.item_subtotal)}</p>
                                        <p className="text-xs text-gray-400">{item.quantity}x {formatRupiah(item.unit_price_snapshot)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 border-t pt-4 space-y-1.5">
                            <div className="flex justify-between text-sm text-gray-600">
                                <span>Subtotal</span>
                                <span>{formatRupiah(order.total_amount - order.delivery_fee)}</span>
                            </div>
                            {order.delivery_fee > 0 && (
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Ongkos Kirim</span>
                                    <span>{formatRupiah(order.delivery_fee)}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-semibold text-gray-900 border-t pt-1.5">
                                <span>Total</span>
                                <span>{formatRupiah(order.total_amount)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar info */}
                <div className="space-y-5">
                    {/* Update status */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-4 font-semibold text-gray-900">Update Status</h2>
                        <form onSubmit={handleUpdateStatus} className="space-y-3">
                            <div className="relative">
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full rounded-lg border border-gray-200 py-2 pl-3 pr-8 text-sm focus:border-dawet-pandan focus:outline-none appearance-none"
                                >
                                    {Object.entries(statusConfig).map(([key, cfg]) => (
                                        <option key={key} value={key}>{cfg.label}</option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                            </div>
                            <button
                                type="submit"
                                disabled={processing || data.status === order.status}
                                className="w-full rounded-lg bg-dawet-forest py-2 text-sm font-medium text-white hover:bg-dawet-pandan transition-colors disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Status'}
                            </button>
                        </form>
                    </div>

                    {/* Driver & GPS Transaction Location */}
                    {order.driver && (
                        <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                            <h2 className="mb-3 font-semibold text-gray-900">Driver & Lokasi Transaksi</h2>
                            <div className="space-y-1.5 text-sm text-gray-600">
                                <p className="font-medium text-gray-900">{order.driver.name}</p>
                                {order.driver.driver_code && (
                                    <p className="text-xs font-mono text-gray-500">{order.driver.driver_code}</p>
                                )}
                                {order.driver.phone && <p className="text-xs">{order.driver.phone}</p>}
                                {order.driver_latitude !== null && order.driver_longitude !== null && (
                                    <div className="pt-2">
                                        <p className="flex items-center gap-1 text-xs text-gray-500">
                                            <MapPin size={12} className="text-dawet-pandan" />
                                            <span>
                                                {order.driver_latitude.toFixed(5)}, {order.driver_longitude.toFixed(5)}
                                            </span>
                                        </p>
                                        <a
                                            href={`https://www.google.com/maps?q=${order.driver_latitude},${order.driver_longitude}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-dawet-pandan hover:underline"
                                        >
                                            <ExternalLink size={12} />
                                            Lihat Lokasi di Google Maps
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Customer info */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-3 font-semibold text-gray-900">Pelanggan</h2>
                        <div className="space-y-1 text-sm text-gray-600">
                            <p className="font-medium text-gray-900">
                                {order.customer_name ?? order.user?.name ?? 'Pelanggan Langsung'}
                            </p>
                            {order.user?.email && <p>{order.user.email}</p>}
                            {order.user?.phone && <p>{order.user.phone}</p>}
                        </div>
                    </div>

                    {/* Payment */}
                    {order.payment && (
                        <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                            <h2 className="mb-3 font-semibold text-gray-900">Pembayaran</h2>
                            <div className="space-y-1 text-sm text-gray-600">
                                <div className="flex justify-between">
                                    <span>Metode</span>
                                    <span className="font-medium text-gray-900 uppercase">{order.payment.payment_method}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Status</span>
                                    <span className={`font-medium ${order.payment.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                                        {order.payment.payment_status === 'paid' ? 'Lunas' : 'Menunggu Bayar'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
