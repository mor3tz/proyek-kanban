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
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('column_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->integer('position')->default(0);
            // $table->date('due_date')->nullable();
            // $table->enum('status', ['Not Started', 'On Track', 'In Research', 'Completed'])->nullable();
            $table->enum('priority', ['low', 'medium', 'high'])->nullable();
            // $table->string('label')->nullable();
            // $table->string('label_color')->nullable();
            // $table->integer('task_count')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
