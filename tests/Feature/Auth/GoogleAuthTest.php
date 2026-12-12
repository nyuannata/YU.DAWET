<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_redirect_shows_friendly_error_when_unconfigured(): void
    {
        config([
            'services.google.client_id' => null,
            'services.google.client_secret' => null,
        ]);

        $response = $this->get('/auth/google/redirect?role=driver');

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('email');
    }

    public function test_google_callback_registers_new_driver_when_role_is_driver(): void
    {
        $abstractUser = Mockery::mock(SocialiteUser::class);
        $abstractUser->shouldReceive('getId')->andReturn('google-driver-123');
        $abstractUser->shouldReceive('getName')->andReturn('Driver Google');
        $abstractUser->shouldReceive('getEmail')->andReturn('driver.google@gmail.com');
        $abstractUser->shouldReceive('getAvatar')->andReturn('https://example.com/avatar.jpg');

        Socialite::shouldReceive('driver->user')->once()->andReturn($abstractUser);

        $response = $this->withSession(['google_auth_role' => 'driver'])
            ->get('/auth/google/callback');

        $response->assertRedirect(route('home'));
        $this->assertAuthenticated();

        $user = User::where('email', 'driver.google@gmail.com')->first();
        $this->assertNotNull($user);
        $this->assertSame('driver', $user->role);
        $this->assertSame('google-driver-123', $user->google_id);
        $this->assertStringStartsWith('DRV-', (string) $user->driver_code);
    }

    public function test_google_callback_registers_new_customer_when_role_is_customer(): void
    {
        $abstractUser = Mockery::mock(SocialiteUser::class);
        $abstractUser->shouldReceive('getId')->andReturn('google-cust-456');
        $abstractUser->shouldReceive('getName')->andReturn('Customer Google');
        $abstractUser->shouldReceive('getEmail')->andReturn('customer.google@gmail.com');
        $abstractUser->shouldReceive('getAvatar')->andReturn('https://example.com/avatar2.jpg');

        Socialite::shouldReceive('driver->user')->once()->andReturn($abstractUser);

        $response = $this->withSession(['google_auth_role' => 'customer'])
            ->get('/auth/google/callback');

        $response->assertRedirect(route('home'));
        $this->assertAuthenticated();

        $user = User::where('email', 'customer.google@gmail.com')->first();
        $this->assertNotNull($user);
        $this->assertSame('customer', $user->role);
        $this->assertSame('google-cust-456', $user->google_id);
        $this->assertNull($user->driver_code);
    }
}
