<?php

return [
    /*
    |--------------------------------------------------------------------------
    | QRIS Static Payload Configuration
    |--------------------------------------------------------------------------
    |
    | Payload QRIS Static default milik merchant (hasil decode dari gambar QRIS).
    | Dapat diubah melalui environment variable QRIS_STATIC_PAYLOAD.
    |
    */
    'static_payload' => env(
        'QRIS_STATIC_PAYLOAD',
        '00020101021126610014COM.GO-JEK.WWW01189360091435557653660210G5557653660303UMI51440014ID.CO.QRIS.WWW0215ID10265220698590303UMI5204899953033605802ID5925Yuta Store, Digital & Kre6006BEKASI61051741262070703A016304A6F8'
    ),

    'merchant_name' => env('QRIS_MERCHANT_NAME', 'YUTA STORE, DIGITAL & KREATIF'),
    'nmid' => env('QRIS_MERCHANT_NMID', 'ID1026522069859'),
];
