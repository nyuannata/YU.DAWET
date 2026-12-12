<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(Request $request): Response
    {
        $role = $request->query('role', 'customer');
        if (! in_array($role, ['driver', 'customer'], true)) {
            $role = 'customer';
        }

        return Inertia::render('Auth/Register', [
            'initialRole' => $role,
            'lockedRole' => false,
        ]);
    }

    /**
     * Display the driver registration view.
     */
    public function createDriver(): Response
    {
        return Inertia::render('Auth/Register', [
            'initialRole' => 'driver',
            'lockedRole' => true,
        ]);
    }

    /**
     * Display the customer registration view.
     */
    public function createCustomer(): Response
    {
        return Inertia::render('Auth/Register', [
            'initialRole' => 'customer',
            'lockedRole' => true,
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'phone' => 'required|string|max:20',
            'role' => 'nullable|in:driver,customer',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $role = $request->input('role', 'driver');

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'role' => $role,
            'driver_code' => $role === 'driver' ? 'DRV-'.strtoupper(Str::random(5)) : null,
            'is_active' => true,
            'password' => Hash::make($request->password),
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('home', absolute: false));
    }
}
