import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { Mail, Phone, ShoppingBag, Users } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    google_id: string | null;
    orders_count: number;
    total_spent: number | null;
    created_at: string;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    meta?: { total: number };
}

interface Props {
    customers: Paginated<Customer>;
}

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
}

export default function CustomersIndex({ customers }: Props) {
    return (
        <AdminLayout title="Data Customer">
            <Head title="Customer — Admin YU.DAWET" />

            <div className="mb-5 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                    {customers.meta?.total ?? customers.data.length} customer terdaftar
                </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Nama Customer</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Kontak</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Daftar Via</th>
                                <th className="px-5 py-3 text-center font-semibold text-gray-600">Total Order</th>
                                <th className="px-5 py-3 text-right font-semibold text-gray-600">Total Belanja</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {customers.data.map((customer) => (
                                <tr key={customer.id} className="hover:bg-gray-50/60 transition-colors">
                                    <td className="px-5 py-3 font-medium text-gray-900">{customer.name}</td>
                                    <td className="px-5 py-3 text-xs text-gray-600 space-y-0.5">
                                        <p className="flex items-center gap-1.5">
                                            <Mail size={12} className="text-gray-400" />
                                            <span>{customer.email}</span>
                                        </p>
                                        {customer.phone && (
                                            <p className="flex items-center gap-1.5">
                                                <Phone size={12} className="text-gray-400" />
                                                <span>{customer.phone}</span>
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-5 py-3">
                                        {customer.google_id ? (
                                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                                                Google
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                                                Form Email
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3 text-center">
                                        <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                                            <ShoppingBag size={13} className="text-dawet-pandan" />
                                            {customer.orders_count}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3 text-right font-semibold text-dawet-forest">
                                        {formatRupiah(Number(customer.total_spent ?? 0))}
                                    </td>
                                </tr>
                            ))}
                            {customers.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-16 text-center text-gray-400">
                                        <Users size={40} className="mx-auto mb-2 opacity-30" />
                                        <p>Belum ada customer yang mendaftar</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {customers.links && customers.links.length > 3 && (
                    <div className="flex items-center justify-center gap-1 border-t px-5 py-3">
                        {customers.links.map((link, i) => (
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
