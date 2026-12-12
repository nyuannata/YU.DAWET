<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Outlet;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalOrders = Order::count();
        $totalRevenue = (float) Order::where('status', 'completed')
            ->join('payments', 'orders.id', '=', 'payments.order_id')
            ->where('payments.payment_status', 'paid')
            ->sum('payments.amount');
        $totalProducts = Product::count();
        $totalDrivers = User::where('role', 'driver')->count();
        $totalCustomers = User::where('role', 'customer')->count();
        $onlineDrivers = User::where('role', 'driver')
            ->where('is_gps_active', true)
            ->where('last_location_at', '>=', now()->subMinutes(5))
            ->count();
        $totalOutlets = Outlet::count();

        $recentOrders = Order::with(['user', 'driver', 'outlet', 'payment'])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'code' => $order->order_code,
                'customer' => $order->customer_name ?? $order->user?->name ?? 'Pelanggan',
                'driver' => $order->driver?->name ?? null,
                'outlet' => $order->outlet?->name ?? '-',
                'status' => $order->status,
                'payment_method' => $order->payment?->payment_method ?? '-',
                'payment_status' => $order->payment?->payment_status ?? 'pending',
                'total' => (float) $order->total_amount,
                'created_at' => $order->created_at->diffForHumans(),
            ]);

        $salesByDay = Order::where('status', 'completed')
            ->where('orders.created_at', '>=', now()->subDays(7))
            ->join('payments', 'orders.id', '=', 'payments.order_id')
            ->where('payments.payment_status', 'paid')
            ->groupBy(DB::raw('DATE(orders.created_at)'))
            ->select(DB::raw('DATE(orders.created_at) as date'), DB::raw('SUM(payments.amount) as total'))
            ->orderBy('date')
            ->get();

        $ordersByStatus = Order::groupBy('status')
            ->select('status', DB::raw('count(*) as total'))
            ->get()
            ->pluck('total', 'status');

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalOrders' => $totalOrders,
                'totalRevenue' => $totalRevenue,
                'totalProducts' => $totalProducts,
                'totalDrivers' => $totalDrivers,
                'totalCustomers' => $totalCustomers,
                'onlineDrivers' => $onlineDrivers,
                'totalOutlets' => $totalOutlets,
            ],
            'recentOrders' => $recentOrders,
            'salesByDay' => $salesByDay,
            'ordersByStatus' => $ordersByStatus,
        ]);
    }
}
