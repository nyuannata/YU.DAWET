import { CustomerLayout } from '@/Components/Customer/CustomerLayout';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, LogOut } from 'lucide-react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth?.user?.role === 'admin';

    const content = (
        <div className={isAdmin ? 'space-y-6 max-w-2xl' : 'p-4 space-y-4'}>
            {!isAdmin && (
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/"
                            className="rounded-full p-1 text-gray-600 transition hover:bg-gray-100"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <h1 className="text-base font-extrabold text-gray-900">
                            Pengaturan Akun
                        </h1>
                    </div>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Keluar</span>
                    </Link>
                </div>
            )}

            <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 sm:p-6">
                <UpdateProfileInformationForm
                    mustVerifyEmail={mustVerifyEmail}
                    status={status}
                />
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 sm:p-6">
                <UpdatePasswordForm className="max-w-xl" />
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 sm:p-6">
                <DeleteUserForm className="max-w-xl" />
            </div>
        </div>
    );

    if (isAdmin) {
        return (
            <AdminLayout title="Profil Admin">
                <Head title="Profil Admin — YU.DAWET" />
                {content}
            </AdminLayout>
        );
    }

    return (
        <CustomerLayout showBottomNav={true}>
            <Head title="Profil Saya — YU.DAWET" />
            {content}
        </CustomerLayout>
    );
}
