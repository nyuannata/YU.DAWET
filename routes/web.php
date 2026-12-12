<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboard;
use App\Http\Controllers\Admin\DriverController as AdminDriverController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\OutletController as AdminOutletController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Customer\OrderController;
use App\Http\Controllers\Driver\LocationController as DriverLocationController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| YU.DAWET Customer Routes
|--------------------------------------------------------------------------
*/
Route::get('/', [OrderController::class, 'index'])->name('home');
Route::post('/outlet/select', [OrderController::class, 'selectOutlet'])->name('outlet.select');
Route::post('/products/{product}/favorite', [OrderController::class, 'toggleFavorite'])->name('products.favorite');

Route::get('/checkout', [OrderController::class, 'checkout'])->name('checkout');
Route::post('/checkout', [OrderController::class, 'processCheckout'])->name('checkout.process');
Route::get('/orders/{orderCode}/tracking', [OrderController::class, 'tracking'])->name('order.tracking');
Route::post('/orders/{orderCode}/confirm-payment', [OrderController::class, 'confirmPayment'])->name('order.confirmPayment');
Route::get('/orders/history', [OrderController::class, 'history'])->name('order.history');
Route::get('/favorites', [OrderController::class, 'favorites'])->name('favorites.page');

Route::middleware('auth')->group(function (): void {
    Route::get('/dashboard', function () {
        return auth()->user()?->isAdmin()
            ? redirect()->route('admin.dashboard')
            : redirect()->route('home');
    })->name('dashboard');
    Route::post('/driver/location', [DriverLocationController::class, 'update'])->name('driver.location.update');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

/*
|--------------------------------------------------------------------------
| YU.DAWET Admin Routes
|--------------------------------------------------------------------------
*/
Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'admin'])
    ->group(function (): void {
        Route::get('/', [AdminDashboard::class, 'index'])->name('dashboard');

        // Products
        Route::resource('products', AdminProductController::class)->except(['show']);

        // Orders
        Route::get('orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
        Route::patch('orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.updateStatus');

        // Drivers (Live GPS Tracking)
        Route::get('drivers', [AdminDriverController::class, 'index'])->name('drivers.index');
        Route::get('drivers/locations', [AdminDriverController::class, 'locations'])->name('drivers.locations');
        Route::patch('drivers/{driver}/toggle-active', [AdminDriverController::class, 'toggleActive'])->name('drivers.toggleActive');

        // Customers
        Route::get('customers', [AdminCustomerController::class, 'index'])->name('customers.index');

        // Outlets
        Route::resource('outlets', AdminOutletController::class)->except(['show']);

        // Categories
        Route::resource('categories', CategoryController::class)->except(['show']);
    });

require __DIR__.'/auth.php';
