<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItemTopping extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_item_id',
        'topping_id',
        'topping_name_snapshot',
        'topping_price_snapshot',
    ];

    protected function casts(): array
    {
        return [
            'topping_price_snapshot' => 'float',
        ];
    }

    /**
     * @return BelongsTo<OrderItem, OrderItemTopping>
     */
    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    /**
     * @return BelongsTo<Topping, OrderItemTopping>
     */
    public function topping(): BelongsTo
    {
        return $this->belongsTo(Topping::class);
    }
}
