import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Camera, CheckCircle2, ShieldCheck, Store, User as UserIcon } from 'lucide-react';
import { ChangeEvent, FormEventHandler, useRef, useState } from 'react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}: {
    mustVerifyEmail: boolean;
    status?: string;
    className?: string;
}) {
    const user = usePage().props.auth.user!;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        user.avatar ?? null,
    );

    const { data, setData, post, errors, processing, recentlySuccessful } =
        useForm<{
            _method: string;
            name: string;
            email: string;
            phone: string;
            gender: string;
            birth_date: string;
            address: string;
            bio: string;
            avatar: File | null;
        }>({
            _method: 'patch',
            name: user.name ?? '',
            email: user.email ?? '',
            phone: user.phone ?? '',
            gender: user.gender ?? '',
            birth_date: user.birth_date ?? '',
            address: user.address ?? '',
            bio: user.bio ?? '',
            avatar: null,
        });

    const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }

        setData('avatar', file);

        const reader = new FileReader();
        reader.onload = (event) => {
            if (typeof event.target?.result === 'string') {
                setAvatarPreview(event.target.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const roleLabel =
        user.role === 'driver'
            ? `Mitra Driver (${user.driver_code ?? 'DRV'})`
            : user.role === 'admin'
              ? 'Administrator'
              : 'Customer';

    return (
        <section className={className}>
            <header className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-extrabold text-gray-900">
                        Profil Saya
                    </h2>
                    <p className="mt-0.5 text-xs text-gray-500">
                        Lengkapi foto profil dan data pribadi akun Anda.
                    </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-dawet-mint-light px-2.5 py-1 text-[11px] font-bold text-dawet-forest">
                    {user.role === 'driver' ? (
                        <Store className="h-3 w-3 text-dawet-pandan" />
                    ) : user.role === 'admin' ? (
                        <ShieldCheck className="h-3 w-3 text-dawet-pandan" />
                    ) : (
                        <UserIcon className="h-3 w-3 text-dawet-pandan" />
                    )}
                    <span>{roleLabel}</span>
                </span>
            </header>

            <form onSubmit={submit} className="mt-5 space-y-4">
                {/* Foto Profil */}
                <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-gray-50/70 p-3.5">
                    <div className="relative shrink-0">
                        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-dawet-forest text-2xl font-black text-white ring-2 ring-dawet-pandan/40">
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span>{user.name.charAt(0).toUpperCase()}</span>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-dawet-pandan text-white shadow-md ring-2 ring-white transition hover:bg-dawet-forest"
                            title="Ganti Foto Profil"
                        >
                            <Camera className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-gray-800">
                            Foto Profil
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            Format JPG, PNG, atau WEBP. Maksimal 2 MB.
                        </p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleAvatarChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                            <Camera className="h-3.5 w-3.5 text-dawet-pandan" />
                            <span>Pilih Foto</span>
                        </button>
                        <InputError className="mt-1.5" message={errors.avatar} />
                    </div>
                </div>

                {/* Nama Lengkap */}
                <div>
                    <InputLabel htmlFor="name" value="Nama Lengkap" />
                    <TextInput
                        id="name"
                        className="mt-1 block w-full text-sm"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        autoComplete="name"
                    />
                    <InputError className="mt-1.5" message={errors.name} />
                </div>

                {/* Email */}
                <div>
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full text-sm"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="username"
                    />
                    <InputError className="mt-1.5" message={errors.email} />
                </div>

                {/* Nomor HP / WhatsApp */}
                <div>
                    <InputLabel htmlFor="phone" value="Nomor HP / WhatsApp" />
                    <TextInput
                        id="phone"
                        type="tel"
                        placeholder="081234567890"
                        className="mt-1 block w-full text-sm"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        autoComplete="tel"
                    />
                    <InputError className="mt-1.5" message={errors.phone} />
                </div>

                {/* Jenis Kelamin & Tanggal Lahir */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="gender" value="Jenis Kelamin" />
                        <select
                            id="gender"
                            value={data.gender}
                            onChange={(e) => setData('gender', e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-dawet-pandan focus:ring-dawet-pandan"
                        >
                            <option value="">Pilih jenis kelamin</option>
                            <option value="male">Laki-laki</option>
                            <option value="female">Perempuan</option>
                        </select>
                        <InputError className="mt-1.5" message={errors.gender} />
                    </div>

                    <div>
                        <InputLabel htmlFor="birth_date" value="Tanggal Lahir" />
                        <TextInput
                            id="birth_date"
                            type="date"
                            className="mt-1 block w-full text-sm"
                            value={data.birth_date}
                            onChange={(e) => setData('birth_date', e.target.value)}
                        />
                        <InputError className="mt-1.5" message={errors.birth_date} />
                    </div>
                </div>

                {/* Alamat Lengkap */}
                <div>
                    <InputLabel
                        htmlFor="address"
                        value={
                            user.role === 'driver'
                                ? 'Alamat Domisili / Area Jualan'
                                : 'Alamat Pengiriman Utama'
                        }
                    />
                    <textarea
                        id="address"
                        rows={2}
                        placeholder="Masukkan alamat lengkap Anda..."
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-dawet-pandan focus:ring-dawet-pandan"
                    />
                    <InputError className="mt-1.5" message={errors.address} />
                </div>

                {/* Bio / Catatan */}
                <div>
                    <InputLabel htmlFor="bio" value="Bio / Catatan Singkat" />
                    <TextInput
                        id="bio"
                        placeholder={
                            user.role === 'driver'
                                ? 'Contoh: Keliling area Bekasi Barat setiap hari'
                                : 'Contoh: Suka es dawet gula aren ekstra santan'
                        }
                        className="mt-1 block w-full text-sm"
                        value={data.bio}
                        onChange={(e) => setData('bio', e.target.value)}
                    />
                    <InputError className="mt-1.5" message={errors.bio} />
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div>
                        <p className="mt-2 text-xs text-gray-800">
                            Email Anda belum terverifikasi.{' '}
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="font-semibold text-dawet-pandan underline hover:text-dawet-forest"
                            >
                                Kirim ulang email verifikasi.
                            </Link>
                        </p>

                        {status === 'verification-link-sent' && (
                            <div className="mt-2 text-xs font-medium text-emerald-600">
                                Tautan verifikasi baru telah dikirim ke email Anda.
                            </div>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-3 pt-1">
                    <PrimaryButton
                        disabled={processing}
                        className="bg-dawet-forest hover:bg-dawet-pandan focus:bg-dawet-pandan"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Profil'}
                    </PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Profil tersimpan.</span>
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
