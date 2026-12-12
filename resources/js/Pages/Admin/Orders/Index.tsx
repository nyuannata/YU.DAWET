import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Search, ChevronDown, ShoppingBag } from 'lucide-react';
import { useState, FormEvent } from 'react';

interface User {
    name: string;
    email: string;
}

interface Outlet {
    name: string;
}

interface Payment {
    payment_status: string;
    payment_method: string;
    amount: number;
}

interface Order {
    id: number;
    order_code: string;
    status: string;
    order_type: string;
    customer_name: string | null;
    total_amount: number;
    created_at: string;
    user: User | null;
    driver: User | null;
    outlet: Outlet;
    payment: Payment | null;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    meta: { current_page: number; last_page: number; total: number };
}

interface Props {
    orders: Paginated<Order>;
    filters: { status?: string; search?: string };
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending:     { label: 'Menunggu',     color: 'text-yellow-700', bg: 'bg-yellow-100' },
    confirmed:   { label: 'Dikonfirmasi', color: 'text-blue-700',   bg: 'bg-blue-100' },
    preparing:   { label: 'Diproses',     color: 'text-indigo-700', bg: 'bg-indigo-100' },
    ready:       { label: 'Siap Ambil',   color: 'text-teal-700',   bg: 'bg-teal-100' },
    on_delivery: { label: 'Dikirim',      color: 'text-orange-700', bg: 'bg-orange-100' },
    completed:   { label: 'Selesai',      color: 'text-green-700',  bg: 'bg-green-100' },
    cancelled:   { label: 'Dibatalkan',   color: 'text-red-700',    bg: 'bg-red-100' },
};

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export default function OrderIndex({ orders, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const handleFilter = (e: FormEvent) => {
        e.preventDefault();
        router.get('/admin/orders', { search, status }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout title="Manajemen Pesanan">
            <Head title="Pesanan — Admin YU.DAWET" />

            {/* Filter bar */}
            <form onSubmit={handleFilter} className="mb-5 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari kode atau nama pelanggan..."
                        className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-dawet-pandan focus:outline-none"
                    />
                </div>
                <div className="relative">
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-lg border border-gray-200 py-2 pl-3 pr-8 text-sm focus:border-dawet-pandan focus:outline-none appearance-none"
                    >
                        <option value="">Semua Status</option>
                        {Object.entries(statusConfig).map(([key, cfg]) => (
                            <option key={key} value={key}>{cfg.label}</option>
                        ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                <button
                    type="submit"
                    className="rounded-lg bg-dawet-forest px-4 py-2 text-sm font-medium text-white hover:bg-dawet-pandan transition-colors"
                >
                    Filter
                </button>
            </form>

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Kode</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Pelanggan / Driver</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Outlet</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Total</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Waktu</th>
                                <th className="px-5 py-3 text-right font-semibold text-gray-600">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {orders.data.map((order) => {
                                const status = statusConfig[order.status] ?? { label: order.status, color: 'text-gray-700', bg: 'bg-gray-100' };
                                return (
                                    <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                                        <td className="px-5 py-3 font-mono text-xs text-gray-900">#{order.order_code}</td>
                                        <td className="px-5 py-3">
                                            <p className="font-medium text-gray-900">
                                                {order.customer_name ?? order.user?.name ?? 'Pelanggan'}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {order.driver ? `Driver: ${order.driver.name}` : (order.user?.email ?? '')}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3 text-gray-600 text-xs">{order.outlet?.name ?? '-'}</td>
                                        <td className="px-5 py-3">
                                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${status.bg} ${status.color}`}>
                                                {status.label}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 font-semibold text-gray-900">{formatRupiah(order.total_amount)}</td>
                                        <td className="px-5 py-3 text-xs text-gray-400">{order.created_at}</td>
                                        <td className="px-5 py-3 text-right">
                                            <Link
                                                href={`/admin/orders/${order.id}`}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                            >
                                                <Eye size={12} />
                                                Detail
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                            {orders.data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-gray-400">
                                        <ShoppingBag size={40} className="mx-auto mb-2 opacity-30" />
                                        <p>Tidak ada pesanan</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {orders.links && orders.links.length > 3 && (
                    <div className="flex items-center justify-center gap-1 border-t px-5 py-3">
                        {orders.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url ?? '#'}
                                preserveScroll
                                className={`min-w-[2rem] rounded-lg px-3 py-1.5 text-center text-xs font-medium transition-colors ${
                                    link.active
                                        ? 'bg-dawet-forest text-white'
                                        : link.url
                                        ? 'text-gray-600 hover:bg-gray-100'
                                        : 'cursor-not-allowed text-gray-300'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
