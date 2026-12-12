import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ChevronDown, Package } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Category {
    id: number;
    name: string;
}

interface Topping {
    id: number;
    name: string;
    price: number;
}

interface Props {
    categories: Category[];
    toppings: Topping[];
}

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

const SIZE_OPTIONS = [
    { size: 'regular', label: 'Regular' },
    { size: 'large', label: 'Large' },
    { size: 'extra_large', label: 'Extra Large' },
];

export default function ProductCreate({ categories, toppings }: Props) {
    const { data, setData, errors, processing, post } = useForm<{
        name: string;
        description: string;
        base_price: string;
        category_id: string;
        is_available: boolean;
        is_featured: boolean;
        badge: string;
        image: File | null;
        variants: { size: string; label: string; additional_price: string }[];
        topping_ids: number[];
    }>({
        name: '',
        description: '',
        base_price: '',
        category_id: '',
        is_available: true,
        is_featured: false,
        badge: '',
        image: null,
        variants: [
            { size: 'regular', label: 'Regular', additional_price: '0' },
        ],
        topping_ids: [],
    });

    const addVariant = () => {
        setData('variants', [...data.variants, { size: 'large', label: 'Large', additional_price: '0' }]);
    };

    const removeVariant = (index: number) => {
        setData('variants', data.variants.filter((_, i) => i !== index));
    };

    const updateVariant = (index: number, field: string, value: string) => {
        const updated = [...data.variants];
        (updated[index] as any)[field] = value;
        setData('variants', updated);
    };

    const toggleTopping = (id: number) => {
        setData('topping_ids', data.topping_ids.includes(id)
            ? data.topping_ids.filter((t) => t !== id)
            : [...data.topping_ids, id]);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/products', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title="Tambah Produk">
            <Head title="Tambah Produk — Admin YU.DAWET" />

            <div className="mb-5">
                <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
                >
                    <ArrowLeft size={15} />
                    Kembali ke daftar produk
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Left column */}
                <div className="lg:col-span-2 space-y-5">
                    {/* Basic info */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-4 font-semibold text-gray-900">Informasi Produk</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Nama Produk <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="cth: Dawet Gula Aren"
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-dawet-pandan focus:outline-none focus:ring-2 focus:ring-dawet-mint"
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">Deskripsi</label>
                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={3}
                                    placeholder="Deskripsi singkat produk..."
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-dawet-pandan focus:outline-none focus:ring-2 focus:ring-dawet-mint"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Harga Dasar (Rp) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={data.base_price}
                                        onChange={(e) => setData('base_price', e.target.value)}
                                        placeholder="15000"
                                        min="0"
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-dawet-pandan focus:outline-none focus:ring-2 focus:ring-dawet-mint"
                                    />
                                    {errors.base_price && <p className="mt-1 text-xs text-red-500">{errors.base_price}</p>}
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Kategori <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.category_id}
                                        onChange={(e) => setData('category_id', e.target.value)}
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-dawet-pandan focus:outline-none focus:ring-2 focus:ring-dawet-mint"
                                    >
                                        <option value="">Pilih kategori</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                    {errors.category_id && <p className="mt-1 text-xs text-red-500">{errors.category_id}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">Badge (opsional)</label>
                                <input
                                    type="text"
                                    value={data.badge}
                                    onChange={(e) => setData('badge', e.target.value)}
                                    placeholder="cth: NEW, BEST SELLER, LIMITED"
                                    maxLength={50}
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-dawet-pandan focus:outline-none focus:ring-2 focus:ring-dawet-mint"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Variants */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-semibold text-gray-900">Varian Ukuran</h2>
                            <button
                                type="button"
                                onClick={addVariant}
                                className="rounded-lg border border-dawet-forest px-3 py-1.5 text-xs font-medium text-dawet-forest hover:bg-dawet-forest hover:text-white transition-colors"
                            >
                                + Tambah Varian
                            </button>
                        </div>
                        <div className="space-y-3">
                            {data.variants.map((variant, i) => (
                                <div key={i} className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
                                    <select
                                        value={variant.size}
                                        onChange={(e) => updateVariant(i, 'size', e.target.value)}
                                        className="rounded border border-gray-200 px-2 py-1.5 text-xs"
                                    >
                                        {SIZE_OPTIONS.map((s) => (
                                            <option key={s.size} value={s.size}>{s.size}</option>
                                        ))}
                                    </select>
                                    <input
                                        value={variant.label}
                                        onChange={(e) => updateVariant(i, 'label', e.target.value)}
                                        placeholder="Label"
                                        className="flex-1 rounded border border-gray-200 px-2 py-1.5 text-xs"
                                    />
                                    <input
                                        type="number"
                                        value={variant.additional_price}
                                        onChange={(e) => updateVariant(i, 'additional_price', e.target.value)}
                                        placeholder="Harga tambahan"
                                        min="0"
                                        className="w-28 rounded border border-gray-200 px-2 py-1.5 text-xs"
                                    />
                                    {data.variants.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeVariant(i)}
                                            className="text-red-400 hover:text-red-600"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Toppings */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-4 font-semibold text-gray-900">Topping yang Tersedia</h2>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {toppings.map((topping) => {
                                const selected = data.topping_ids.includes(topping.id);
                                return (
                                    <button
                                        key={topping.id}
                                        type="button"
                                        onClick={() => toggleTopping(topping.id)}
                                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors ${
                                            selected
                                                ? 'border-dawet-pandan bg-dawet-mint-light text-dawet-forest font-medium'
                                                : 'border-gray-200 text-gray-600 hover:border-dawet-mint'
                                        }`}
                                    >
                                        <span>{topping.name}</span>
                                        <span className="text-gray-400">+{formatRupiah(topping.price)}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right column */}
                <div className="space-y-5">
                    {/* Image upload */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-4 font-semibold text-gray-900">Foto Produk</h2>
                        <label className="block cursor-pointer">
                            <div className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${data.image ? 'border-dawet-pandan' : 'border-gray-200 hover:border-dawet-mint'}`}>
                                {data.image ? (
                                    <>
                                        <img
                                            src={URL.createObjectURL(data.image)}
                                            alt="Preview"
                                            className="mb-2 h-24 w-24 rounded-lg object-cover"
                                        />
                                        <span className="text-xs text-dawet-pandan font-medium">Ganti foto</span>
                                    </>
                                ) : (
                                    <>
                                        <Package size={32} className="mb-2 text-gray-300" />
                                        <span className="text-sm text-gray-500">Klik untuk upload foto</span>
                                        <span className="text-xs text-gray-400">JPG, PNG, WebP — maks. 2MB</span>
                                    </>
                                )}
                            </div>
                            <input
                                type="file"
                                accept="image/jpg,image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => setData('image', e.target.files?.[0] ?? null)}
                            />
                        </label>
                        {errors.image && <p className="mt-1 text-xs text-red-500">{errors.image}</p>}
                    </div>

                    {/* Status toggles */}
                    <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100">
                        <h2 className="mb-4 font-semibold text-gray-900">Status Produk</h2>
                        <div className="space-y-3">
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-gray-700">Tersedia untuk dipesan</span>
                                <button
                                    type="button"
                                    onClick={() => setData('is_available', !data.is_available)}
                                    className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${data.is_available ? 'bg-dawet-pandan' : 'bg-gray-300'}`}
                                >
                                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${data.is_available ? 'translate-x-4' : 'translate-x-0.5'}`} />
                                </button>
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-gray-700">Produk unggulan</span>
                                <button
                                    type="button"
                                    onClick={() => setData('is_featured', !data.is_featured)}
                                    className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${data.is_featured ? 'bg-dawet-pandan' : 'bg-gray-300'}`}
                                >
                                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${data.is_featured ? 'translate-x-4' : 'translate-x-0.5'}`} />
                                </button>
                            </label>
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-dawet-forest py-3 text-sm font-semibold text-white hover:bg-dawet-pandan transition-colors disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Produk'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
