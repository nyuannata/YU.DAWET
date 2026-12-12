<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('product_name_snapshot');
            $table->string('product_image_snapshot')->nullable();
            $table->string('variant_name_snapshot')->default('Regular');
            $table->decimal('unit_price_snapshot', 12, 2);
            $table->string('sugar_level')->default('Normal Sugar (100%)');
            $table->string('ice_level')->default('Normal Ice');
            $table->integer('quantity')->default(1);
            $table->decimal('item_subtotal', 12, 2);
            $table->text('item_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
