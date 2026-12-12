import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';

interface DynamicQrisCardProps {
    qrisPayload: string;
    amount: number;
    merchantName?: string;
    nmid?: string;
    orderCode: string;
    isPaid?: boolean;
}

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
}

export default function DynamicQrisCard({
    qrisPayload,
    amount,
    merchantName = 'YUTA STORE, DIGITAL & KREATIF',
    nmid = 'ID1026522069859',
    orderCode,
    isPaid = false,
}: DynamicQrisCardProps) {
    const [qrDataUrl, setQrDataUrl] = useState<string>('');

    useEffect(() => {
        if (!qrisPayload) {
            return;
        }

        QRCode.toDataURL(qrisPayload, {
            width: 320,
            margin: 2,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#111827',
                light: '#FFFFFF',
            },
        })
            .then((url) => setQrDataUrl(url))
            .catch((err) => console.error('QR generation failed:', err));
    }, [qrisPayload]);

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Header QRIS */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 text-white">
                <div className="flex items-center gap-2">
                    <QrCode size={20} />
                    <div>
                        <p className="text-xs font-bold tracking-wider uppercase">QRIS Dynamic</p>
                        <p className="text-[10px] text-white/80">Nominal Otomatis Terisi</p>
                    </div>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold">
                    GPN / QRIS
                </span>
            </div>

            {/* Merchant Info */}
            <div className="px-4 pt-4 text-center">
                <p className="text-sm font-bold text-gray-900">{merchantName}</p>
                <p className="text-xs text-gray-500">NMID: {nmid}</p>
                <div className="mt-2 inline-block rounded-xl bg-dawet-mint-light px-4 py-1.5">
                    <p className="text-[11px] font-medium text-dawet-forest">Total Pembayaran</p>
                    <p className="text-xl font-extrabold text-dawet-forest">{formatRupiah(amount)}</p>
                </div>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center justify-center px-4 py-4">
                {isPaid ? (
                    <div className="flex h-56 w-56 flex-col items-center justify-center rounded-2xl border-2 border-green-200 bg-green-50 p-4 text-center">
                        <CheckCircle2 size={56} className="mb-2 text-green-600" />
                        <p className="text-base font-bold text-green-800">Pembayaran Lunas</p>
                        <p className="mt-1 text-xs text-green-600">Order #{orderCode}</p>
                    </div>
                ) : qrDataUrl ? (
                    <div className="rounded-2xl border-2 border-gray-100 bg-white p-3 shadow-inner">
                        <img
                            src={qrDataUrl}
                            alt={`QRIS Dynamic ${orderCode}`}
                            className="h-56 w-56 object-contain"
                        />
                    </div>
                ) : (
                    <div className="flex h-56 w-56 items-center justify-center rounded-2xl bg-gray-100 text-xs text-gray-400">
                        Membuat QRIS Dynamic...
                    </div>
                )}

                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-500">
                    <ShieldCheck size={14} className="text-dawet-pandan" />
                    <span>Scan menggunakan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking</span>
                </div>
            </div>
        </div>
    );
}
