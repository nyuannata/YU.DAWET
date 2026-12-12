import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Package } from 'lucide-react';
import { useState } from 'react';

interface Category {
    id: number;
    name: string;
}

interface ProductVariant {
    id: number;
    size: string;
    label: string;
    additional_price: number;
}

interface Product {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    base_price: number;
    is_available: boolean;
    is_featured: boolean;
    badge: string | null;
    image_path: string | null;
    category: Category;
    variants: ProductVariant[];
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    meta: { current_page: number; last_page: number; total: number };
}

interface Props {
    products: Paginated<Product>;
}

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export default function ProductIndex({ products }: Props) {
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const handleDelete = (product: Product) => {
        if (!window.confirm(`Hapus produk "${product.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
            return;
        }
        setDeletingId(product.id);
        router.delete(`/admin/products/${product.id}`, {
            onFinish: () => setDeletingId(null),
        });
    };

    return (
        <AdminLayout title="Manajemen Produk">
            <Head title="Produk — Admin YU.DAWET" />

            <div className="mb-5 flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{products.meta?.total ?? products.data.length} produk terdaftar</p>
                </div>
                <Link
                    href="/admin/products/create"
                    className="flex items-center gap-2 rounded-lg bg-dawet-forest px-4 py-2 text-sm font-medium text-white hover:bg-dawet-pandan transition-colors"
                >
                    <Plus size={16} />
                    Tambah Produk
                </Link>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Produk</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Kategori</th>
                                <th className="px-5 py-3 text-left font-semibold text-gray-600">Harga</th>
                                <th className="px-5 py-3 text-center font-semibold text-gray-600">Status</th>
                                <th className="px-5 py-3 text-right font-semibold text-gray-600">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {products.data.map((product) => (
                                <tr key={product.id} className="hover:bg-gray-50/60 transition-colors">
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-3">
                                            {product.image_path ? (
                                                <img
                                                    src={`/storage/${product.image_path}`}
                                                    alt={product.name}
                                                    className="h-10 w-10 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dawet-mint-light">
                                                    <Package size={18} className="text-dawet-forest" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-medium text-gray-900">{product.name}</p>
                                                {product.badge && (
                                                    <span className="rounded bg-dawet-pandan px-1.5 py-0.5 text-xs font-medium text-white">
                                                        {product.badge}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-gray-600">{product.category.name}</td>
                                    <td className="px-5 py-3 font-medium text-gray-900">
                                        {formatRupiah(product.base_price)}
                                    </td>
                                    <td className="px-5 py-3 text-center">
                                        {product.is_available ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                                                <Eye size={11} />
                                                Tersedia
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
                                                <EyeOff size={11} />
                                                Tidak tersedia
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={`/admin/products/${product.id}/edit`}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                            >
                                                <Pencil size={12} />
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(product)}
                                                disabled={deletingId === product.id}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                                            >
                                                <Trash2 size={12} />
                                                {deletingId === product.id ? 'Menghapus...' : 'Hapus'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-16 text-center text-gray-400">
                                        <Package size={40} className="mx-auto mb-2 opacity-30" />
                                        <p>Belum ada produk</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {products.links && products.links.length > 3 && (
                    <div className="flex items-center justify-center gap-1 border-t px-5 py-3">
                        {products.links.map((link, i) => (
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
