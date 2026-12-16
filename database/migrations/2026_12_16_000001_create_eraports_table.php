<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('eraports', function (Blueprint $table) {
            $table->id();
            $table->string('nis');
            $table->string('judul');
            $table->string('semester', 20);
            $table->string('tahun_ajaran', 30);
            $table->string('file_path');
            $table->string('file_name');
            $table->unsignedInteger('file_size')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->foreign('nis')->references('nis')->on('santris')->onDelete('cascade');
            $table->index(['nis', 'semester', 'tahun_ajaran']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('eraports');
    }
};
