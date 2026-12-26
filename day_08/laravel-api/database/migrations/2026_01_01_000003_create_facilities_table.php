<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facilities', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('department_id')->constrained()->restrictOnDelete();
            $table->string('name', 160);
            $table->string('location', 200);
            $table->string('type', 80);
            $table->string('status', 30)->default('active');
            $table->unsignedInteger('capacity')->nullable();
            $table->date('opened_at')->nullable();
            $table->timestamps();
            $table->index('department_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facilities');
    }
};

