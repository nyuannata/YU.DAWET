<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('driver_code')->nullable()->unique()->after('phone');
            $table->decimal('latitude', 10, 7)->nullable()->after('driver_code');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->boolean('is_gps_active')->default(false)->after('longitude');
            $table->timestamp('last_location_at')->nullable()->after('is_gps_active');
            $table->boolean('is_active')->default(true)->after('last_location_at');
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->foreignId('driver_id')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
            $table->string('customer_name')->nullable()->after('driver_id');
            $table->decimal('driver_latitude', 10, 7)->nullable()->after('delivery_address_snapshot');
            $table->decimal('driver_longitude', 10, 7)->nullable()->after('driver_latitude');
            $table->text('qris_payload')->nullable()->after('customer_notes');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('driver_id');
            $table->dropColumn([
                'customer_name',
                'driver_latitude',
                'driver_longitude',
                'qris_payload',
            ]);
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn([
                'driver_code',
                'latitude',
                'longitude',
                'is_gps_active',
                'last_location_at',
                'is_active',
            ]);
        });
    }
};
