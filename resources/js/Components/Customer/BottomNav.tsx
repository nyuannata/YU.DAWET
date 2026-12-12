import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ClipboardList, Heart, Home, Receipt, Store, User } from 'lucide-react';
import { motion } from 'motion/react';
import { PageProps } from '@/types';

export const BottomNav: React.FC = () => {
    const { url, props } = usePage<PageProps>();
    const isDriver = props.auth?.user?.role === 'driver';

    const navItems = isDriver
        ? [
              { label: 'Kasir POS', href: '/', icon: Store, active: url === '/' },
              { label: 'Penjualan', href: '/orders/history', icon: Receipt, active: url.startsWith('/orders') },
              { label: 'Akun Driver', href: '/profile', icon: User, active: url === '/profile' },
          ]
        : [
              { label: 'Beranda', href: '/', icon: Home, active: url === '/' },
              { label: 'Pesanan', href: '/orders/history', icon: ClipboardList, active: url.startsWith('/orders') },
              { label: 'Favorit', href: '/favorites', icon: Heart, active: url === '/favorites' },
              { label: 'Akun', href: '/profile', icon: User, active: url === '/profile' || url === '/login' },
          ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-lg max-w-md mx-auto">
            <div className={`grid ${isDriver ? 'grid-cols-3' : 'grid-cols-4'} h-14`}>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="relative flex flex-col items-center justify-center py-1 transition group"
                        >
                            {item.active && (
                                <motion.div
                                    layoutId="bottomNavIndicator"
                                    className="absolute top-0 h-0.5 w-8 rounded-full bg-dawet-pandan"
                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                />
                            )}
                            <Icon
                                className={`h-5 w-5 transition ${
                                    item.active
                                        ? 'text-dawet-forest stroke-[2.4]'
                                        : 'text-gray-400 group-hover:text-gray-600'
                                }`}
                            />
                            <span
                                className={`text-[10px] mt-0.5 font-medium transition ${
                                    item.active ? 'text-dawet-forest font-bold' : 'text-gray-400 group-hover:text-gray-600'
                                }`}
                            >
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};
