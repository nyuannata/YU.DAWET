<?php

namespace Tests\Unit;

use App\Services\QrisService;
use InvalidArgumentException;
use Tests\TestCase;

class QrisServiceTest extends TestCase
{
    public function test_crc16_matches_user_static_qris_checksum(): void
    {
        $service = new QrisService;
        $static = '00020101021126610014COM.GO-JEK.WWW01189360091435557653660210G5557653660303UMI51440014ID.CO.QRIS.WWW0215ID10265220698590303UMI5204899953033605802ID5925Yuta Store, Digital & Kre6006BEKASI61051741262070703A016304A6F8';

        $withoutCrc = substr($static, 0, -4);
        $expectedCrc = substr($static, -4);

        $this->assertSame($expectedCrc, $service->calculateCrc16($withoutCrc));
    }

    public function test_it_converts_static_qris_to_dynamic_qris_with_exact_amount(): void
    {
        $service = new QrisService;
        $dynamic = $service->generateDynamicQris(18500);

        $this->assertStringContainsString('010212', $dynamic);
        $this->assertStringNotContainsString('010211', $dynamic);
        $this->assertStringContainsString('5405185005802ID', $dynamic);

        $withoutCrc = substr($dynamic, 0, -4);
        $actualCrc = substr($dynamic, -4);
        $this->assertSame($service->calculateCrc16($withoutCrc), $actualCrc);
    }

    public function test_it_throws_exception_for_non_positive_amount(): void
    {
        $service = new QrisService;

        $this->expectException(InvalidArgumentException::class);
        $service->generateDynamicQris(0);
    }
}
