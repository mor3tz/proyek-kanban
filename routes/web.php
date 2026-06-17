<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FriendController;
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
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Route untuk menampilkan daftar proyek
    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');

    // Route untuk menambahkan proyek
    Route::get('/projects/create', [ProjectController::class, 'create'])->name('projects.create');

    // Route untuk mengedit proyek
    Route::put('/projects/{project}', [ProjectController::class, 'update'])->name('projects.update');

    // Route untuk menghapus proyek
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy'])->name('projects.destroy');

    // Endpoint
    Route::post('/projects', [ProjectController::class, 'store'])->name('projects.store');

    // Route untuk Invite member ke proyek
    Route::post('/projects/{project}/members', [InvitationMemberController::class, 'storeMember'])->name('members.store');

    // 🌟 TAMBAHKAN DUA BARIS INI:
Route::post('/projects/{project}/members/accept', [InvitationMemberController::class, 'acceptInvitation'])->name('members.accept');
Route::post('/projects/{project}/members/reject', [InvitationMemberController::class, 'rejectInvitation'])->name('members.reject');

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

    // Route untuk memperbarui tugas
    Route::put('/tasks/{task}', [ProjectController::class, 'updateTask'])->name('tasks.update');

    // Route untuk menampilkan daftar teman
    Route::get('/friends/search', [FriendController::class, 'search'])->name('friends.search');
    Route::get('/friends', [FriendController::class, 'index'])->name('friends.index');
    Route::post('/friends/add', [FriendController::class, 'addFriend'])->name('friends.add');
    Route::post('friends/accept', [FriendController::class, 'acceptFriend'])->name('friends.accept');
    Route::post('friends/reject', [FriendController::class, 'rejectFriend'])->name('friends.reject');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';
