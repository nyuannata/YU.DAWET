<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('outlet_id')->constrained()->cascadeOnDelete();
            $table->string('order_type')->default('pickup'); // 'pickup', 'delivery'
            $table->foreignId('address_id')->nullable()->constrained()->nullOnDelete();
            $table->text('delivery_address_snapshot')->nullable();
            $table->string('status')->default('pending'); // 'pending', 'confirmed', 'preparing', 'ready_for_pickup', 'on_delivery', 'completed', 'cancelled'
            $table->decimal('subtotal', 12, 2);
            $table->decimal('delivery_fee', 12, 2)->default(0);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2);
            $table->foreignId('voucher_id')->nullable()->constrained()->nullOnDelete();
            $table->string('voucher_code_snapshot')->nullable();
            $table->text('customer_notes')->nullable();
            $table->timestamp('pickup_time')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
