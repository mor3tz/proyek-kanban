<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\InvitationMemberController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    // Route untuk menampilkan daftar proyek
    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');

    // Route untuk menambahkan proyek
    Route::get('/projects/create', [ProjectController::class, 'create'])->name('projects.create');

    // Endpoint
    Route::post('/projects', [ProjectController::class, 'store'])->name('projects.store');

    // Route untuk Invite member ke proyek
    Route::post('/projects/{project}/members', [InvitationMemberController::class, 'storeMember'])->name('members.store');

    // Route untuk menambahkan kolom
    Route::post('/projects/{project}/columns', [ProjectController::class, 'storeColumn'])->name('columns.store');

    // Route untuk menampilkan detail proyek
    Route::get('/projects/{project}', [ProjectController::class, 'show'])->name('projects.show');

    // Route untuk memperbarui urutan tugas
    Route::patch('/tasks/reorder', [ProjectController::class, 'reorder'])->name('tasks.reorder');

    // Route untuk menambahkan tugas
    Route::post('/tasks', [ProjectController::class, 'storeTask'])->name('tasks.store');

    // Route untuk menghapus tugas
    Route::delete('/tasks/{task}', [ProjectController::class, 'destroyTask'])->name('tasks.destroy');

    // Route untuk
    Route::put('/tasks/{task}', [ProjectController::class, 'updateTask'])->name('tasks.update');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';
