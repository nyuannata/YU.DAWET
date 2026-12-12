<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrderItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'product_id',
        'product_name_snapshot',
        'product_image_snapshot',
        'variant_name_snapshot',
        'unit_price_snapshot',
        'sugar_level',
        'ice_level',
        'quantity',
        'item_subtotal',
        'item_notes',
    ];

    protected function casts(): array
    {
        return [
            'unit_price_snapshot' => 'float',
            'quantity' => 'integer',
            'item_subtotal' => 'float',
        ];
    }

    /**
     * @return BelongsTo<Order, OrderItem>
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * @return BelongsTo<Product, OrderItem>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * @return HasMany<OrderItemTopping>
     */
    public function toppings(): HasMany
    {
        return $this->hasMany(OrderItemTopping::class);
    }
}
