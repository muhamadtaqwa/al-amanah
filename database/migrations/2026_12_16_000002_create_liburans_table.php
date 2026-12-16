<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('liburans', function (Blueprint $table) {
            $table->id();
            $table->string('nis');
            $table->string('nama_liburan');
            $table->date('tanggal_pulang');
            $table->date('tanggal_kembali')->nullable();
            $table->string('penjemput', 100)->nullable();
            $table->string('keterangan', 255)->nullable();
            $table->timestamps();

            $table->foreign('nis')->references('nis')->on('santris')->onDelete('cascade');
            $table->index(['nis', 'tanggal_pulang']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('liburans');
    }
};
