import { Link, usePage, router } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useState } from 'react';
import {
    LayoutDashboard,
    Package,
    ShoppingBag,
    MapPin,
    Tag,
    Menu,
    X,
    ChevronRight,
    LogOut,
    User,
    Users,
    Navigation,
} from 'lucide-react';

interface NavItem {
    label: string;
    href: string;
    icon: ReactNode;
    routeName: string;
}

const navItems: NavItem[] = [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard size={18} />, routeName: 'admin.dashboard' },
    { label: 'Tracking Driver', href: '/admin/drivers', icon: <Navigation size={18} />, routeName: 'admin.drivers.index' },
    { label: 'Data Customer', href: '/admin/customers', icon: <Users size={18} />, routeName: 'admin.customers.index' },
    { label: 'Produk', href: '/admin/products', icon: <Package size={18} />, routeName: 'admin.products.index' },
    { label: 'Pesanan', href: '/admin/orders', icon: <ShoppingBag size={18} />, routeName: 'admin.orders.index' },
    { label: 'Outlet', href: '/admin/outlets', icon: <MapPin size={18} />, routeName: 'admin.outlets.index' },
    { label: 'Kategori', href: '/admin/categories', icon: <Tag size={18} />, routeName: 'admin.categories.index' },
];

export default function AdminLayout({ children, title }: PropsWithChildren<{ title?: string }>) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { auth } = usePage().props as any;

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            {/* Sidebar overlay on mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-dawet-forest text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Logo */}
                <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
                    <Link href="/admin" className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-dawet-pandan font-bold text-white text-sm">
                            D
                        </div>
                        <span className="text-lg font-bold tracking-tight">YU.DAWET</span>
                        <span className="rounded bg-dawet-pandan px-1.5 py-0.5 text-xs font-medium">Admin</span>
                    </Link>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/60 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="mt-4 flex-1 overflow-y-auto px-3">
                    <ul className="space-y-1">
                        {navItems.map((item) => (
                            <li key={item.routeName}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                        route().current(item.routeName)
                                            ? 'bg-white/15 text-white'
                                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    {item.icon}
                                    {item.label}
                                    {route().current(item.routeName) && (
                                        <ChevronRight size={14} className="ml-auto" />
                                    )}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* User info */}
                <div className="border-t border-white/10 p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-dawet-pandan">
                            <User size={16} className="text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{auth?.user?.name ?? 'Admin'}</p>
                            <p className="text-xs text-white/50 truncate">{auth?.user?.email ?? ''}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="text-white/50 hover:text-white transition-colors"
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Top bar */}
                <header className="flex h-16 shrink-0 items-center justify-between border-b bg-white px-4 shadow-sm lg:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
                        >
                            <Menu size={20} />
                        </button>
                        {title && (
                            <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            target="_blank"
                            className="rounded-lg border border-dawet-forest px-3 py-1.5 text-xs font-medium text-dawet-forest hover:bg-dawet-forest hover:text-white transition-colors"
                        >
                            Lihat App →
                        </Link>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
