<?php

namespace App\Http\Controllers\Driver;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $user->update([
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'is_gps_active' => true,
            'last_location_at' => now(),
        ]);

        return response()->json([
            'status' => 'ok',
            'latitude' => $user->latitude,
            'longitude' => $user->longitude,
            'last_location_at' => $user->last_location_at?->toIso8601String(),
        ]);
    }
}
