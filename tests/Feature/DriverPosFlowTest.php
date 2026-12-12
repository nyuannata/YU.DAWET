<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Outlet;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DriverPosFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_as_driver_with_driver_code(): void
    {
        $response = $this->post('/register', [
            'name' => 'Driver Andi',
            'email' => 'andi@dawetin.com',
            'phone' => '081234567899',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('home', absolute: false));

        $driver = User::where('email', 'andi@dawetin.com')->first();
        $this->assertNotNull($driver);
        $this->assertSame('driver', $driver->role);
        $this->assertStringStartsWith('DRV-', (string) $driver->driver_code);
    }

    public function test_user_can_register_as_customer_separately_and_admin_can_view_customers(): void
    {
        $this->get('/register/driver')->assertOk();
        $this->get('/register/customer')->assertOk();

        $response = $this->post('/register', [
            'name' => 'Customer Siti',
            'email' => 'siti@dawetin.com',
            'phone' => '081234567800',
            'role' => 'customer',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('home', absolute: false));

        $customer = User::where('email', 'siti@dawetin.com')->first();
        $this->assertNotNull($customer);
        $this->assertSame('customer', $customer->role);
        $this->assertNull($customer->driver_code);

        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->get('/admin/customers')->assertOk();
    }

    public function test_driver_can_update_gps_and_checkout_with_dynamic_qris(): void
    {
        $driver = User::factory()->create([
            'role' => 'driver',
            'driver_code' => 'DRV-TEST1',
        ]);

        $outlet = Outlet::create([
            'name' => 'Dawet Central',
            'slug' => 'dawet-central',
            'address' => 'Jl. Asia Afrika No. 1',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $category = Category::create([
            'name' => 'Original',
            'slug' => 'original',
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Dawet Original',
            'slug' => 'dawet-original',
            'description' => 'Dawet tradisional segar',
            'image_url' => '/images/products/dawet-original.svg',
            'base_price' => 15000,
            'is_available' => true,
        ]);

        // 1. Update GPS location
        $gpsRes = $this->actingAs($driver)->postJson('/driver/location', [
            'latitude' => -6.9175,
            'longitude' => 107.6191,
        ]);
        $gpsRes->assertOk()->assertJson(['status' => 'ok']);

        // 2. Checkout via POS with QRIS
        $checkoutRes = $this->actingAs($driver)->post('/checkout', [
            'outlet_id' => $outlet->id,
            'order_type' => 'pickup',
            'recipient_name' => 'Pelanggan Langsung',
            'recipient_phone' => '081234567890',
            'driver_latitude' => -6.9175,
            'driver_longitude' => 107.6191,
            'payment_method' => 'qris',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                    'sugar_level' => 'Normal',
                    'ice_level' => 'Normal',
                ],
            ],
        ]);

        $order = Order::first();
        $this->assertNotNull($order);
        $checkoutRes->assertRedirect(route('order.tracking', ['orderCode' => $order->order_code]));

        $this->assertSame($driver->id, $order->driver_id);
        $this->assertEquals(30000, $order->total_amount);
        $this->assertStringContainsString('5405300005802ID', (string) $order->qris_payload);
        $this->assertSame('pending', $order->status);

        // 3. Driver confirms QRIS payment received
        $confirmRes = $this->actingAs($driver)->post("/orders/{$order->order_code}/confirm-payment");
        $confirmRes->assertRedirect();

        $order->refresh();
        $this->assertSame('completed', $order->status);
        $this->assertSame('paid', $order->payment->payment_status);

        // 4. Admin can view live driver tracking page
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->get('/admin/drivers')->assertOk();
        $this->actingAs($admin)->getJson('/admin/drivers/locations')->assertOk();
    }
}
