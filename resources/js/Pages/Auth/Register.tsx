import GoogleAuthButton from '@/Components/GoogleAuthButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { MapPin, ShoppingBag, Store } from 'lucide-react';
import { FormEventHandler } from 'react';

interface RegisterProps {
    initialRole?: 'driver' | 'customer';
    lockedRole?: boolean;
}

export default function Register({
    initialRole = 'customer',
    lockedRole = false,
}: RegisterProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        role: initialRole,
        password: '',
        password_confirmation: '',
    });

    const isDriver = data.role === 'driver';

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title={isDriver ? 'Daftar Mitra Driver — YU.DAWET' : 'Daftar Customer — YU.DAWET'} />

            {/* Role Selector (tampil jika tidak terkunci ke /register/driver atau /register/customer) */}
            {!lockedRole && (
                <div className="mb-4">
                    <InputLabel value="Pilih Jenis Akun" />
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => setData('role', 'customer')}
                            className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                                !isDriver
                                    ? 'border-dawet-pandan bg-dawet-mint-light/70 text-dawet-forest ring-1 ring-dawet-pandan'
                                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-center gap-1.5 font-bold">
                                <ShoppingBag className="h-3.5 w-3.5" />
                                <span>Customer</span>
                            </div>
                            <p className="mt-0.5 text-[10px] opacity-80">Untuk membeli dawet</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => setData('role', 'driver')}
                            className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                                isDriver
                                    ? 'border-dawet-pandan bg-dawet-mint-light/70 text-dawet-forest ring-1 ring-dawet-pandan'
                                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-center gap-1.5 font-bold">
                                <Store className="h-3.5 w-3.5" />
                                <span>Driver</span>
                            </div>
                            <p className="mt-0.5 text-[10px] opacity-80">Untuk jualan keliling</p>
                        </button>
                    </div>
                </div>
            )}

            {/* Banner khusus sesuai role */}
            {isDriver ? (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-dawet-mint-light/70 p-3 text-xs text-dawet-forest">
                    <div className="flex items-center gap-1.5 font-bold">
                        <MapPin className="h-4 w-4 text-dawet-pandan" />
                        <span>Pendaftaran Mitra Driver (Penjual)</span>
                    </div>
                    <p className="mt-1 text-[11px] text-dawet-forest/80">
                        Khusus penjual dawet YU.DAWET. Wajib mengaktifkan GPS saat berjualan agar posisi terpantau oleh Admin & mendukung QRIS Dynamic.
                    </p>
                </div>
            ) : (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                    <div className="flex items-center gap-1.5 font-bold">
                        <ShoppingBag className="h-4 w-4 text-dawet-sugar" />
                        <span>Pendaftaran Akun Customer (Pembeli)</span>
                    </div>
                    <p className="mt-1 text-[11px] text-amber-800">
                        Pesan minuman dawet favorit Anda secara online, pilih outlet terdekat, simpan menu favorit, dan pantau status pesanan.
                    </p>
                </div>
            )}

            <GoogleAuthButton
                href={`/auth/google/redirect?role=${data.role}`}
                label={isDriver ? 'Daftar Driver dengan Google' : 'Daftar Customer dengan Google'}
            />

            <div className="my-4 flex items-center">
                <div className="flex-1 border-t border-gray-200" />
                <span className="px-3 text-xs font-medium text-gray-400 uppercase">atau isi form</span>
                <div className="flex-1 border-t border-gray-200" />
            </div>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="name" value={isDriver ? 'Nama Lengkap Driver' : 'Nama Lengkap'} />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />

                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="phone" value={isDriver ? 'Nomor WhatsApp Driver (Wajib)' : 'Nomor HP / WhatsApp'} />

                    <TextInput
                        id="phone"
                        type="tel"
                        name="phone"
                        value={data.phone}
                        placeholder="081234567890"
                        className="mt-1 block w-full"
                        autoComplete="tel"
                        onChange={(e) => setData('phone', e.target.value)}
                        required
                    />

                    <InputError message={errors.phone} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password_confirmation" value="Konfirmasi Password" />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                    />

                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <div className="mt-4 flex items-center justify-end">
                    <Link
                        href={route('login')}
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        Sudah punya akun?
                    </Link>

                    <PrimaryButton className="ms-4" disabled={processing}>
                        {isDriver ? 'Daftar Sebagai Driver' : 'Daftar Sebagai Customer'}
                    </PrimaryButton>
                </div>
            </form>

            {/* Quick switch link when locked */}
            {lockedRole && (
                <div className="mt-4 border-t border-gray-100 pt-3 text-center text-xs text-gray-500">
                    {isDriver ? (
                        <Link href="/register/customer" className="font-semibold text-dawet-pandan hover:underline">
                            Ingin membeli minuman? Daftar sebagai Customer →
                        </Link>
                    ) : (
                        <Link href="/register/driver" className="font-semibold text-dawet-pandan hover:underline">
                            Ingin berjualan keliling? Daftar sebagai Mitra Driver →
                        </Link>
                    )}
                </div>
            )}
        </GuestLayout>
    );
}
