<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->text('address')->nullable()->after('phone');
            $table->string('gender', 20)->nullable()->after('address');
            $table->date('birth_date')->nullable()->after('gender');
            $table->string('bio', 255)->nullable()->after('birth_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['address', 'gender', 'birth_date', 'bio']);
        });
    }
};
