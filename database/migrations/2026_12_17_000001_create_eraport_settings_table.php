<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('eraport_settings', function (Blueprint $table) {
            $table->id();
            $table->dateTime('buka_mulai')->nullable();
            $table->dateTime('buka_selesai')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('eraport_settings');
    }
};
