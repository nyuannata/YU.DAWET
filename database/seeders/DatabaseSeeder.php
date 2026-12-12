<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Outlet;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Topping;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Users
        $admin = User::firstOrCreate(
            ['email' => 'admin@dawetin.com'],
            [
                'name' => 'Admin YU.DAWET',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'phone' => '081299887766',
            ]
        );

        $customer = User::firstOrCreate(
            ['email' => 'customer@dawetin.com'],
            [
                'name' => 'Budi Santoso',
                'password' => Hash::make('password'),
                'role' => 'customer',
                'phone' => '081234567890',
            ]
        );

        $driver = User::firstOrCreate(
            ['email' => 'driver@dawetin.com'],
            [
                'name' => 'Driver Budi',
                'password' => Hash::make('password'),
                'role' => 'driver',
                'phone' => '081234567891',
                'driver_code' => 'DRV-BUDI1',
                'latitude' => -6.9175,
                'longitude' => 107.6191,
                'is_gps_active' => true,
                'last_location_at' => now(),
                'is_active' => true,
            ]
        );

        // 2. Create Outlets
        $outlets = [
            [
                'name' => 'YU.DAWET - Bandung Electronic Center (BEC)',
                'slug' => 'bandung-electronic-center',
                'address' => 'Bandung Electronic Center Lt. UG Blok C-12, Jl. Purnawarman No. 13-15',
                'city' => 'Bandung',
                'latitude' => -6.9038900,
                'longitude' => 107.6186100,
                'phone' => '022-4201234',
                'opening_time' => '09:00:00',
                'closing_time' => '21:30:00',
                'is_active' => true,
            ],
            [
                'name' => 'YU.DAWET - Braga Heritage Outlet',
                'slug' => 'braga-heritage',
                'address' => 'Jl. Braga No. 45, Sumur Bandung',
                'city' => 'Bandung',
                'latitude' => -6.9174640,
                'longitude' => 107.6094770,
                'phone' => '022-4215678',
                'opening_time' => '08:00:00',
                'closing_time' => '22:00:00',
                'is_active' => true,
            ],
            [
                'name' => 'YU.DAWET - Grand Indonesia Flagship',
                'slug' => 'grand-indonesia-flagship',
                'address' => 'Grand Indonesia West Mall Lt. 3A, Jl. M.H. Thamrin No. 1',
                'city' => 'Jakarta Pusat',
                'latitude' => -6.1953250,
                'longitude' => 106.8209840,
                'phone' => '021-23580001',
                'opening_time' => '10:00:00',
                'closing_time' => '22:00:00',
                'is_active' => true,
            ],
            [
                'name' => 'YU.DAWET - Tebet Eco Park',
                'slug' => 'tebet-eco-park',
                'address' => 'Jl. Tebet Barat Raya No. 22, Tebet',
                'city' => 'Jakarta Selatan',
                'latitude' => -6.2392000,
                'longitude' => 106.8523000,
                'phone' => '021-83701234',
                'opening_time' => '08:00:00',
                'closing_time' => '21:00:00',
                'is_active' => true,
            ],
        ];

        foreach ($outlets as $outletData) {
            Outlet::updateOrCreate(['slug' => $outletData['slug']], $outletData);
        }

        // 3. Create Categories
        $categoriesData = [
            ['name' => 'Semua', 'slug' => 'semua', 'icon' => 'coffee', 'sort_order' => 1],
            ['name' => 'Dawet Original', 'slug' => 'dawet-original', 'icon' => 'sparkles', 'sort_order' => 2],
            ['name' => 'Dawet Premium', 'slug' => 'dawet-premium', 'icon' => 'crown', 'sort_order' => 3],
            ['name' => 'Dawet Special', 'slug' => 'dawet-special', 'icon' => 'flame', 'sort_order' => 4],
            ['name' => 'Dawet Topping', 'slug' => 'dawet-topping', 'icon' => 'plus-circle', 'sort_order' => 5],
            ['name' => 'Minuman Lainnya', 'slug' => 'minuman-lainnya', 'icon' => 'cup-soda', 'sort_order' => 6],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[$cat['slug']] = Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        // 4. Create Toppings
        $toppingsData = [
            ['name' => 'Nangka Manis Segar', 'price' => 3000, 'is_available' => true],
            ['name' => 'Durian Puree Montong', 'price' => 8000, 'is_available' => true],
            ['name' => 'Boba Gula Aren', 'price' => 4000, 'is_available' => true],
            ['name' => 'Cendol Pandan Extra', 'price' => 3000, 'is_available' => true],
            ['name' => 'Santan Kental Kelapa Gurih', 'price' => 2500, 'is_available' => true],
            ['name' => 'Grass Jelly (Cincau Hitam)', 'price' => 3000, 'is_available' => true],
        ];

        $toppingModels = [];
        foreach ($toppingsData as $top) {
            $toppingModels[] = Topping::updateOrCreate(['name' => $top['name']], $top);
        }

        // 5. Create Products
        $productsData = [
            [
                'category_slug' => 'dawet-original',
                'name' => 'Dawet Ayu Original',
                'slug' => 'dawet-ayu-original',
                'description' => 'Cendol pandan suji otentik Banjarnegara dengan santan kelapa murni gurih dan sirup gula aren kental alami.',
                'base_price' => 15000,
                'image_url' => '/images/products/dawet-original.svg',
                'badge' => 'BEST SELLER',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'dawet-original',
                'name' => 'Dawet Gula Aren Super',
                'slug' => 'dawet-gula-aren-super',
                'description' => 'Ekstra sirup gula aren organik premium dengan aroma karamel wangi dan sensasi rasa manis legit yang pas.',
                'base_price' => 16500,
                'image_url' => '/images/products/dawet-gula-aren.svg',
                'badge' => 'SIGNATURE',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'dawet-premium',
                'name' => 'Dawet Durian Montong',
                'slug' => 'dawet-durian-montong',
                'description' => 'Perpaduan mewah cendol pandan segar dengan daging durian montong asli yang manis, lembut, dan creamy.',
                'base_price' => 23500,
                'image_url' => '/images/products/dawet-durian.svg',
                'badge' => 'NEW',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'dawet-premium',
                'name' => 'Dawet Alpukat Kocok',
                'slug' => 'dawet-alpukat-kocok',
                'description' => 'Kombinasi puree buah alpukat mentega segar dengan santan gurih dan cendol kenyal wangi pandan.',
                'base_price' => 21000,
                'image_url' => '/images/products/dawet-alpukat.svg',
                'badge' => 'NEW',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'dawet-special',
                'name' => 'Dawet Susu Pandan',
                'slug' => 'dawet-susu-pandan',
                'description' => 'Dawet modern dengan sentuhan fresh milk UHT creamy, santan lembut, dan wangi pandan alami.',
                'base_price' => 17500,
                'image_url' => '/images/products/dawet-susu.svg',
                'badge' => 'POPULAR',
                'is_featured' => false,
            ],
            [
                'category_slug' => 'dawet-special',
                'name' => 'Dawet Cokelat Aren',
                'slug' => 'dawet-cokelat-aren',
                'description' => 'Perpaduan cokelat pekat Indonesia dengan gula aren dan cendol lembut. Sensasi manis cokelat yang unik!',
                'base_price' => 18500,
                'image_url' => '/images/products/dawet-cokelat.svg',
                'badge' => 'SIGNATURE',
                'is_featured' => false,
            ],
            [
                'category_slug' => 'dawet-topping',
                'name' => 'Dawet Nangka Madu',
                'slug' => 'dawet-nangka-madu',
                'description' => 'Potongan nangka madu manis wangi berpadu sempurna dengan cendol suji dan kuah santan kelapa gurih.',
                'base_price' => 19000,
                'image_url' => '/images/products/dawet-nangka.svg',
                'badge' => 'FAVORITE',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'minuman-lainnya',
                'name' => 'Es Kopi Dawet Aren',
                'slug' => 'es-kopi-dawet-aren',
                'description' => 'Espresso arabika blend berpadu harmonis dengan cendol hijau pandan dan legitnya gula aren cair.',
                'base_price' => 20000,
                'image_url' => '/images/products/kopi-dawet.svg',
                'badge' => 'NEW',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'minuman-lainnya',
                'name' => 'Teh Tarik Dawet Melati',
                'slug' => 'teh-tarik-dawet-melati',
                'description' => 'Teh tarik aromatik khas Nusantara dipadukan dengan kenyalnya cendol pandan segar.',
                'base_price' => 16000,
                'image_url' => '/images/products/teh-tarik-dawet.svg',
                'badge' => null,
                'is_featured' => false,
            ],
        ];

        foreach ($productsData as $prod) {
            $cat = $categories[$prod['category_slug']];
            $product = Product::updateOrCreate(
                ['slug' => $prod['slug']],
                [
                    'category_id' => $cat->id,
                    'name' => $prod['name'],
                    'description' => $prod['description'],
                    'base_price' => $prod['base_price'],
                    'image_url' => $prod['image_url'],
                    'badge' => $prod['badge'],
                    'is_available' => true,
                    'is_featured' => $prod['is_featured'],
                ]
            );

            // Add variants
            ProductVariant::updateOrCreate(
                ['product_id' => $product->id, 'name' => 'Regular'],
                ['additional_price' => 0]
            );
            ProductVariant::updateOrCreate(
                ['product_id' => $product->id, 'name' => 'Large'],
                ['additional_price' => 4000]
            );

            // Attach default toppings
            $product->toppings()->sync([$toppingModels[0]->id, $toppingModels[2]->id, $toppingModels[3]->id]);
        }

        // 6. Create Vouchers
        $vouchers = [
            [
                'code' => 'DAWETENAK',
                'title' => 'Diskon 30% Spesial YU.DAWET',
                'description' => 'Potongan 30% maksimal Rp10.000 dengan minimal belanja Rp25.000.',
                'discount_type' => 'percentage',
                'discount_amount' => 30,
                'max_discount' => 10000,
                'min_order' => 25000,
                'usage_limit' => 500,
                'valid_until' => now()->addDays(30),
                'is_active' => true,
            ],
            [
                'code' => 'HEMAT50',
                'title' => 'Diskon 50% Pengguna Baru',
                'description' => 'Potongan 50% maksimal Rp15.000 khusus pesanan pertama.',
                'discount_type' => 'percentage',
                'discount_amount' => 50,
                'max_discount' => 15000,
                'min_order' => 30000,
                'usage_limit' => 200,
                'valid_until' => now()->addDays(30),
                'is_active' => true,
            ],
            [
                'code' => 'GRATISONGKIR',
                'title' => 'Potongan Ongkir Rp10.000',
                'description' => 'Diskon flat ongkir Rp10.000 untuk pesanan delivery minimal Rp40.000.',
                'discount_type' => 'fixed',
                'discount_amount' => 10000,
                'max_discount' => 10000,
                'min_order' => 40000,
                'usage_limit' => 300,
                'valid_until' => now()->addDays(30),
                'is_active' => true,
            ],
        ];

        foreach ($vouchers as $v) {
            Voucher::updateOrCreate(['code' => $v['code']], $v);
        }
    }
}
