<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Favorite;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemTopping;
use App\Models\Outlet;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Topping;
use App\Models\Voucher;
use App\Services\QrisService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /**
     * Display the YU.DAWET customer home page.
     */
    public function index(Request $request): Response
    {
        $outlets = Outlet::where('is_active', true)->get();

        $selectedOutletId = session('selected_outlet_id', $outlets->first()?->id);
        $selectedOutlet = $outlets->firstWhere('id', $selectedOutletId) ?? $outlets->first();

        $categories = Category::where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $user = Auth::user();
        $userFavorites = $user
            ? Favorite::where('user_id', $user->id)->pluck('product_id')->toArray()
            : [];

        $products = Product::with(['category', 'variants', 'toppings'])
            ->where('is_available', true)
            ->get()
            ->map(function (Product $product) use ($userFavorites) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'base_price' => (float) $product->base_price,
                    'image_url' => $product->image_url,
                    'badge' => $product->badge,
                    'is_available' => (bool) $product->is_available,
                    'is_featured' => (bool) $product->is_featured,
                    'category_id' => $product->category_id,
                    'category_slug' => $product->category?->slug,
                    'is_favorite' => in_array($product->id, $userFavorites, true),
                    'variants' => $product->variants->map(fn ($v) => [
                        'id' => $v->id,
                        'name' => $v->name,
                        'additional_price' => (float) $v->additional_price,
                    ]),
                    'toppings' => $product->toppings->where('is_available', true)->map(fn ($t) => [
                        'id' => $t->id,
                        'name' => $t->name,
                        'price' => (float) $t->price,
                    ])->values(),
                ];
            });

        $vouchers = Voucher::where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('valid_until')->orWhere('valid_until', '>=', now());
            })
            ->get();

        $promos = [
            [
                'id' => 1,
                'title' => 'Nikmati Dawet Durian Montong!',
                'subtitle' => 'Sensasi legit daging durian asli berpadu santan gurih & gula aren.',
                'tag' => 'Spesial Minggu Ini',
                'image' => '/images/products/dawet-durian.svg',
                'bg_gradient' => 'from-emerald-800 to-emerald-950',
            ],
            [
                'id' => 2,
                'title' => 'Diskon 30% Pengguna Baru',
                'subtitle' => 'Gunakan kode DAWETENAK saat checkout untuk potongan langsung.',
                'tag' => 'Promo Hemat',
                'image' => '/images/products/dawet-gula-aren.svg',
                'bg_gradient' => 'from-dawet-forest to-dawet-forest-dark',
            ],
            [
                'id' => 3,
                'title' => 'Dawet Alpukat Kocok Creamy',
                'subtitle' => 'Alpukat mentega segar dengan cendol pandan kenyal.',
                'tag' => 'Menu Favorit',
                'image' => '/images/products/dawet-alpukat.svg',
                'bg_gradient' => 'from-teal-800 to-green-950',
            ],
        ];

        return Inertia::render('Customer/Home', [
            'outlets' => $outlets,
            'selectedOutlet' => $selectedOutlet,
            'categories' => $categories,
            'products' => $products,
            'vouchers' => $vouchers,
            'promos' => $promos,
        ]);
    }

    /**
     * Switch active outlet.
     */
    public function selectOutlet(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'outlet_id' => 'required|exists:outlets,id',
        ]);

        session(['selected_outlet_id' => $validated['outlet_id']]);

        return back();
    }

    /**
     * Toggle favorite status.
     */
    public function toggleFavorite(Request $request, Product $product): JsonResponse
    {
        $user = Auth::user();
        if (! $user) {
            return response()->json(['message' => 'Silakan login terlebih dahulu.'], 401);
        }

        $existing = Favorite::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existing) {
            $existing->delete();
            $isFavorite = false;
        } else {
            Favorite::create([
                'user_id' => $user->id,
                'product_id' => $product->id,
            ]);
            $isFavorite = true;
        }

        return response()->json([
            'success' => true,
            'is_favorite' => $isFavorite,
        ]);
    }

    /**
     * Render checkout page.
     */
    public function checkout(Request $request): Response
    {
        $outlets = Outlet::where('is_active', true)->get();
        $selectedOutletId = session('selected_outlet_id', $outlets->first()?->id);
        $selectedOutlet = $outlets->firstWhere('id', $selectedOutletId) ?? $outlets->first();

        $user = Auth::user();
        $addresses = $user ? $user->addresses : [];

        $vouchers = Voucher::where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('valid_until')->orWhere('valid_until', '>=', now());
            })
            ->get();

        return Inertia::render('Customer/Checkout', [
            'selectedOutlet' => $selectedOutlet,
            'outlets' => $outlets,
            'addresses' => $addresses,
            'vouchers' => $vouchers,
        ]);
    }

    /**
     * Process checkout with strict server-side validation and price verification.
     */
    public function processCheckout(Request $request, QrisService $qrisService): RedirectResponse
    {
        $validated = $request->validate([
            'outlet_id' => 'required|exists:outlets,id',
            'order_type' => 'required|in:pickup,delivery',
            'delivery_address' => 'required_if:order_type,delivery|nullable|string',
            'recipient_name' => 'required|string|max:100',
            'recipient_phone' => 'required|string|max:20',
            'driver_latitude' => 'nullable|numeric|between:-90,90',
            'driver_longitude' => 'nullable|numeric|between:-180,180',
            'voucher_code' => 'nullable|string|exists:vouchers,code',
            'payment_method' => 'required|in:qris,gopay,ovo,shopeepay,bank_transfer,cash_on_pickup',
            'customer_notes' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.variant_id' => 'nullable|exists:product_variants,id',
            'items.*.quantity' => 'required|integer|min:1|max:50',
            'items.*.sugar_level' => 'required|string',
            'items.*.ice_level' => 'required|string',
            'items.*.toppings' => 'nullable|array',
            'items.*.toppings.*' => 'exists:toppings,id',
            'items.*.notes' => 'nullable|string|max:200',
        ]);

        $user = Auth::user();
        if ($user && $user->isDriver()) {
            $lat = $validated['driver_latitude'] ?? $user->latitude;
            $lng = $validated['driver_longitude'] ?? $user->longitude;
            if ($lat === null || $lng === null) {
                return back()->withErrors([
                    'gps' => 'GPS wajib diaktifkan pada perangkat driver sebelum melakukan checkout.',
                ]);
            }
        }

        $order = DB::transaction(function () use ($validated, $qrisService, $user) {
            $subtotal = 0.0;
            $itemsToCreate = [];

            // 1. Calculate each item server-side directly from DB records
            foreach ($validated['items'] as $rawItem) {
                $product = Product::with('variants')->findOrFail($rawItem['product_id']);
                $unitPrice = (float) $product->base_price;
                $variantName = 'Regular';

                if (! empty($rawItem['variant_id'])) {
                    $variant = $product->variants->firstWhere('id', $rawItem['variant_id']);
                    if ($variant) {
                        $unitPrice += (float) $variant->additional_price;
                        $variantName = $variant->name;
                    }
                }

                $toppingsSelected = [];
                $toppingsPriceTotal = 0.0;
                if (! empty($rawItem['toppings'])) {
                    $toppings = Topping::whereIn('id', $rawItem['toppings'])->get();
                    foreach ($toppings as $topping) {
                        $toppingsSelected[] = [
                            'topping_id' => $topping->id,
                            'name' => $topping->name,
                            'price' => (float) $topping->price,
                        ];
                        $toppingsPriceTotal += (float) $topping->price;
                    }
                }

                $singleItemPrice = $unitPrice + $toppingsPriceTotal;
                $itemSubtotal = $singleItemPrice * $rawItem['quantity'];
                $subtotal += $itemSubtotal;

                $itemsToCreate[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_image' => $product->image_url,
                    'variant_name' => $variantName,
                    'unit_price' => $singleItemPrice,
                    'sugar_level' => $rawItem['sugar_level'],
                    'ice_level' => $rawItem['ice_level'],
                    'quantity' => $rawItem['quantity'],
                    'item_subtotal' => $itemSubtotal,
                    'item_notes' => $rawItem['notes'] ?? null,
                    'toppings' => $toppingsSelected,
                ];
            }

            // 2. Delivery fee
            $deliveryFee = $validated['order_type'] === 'delivery' ? 12000.0 : 0.0;

            // 3. Voucher calculation
            $discountAmount = 0.0;
            $voucherModel = null;
            if (! empty($validated['voucher_code'])) {
                $voucherModel = Voucher::where('code', $validated['voucher_code'])->first();
                if ($voucherModel && $voucherModel->isValidForAmount($subtotal)) {
                    $discountAmount = $voucherModel->calculateDiscount($subtotal);
                    $voucherModel->increment('used_count');
                }
            }

            $totalAmount = max(0.0, ($subtotal + $deliveryFee) - $discountAmount);
            $orderCode = 'DWT-'.date('Ymd').'-'.strtoupper(Str::random(5));

            $driverLat = $validated['driver_latitude'] ?? $user?->latitude;
            $driverLng = $validated['driver_longitude'] ?? $user?->longitude;

            if ($user && $driverLat !== null && $driverLng !== null) {
                $user->update([
                    'latitude' => $driverLat,
                    'longitude' => $driverLng,
                    'is_gps_active' => true,
                    'last_location_at' => now(),
                ]);
            }

            $qrisPayload = null;
            if ($validated['payment_method'] === 'qris' && (int) round($totalAmount) > 0) {
                $qrisPayload = $qrisService->generateDynamicQris((int) round($totalAmount));
            }

            $isPendingPayment = in_array($validated['payment_method'], ['qris', 'cash_on_pickup'], true);

            // 4. Create Order
            $order = Order::create([
                'order_code' => $orderCode,
                'user_id' => $user?->id,
                'driver_id' => $user?->isDriver() ? $user->id : null,
                'customer_name' => $validated['recipient_name'],
                'outlet_id' => $validated['outlet_id'],
                'order_type' => $validated['order_type'],
                'delivery_address_snapshot' => $validated['order_type'] === 'delivery' ? $validated['delivery_address'] : null,
                'driver_latitude' => $driverLat,
                'driver_longitude' => $driverLng,
                'status' => $isPendingPayment ? 'pending' : 'confirmed',
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'discount_amount' => $discountAmount,
                'total_amount' => $totalAmount,
                'voucher_id' => $voucherModel?->id,
                'voucher_code_snapshot' => $voucherModel?->code,
                'customer_notes' => $validated['customer_notes'] ?? null,
                'qris_payload' => $qrisPayload,
                'pickup_time' => $validated['order_type'] === 'pickup' ? now()->addMinutes(20) : null,
            ]);

            // 5. Create Order Items & Toppings
            foreach ($itemsToCreate as $itemData) {
                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $itemData['product_id'],
                    'product_name_snapshot' => $itemData['product_name'],
                    'product_image_snapshot' => $itemData['product_image'],
                    'variant_name_snapshot' => $itemData['variant_name'],
                    'unit_price_snapshot' => $itemData['unit_price'],
                    'sugar_level' => $itemData['sugar_level'],
                    'ice_level' => $itemData['ice_level'],
                    'quantity' => $itemData['quantity'],
                    'item_subtotal' => $itemData['item_subtotal'],
                    'item_notes' => $itemData['item_notes'],
                ]);

                foreach ($itemData['toppings'] as $top) {
                    OrderItemTopping::create([
                        'order_item_id' => $orderItem->id,
                        'topping_id' => $top['topping_id'],
                        'topping_name_snapshot' => $top['name'],
                        'topping_price_snapshot' => $top['price'],
                    ]);
                }
            }

            // 6. Create Payment Record
            Payment::create([
                'order_id' => $order->id,
                'payment_method' => $validated['payment_method'],
                'payment_status' => $isPendingPayment ? 'pending' : 'paid',
                'transaction_reference' => 'TXN-'.strtoupper(Str::random(10)),
                'paid_at' => $isPendingPayment ? null : now(),
                'amount' => $totalAmount,
            ]);

            return $order;
        });

        return redirect()->route('order.tracking', ['orderCode' => $order->order_code]);
    }

    /**
     * Display order tracking page with visual timeline and Dynamic QRIS.
     */
    public function tracking(string $orderCode): Response
    {
        $order = Order::with(['outlet', 'driver', 'items.toppings', 'payment', 'voucher'])
            ->where('order_code', $orderCode)
            ->firstOrFail();

        return Inertia::render('Customer/OrderTracking', [
            'order' => $order,
            'qrisConfig' => [
                'merchantName' => config('qris.merchant_name'),
                'nmid' => config('qris.nmid'),
            ],
        ]);
    }

    /**
     * Confirm QRIS/Cash payment received by driver.
     */
    public function confirmPayment(string $orderCode): RedirectResponse
    {
        $order = Order::with('payment')->where('order_code', $orderCode)->firstOrFail();

        DB::transaction(function () use ($order): void {
            if ($order->payment) {
                $order->payment->update([
                    'payment_status' => 'paid',
                    'paid_at' => now(),
                ]);
            }

            $order->update([
                'status' => 'completed',
            ]);
        });

        return back()->with('success', 'Pembayaran berhasil dikonfirmasi dan tercatat di sistem.');
    }

    /**
     * Display order history (for Customer) or sales history (for Driver).
     */
    public function history(): Response
    {
        $user = Auth::user();
        $isDriver = $user?->isDriver() ?? false;

        $orders = collect();
        if ($user) {
            $orders = Order::with(['outlet', 'items', 'payment'])
                ->when(
                    $isDriver,
                    fn ($q) => $q->where('driver_id', $user->id),
                    fn ($q) => $q->where('user_id', $user->id),
                )
                ->latest()
                ->get();
        }

        $totalDriverSales = $isDriver
            ? (float) $orders->where('status', 'completed')->sum('total_amount')
            : 0.0;

        return Inertia::render('Customer/OrderHistory', [
            'orders' => $orders,
            'isDriver' => $isDriver,
            'totalDriverSales' => $totalDriverSales,
        ]);
    }

    /**
     * Display favorite products.
     */
    public function favorites(): Response
    {
        $user = Auth::user();
        $favorites = $user
            ? Product::whereHas('favorites', fn ($q) => $q->where('user_id', $user->id))
                ->with(['category', 'variants', 'toppings'])
                ->get()
            : [];

        return Inertia::render('Customer/Favorites', [
            'favorites' => $favorites,
        ]);
    }
}
