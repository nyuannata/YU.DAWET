<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DriverController extends Controller
{
    public function index(): Response
    {
        $drivers = $this->getDriverData();

        return Inertia::render('Admin/Drivers/Index', [
            'drivers' => $drivers,
        ]);
    }

    public function locations(): JsonResponse
    {
        return response()->json([
            'drivers' => $this->getDriverData(),
            'updated_at' => now()->toIso8601String(),
        ]);
    }

    public function toggleActive(User $driver): RedirectResponse
    {
        if ($driver->role !== 'driver') {
            abort(404);
        }

        $driver->update([
            'is_active' => ! $driver->is_active,
        ]);

        return back()->with('success', 'Status driver berhasil diperbarui.');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function getDriverData(): array
    {
        return User::where('role', 'driver')
            ->withCount('driverOrders')
            ->withSum(['driverOrders as total_sales' => function ($query): void {
                $query->where('status', 'completed');
            }], 'total_amount')
            ->orderByDesc('last_location_at')
            ->get()
            ->map(function (User $driver): array {
                $isOnline = $driver->is_gps_active
                    && $driver->last_location_at !== null
                    && $driver->last_location_at->greaterThan(now()->subMinutes(5));

                return [
                    'id' => $driver->id,
                    'name' => $driver->name,
                    'email' => $driver->email,
                    'phone' => $driver->phone,
                    'driver_code' => $driver->driver_code,
                    'latitude' => $driver->latitude,
                    'longitude' => $driver->longitude,
                    'is_gps_active' => (bool) $driver->is_gps_active,
                    'is_online' => $isOnline,
                    'is_active' => (bool) $driver->is_active,
                    'last_location_at' => $driver->last_location_at?->toIso8601String(),
                    'last_location_human' => $driver->last_location_at?->diffForHumans() ?? 'Belum pernah aktif',
                    'orders_count' => $driver->driver_orders_count ?? 0,
                    'total_sales' => (float) ($driver->total_sales ?? 0),
                ];
            })
            ->all();
    }
}
