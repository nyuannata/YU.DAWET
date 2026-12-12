<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Outlet;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OutletController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Outlets/Index', [
            'outlets' => Outlet::orderBy('name')->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Outlets/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string'],
            'city' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
            'opening_time' => ['required', 'string'],
            'closing_time' => ['required', 'string'],
            'is_active' => ['boolean'],
        ]);

        Outlet::create($validated);

        return redirect()->route('admin.outlets.index')
            ->with('success', 'Outlet berhasil ditambahkan.');
    }

    public function edit(Outlet $outlet): Response
    {
        return Inertia::render('Admin/Outlets/Edit', [
            'outlet' => $outlet,
        ]);
    }

    public function update(Request $request, Outlet $outlet): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string'],
            'city' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
            'opening_time' => ['required', 'string'],
            'closing_time' => ['required', 'string'],
            'is_active' => ['boolean'],
        ]);

        $outlet->update($validated);

        return redirect()->route('admin.outlets.index')
            ->with('success', 'Outlet berhasil diperbarui.');
    }

    public function destroy(Outlet $outlet): RedirectResponse
    {
        $outlet->delete();

        return redirect()->route('admin.outlets.index')
            ->with('success', 'Outlet berhasil dihapus.');
    }
}
