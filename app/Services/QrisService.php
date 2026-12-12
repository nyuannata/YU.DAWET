<?php

namespace App\Services;

use InvalidArgumentException;

class QrisService
{
    /**
     * Convert a static EMVCo QRIS payload into a dynamic QRIS payload with an exact IDR amount.
     */
    public function generateDynamicQris(int $amount, ?string $staticPayload = null): string
    {
        if ($amount <= 0) {
            throw new InvalidArgumentException('Nominal QRIS harus lebih besar dari 0.');
        }

        $payload = trim($staticPayload ?? (string) config('qris.static_payload'));

        if ($payload === '') {
            throw new InvalidArgumentException('QRIS static payload belum dikonfigurasi.');
        }

        // Remove existing CRC tag (6304XXXX) at the end if present
        $crcPos = strrpos($payload, '6304');
        if ($crcPos !== false) {
            $payload = substr($payload, 0, $crcPos);
        }

        // Parse TLV tags to cleanly update Tag 01 (Point of Initiation) and Tag 54 (Amount)
        $tags = $this->parseTlv($payload);

        // Tag 01: '11' (Static) -> '12' (Dynamic)
        $tags['01'] = '12';

        // Tag 54: Transaction Amount (integer string for IDR)
        $tags['54'] = (string) $amount;

        // Rebuild TLV in proper order (54 before 58)
        $rebuilt = $this->buildTlv($tags);

        // Append Tag 63 header ('6304') and compute CRC-16/CCITT-FALSE
        $payloadWithCrcHeader = $rebuilt.'6304';

        return $payloadWithCrcHeader.$this->calculateCrc16($payloadWithCrcHeader);
    }

    /**
     * Calculate CRC-16/CCITT-FALSE checksum (4 uppercase hex characters).
     */
    public function calculateCrc16(string $data): string
    {
        $crc = 0xFFFF;
        $length = strlen($data);

        for ($i = 0; $i < $length; $i++) {
            $crc ^= ord($data[$i]) << 8;
            for ($bit = 0; $bit < 8; $bit++) {
                if (($crc & 0x8000) !== 0) {
                    $crc = (($crc << 1) ^ 0x1021) & 0xFFFF;
                } else {
                    $crc = ($crc << 1) & 0xFFFF;
                }
            }
        }

        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }

    /**
     * Parse top-level EMVCo TLV string into an ordered associative array.
     *
     * @return array<string, string>
     */
    private function parseTlv(string $payload): array
    {
        $tags = [];
        $offset = 0;
        $length = strlen($payload);

        while ($offset + 4 <= $length) {
            $tag = substr($payload, $offset, 2);
            $len = (int) substr($payload, $offset + 2, 2);
            $value = substr($payload, $offset + 4, $len);

            if ($tag !== '63') {
                $tags[$tag] = $value;
            }

            $offset += 4 + $len;
        }

        return $tags;
    }

    /**
     * Rebuild TLV string ensuring Tag 54 appears right before Tag 58.
     *
     * @param  array<string, string>  $tags
     */
    private function buildTlv(array $tags): string
    {
        $amountValue = $tags['54'] ?? null;
        unset($tags['54']);

        $result = '';
        $amountInserted = false;

        foreach ($tags as $tag => $value) {
            if (! $amountInserted && $amountValue !== null && (int) $tag >= 58) {
                $result .= $this->formatTag('54', $amountValue);
                $amountInserted = true;
            }
            $result .= $this->formatTag((string) $tag, $value);
        }

        if (! $amountInserted && $amountValue !== null) {
            $result .= $this->formatTag('54', $amountValue);
        }

        return $result;
    }

    private function formatTag(string $tag, string $value): string
    {
        $len = str_pad((string) strlen($value), 2, '0', STR_PAD_LEFT);

        return $tag.$len.$value;
    }
}
