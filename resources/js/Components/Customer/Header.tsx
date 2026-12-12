import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Coffee, MessageCircle, ShieldCheck, User } from 'lucide-react';
import { PageProps } from '@/types';

interface HeaderProps {
    title?: string;
}

export const Header: React.FC<HeaderProps> = () => {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;
    const isDriver = user?.role === 'driver';
    const isAdmin = user?.role === 'admin';

    return (
        <header className="sticky top-0 z-30 bg-dawet-forest text-white shadow-md">
            <div className="flex items-center justify-between px-4 py-3">
                <Link href="/" className="flex items-center space-x-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 p-2 backdrop-blur-sm ring-1 ring-white/20">
                        <div className="relative flex h-full w-full items-center justify-center rounded-full bg-dawet-pandan">
                            <Coffee className="h-5 w-5 text-dawet-mint" />
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center space-x-1.5">
                            <span className="text-base font-black tracking-wider text-white">YU.DAWET</span>
                            <span className="rounded bg-dawet-mint/20 px-1.5 py-0.5 text-[9px] font-bold text-dawet-mint uppercase">
                                {isDriver ? 'DRIVER POS' : isAdmin ? 'ADMIN' : 'ASLI'}
                            </span>
                        </div>
                        <p className="text-[10px] text-white/70">
                            {isDriver
                                ? `Mitra ${user?.driver_code ?? 'Driver'}`
                                : 'Tradition in Every Sip'}
                        </p>
                    </div>
                </Link>

                <div className="flex items-center space-x-2">
                    {isAdmin && (
                        <Link
                            href="/admin"
                            className="flex items-center space-x-1 rounded-full bg-dawet-pandan px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-dawet-pandan-light"
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Panel Admin</span>
                        </Link>
                    )}

                    {!isDriver && !isAdmin && (
                        <a
                            href="https://wa.me/6281234567890?text=Halo%20YU.DAWET,%20saya%20ingin%20memesan%20minuman"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center space-x-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-white/20"
                            title="Pesan Langsung via WhatsApp"
                        >
                            <MessageCircle className="h-3.5 w-3.5 text-dawet-mint" />
                            <span className="hidden sm:inline">Pesan WA</span>
                        </a>
                    )}

                    {user ? (
                        <Link
                            href="/profile"
                            className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-dawet-pandan ring-1 ring-white/30"
                            title={`Login sebagai ${user.name}`}
                        >
                            {user.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="text-xs font-bold text-white">
                                    {user.name.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
                            title="Masuk / Daftar"
                        >
                            <User className="h-3.5 w-3.5" />
                            <span>Masuk</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
};
