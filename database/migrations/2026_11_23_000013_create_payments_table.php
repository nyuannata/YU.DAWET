<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('payment_method')->default('qris'); // 'qris', 'gopay', 'ovo', 'shopeepay', 'bank_transfer', 'cash_on_pickup'
            $table->string('payment_status')->default('pending'); // 'pending', 'paid', 'failed', 'refunded'
            $table->string('transaction_reference')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->decimal('amount', 12, 2);
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
