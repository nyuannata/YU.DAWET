import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { ShoppingBag, Users, Package, Store, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';

interface Stats {
    totalOrders: number;
    totalRevenue: number;
    totalProducts: number;
    totalDrivers?: number;
    totalCustomers: number;
    onlineDrivers?: number;
    totalOutlets: number;
}

interface RecentOrder {
    id: number;
    code: string;
    customer: string;
    outlet: string;
    status: string;
    total: number;
    created_at: string;
}

interface SalesByDay {
    date: string;
    total: number;
}

interface Props {
    stats: Stats;
    recentOrders: RecentOrder[];
    salesByDay: SalesByDay[];
    ordersByStatus: Record<string, number>;
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending:     { label: 'Menunggu',     color: 'text-yellow-700', bg: 'bg-yellow-100' },
    confirmed:   { label: 'Dikonfirmasi', color: 'text-blue-700',   bg: 'bg-blue-100' },
    preparing:   { label: 'Diproses',     color: 'text-indigo-700', bg: 'bg-indigo-100' },
    ready:       { label: 'Siap',         color: 'text-teal-700',   bg: 'bg-teal-100' },
    on_delivery: { label: 'Dikirim',      color: 'text-orange-700', bg: 'bg-orange-100' },
    completed:   { label: 'Selesai',      color: 'text-green-700',  bg: 'bg-green-100' },
    cancelled:   { label: 'Dibatalkan',   color: 'text-red-700',    bg: 'bg-red-100' },
};

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export default function Dashboard({ stats, recentOrders, ordersByStatus }: Props) {
    const statCards = [
        {
            label: 'Total Pesanan',
            value: stats.totalOrders.toLocaleString('id-ID'),
            icon: <ShoppingBag className="text-blue-600" size={22} />,
            bg: 'bg-blue-50',
        },
        {
            label: 'Total Pendapatan',
            value: formatRupiah(stats.totalRevenue),
            icon: <TrendingUp className="text-green-600" size={22} />,
            bg: 'bg-green-50',
        },
        {
            label: 'Total Produk',
            value: stats.totalProducts.toLocaleString('id-ID'),
            icon: <Package className="text-purple-600" size={22} />,
            bg: 'bg-purple-50',
        },
        {
            label: 'Driver Aktif / Total',
            value: `${stats.onlineDrivers ?? 0} / ${stats.totalDrivers ?? 0}`,
            icon: <Users className="text-orange-600" size={22} />,
            bg: 'bg-orange-50',
        },
        {
            label: 'Total Customer',
            value: stats.totalCustomers.toLocaleString('id-ID'),
            icon: <Users className="text-dawet-forest" size={22} />,
            bg: 'bg-dawet-mint-light',
        },
    ];

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard — YU.DAWET" />

            {/* Stats cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5 mb-6">
                {statCards.map((card) => (
                    <div key={card.label} className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <div className={`mb-3 inline-flex rounded-lg p-2 ${card.bg}`}>
                            {card.icon}
                        </div>
                        <p className="text-xs text-gray-500">{card.label}</p>
                        <p className="mt-0.5 text-lg font-bold text-gray-900 leading-tight">{card.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Recent Orders */}
                <div className="lg:col-span-2 rounded-xl bg-white shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <h2 className="font-semibold text-gray-900">Pesanan Terbaru</h2>
                        <Link
                            href="/admin/orders"
                            className="text-xs font-medium text-dawet-pandan hover:text-dawet-forest"
                        >
                            Lihat semua
                        </Link>
                    </div>
                    <div className="divide-y">
                        {recentOrders.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                                <ShoppingBag size={40} className="mb-2 opacity-30" />
                                <p className="text-sm">Belum ada pesanan</p>
                            </div>
                        ) : (
                            recentOrders.map((order) => {
                                const status = statusConfig[order.status] ?? { label: order.status, color: 'text-gray-700', bg: 'bg-gray-100' };
                                return (
                                    <div key={order.id} className="flex items-center gap-4 px-5 py-3">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                #{order.code}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">{order.customer} · {order.outlet}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${status.bg} ${status.color}`}>
                                                {status.label}
                                            </span>
                                            <p className="mt-0.5 text-xs text-gray-500">{order.created_at}</p>
                                        </div>
                                        <p className="text-sm font-semibold text-gray-900 shrink-0">
                                            {formatRupiah(order.total)}
                                        </p>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Orders by Status */}
                <div className="rounded-xl bg-white shadow-sm border border-gray-100">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold text-gray-900">Status Pesanan</h2>
                    </div>
                    <div className="p-5 space-y-3">
                        {Object.entries(statusConfig).map(([key, cfg]) => {
                            const count = ordersByStatus[key] ?? 0;
                            const total = Object.values(ordersByStatus).reduce((a, b) => a + b, 0) || 1;
                            const pct = Math.round((count / total) * 100);
                            const icon = key === 'completed'
                                ? <CheckCircle size={14} className="text-green-600" />
                                : key === 'cancelled'
                                ? <XCircle size={14} className="text-red-500" />
                                : <Clock size={14} className="text-gray-400" />;
                            return (
                                <div key={key}>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="flex items-center gap-1.5 font-medium text-gray-700">
                                            {icon}
                                            {cfg.label}
                                        </span>
                                        <span className="text-gray-500">{count} ({pct}%)</span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-gray-100">
                                        <div
                                            className={`h-1.5 rounded-full ${cfg.bg.replace('bg-', 'bg-').replace('-100', '-400')}`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
