<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Project;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat User dummy untuk Login
        $user = User::firstOrCreate(
            [
                'email' => 'zainal@example.com'
            ],
            [
                'name' => 'Zainal Ilmi',
                'password' => Hash::make('password123'), // Password untuk login 
            ]
        );

        // 2. Buat Project Baru untuk User tersebut
        $project = Project::create([
            'name' => 'Aplikasi E-Commerce Keren',
            'description' => 'Proyek pengembangan web e-commerce skala besar.',
            'deadline' => now()->addDays(30),
            'status' => 'In Progress',
            'user_id' => $user->id,
        ]);

        // 3. Buat Kolom-Kolomnya
        $todo = $project->columns()->create(['title' => 'To Do', 'position' => 0]);
        $inprogress = $project->columns()->create(['title' => 'In Progress', 'position' => 1]);
        $done = $project->columns()->create(['title' => 'Done', 'position' => 2]);

        // 5. Buat Tugas-Tugasnya (Tasks)
        $todo->tasks()->create([
            'title' => 'Desain Database',
            'description' => 'Merancang ERD dan tabel migration untuk produk.',
            'position' => 0,
            'priority' => 'Low',
            'status' => 'Not Started',
            'created_at' => now()->subDays(3),
        ]);

        $inprogress->tasks()->create([
            'title' => 'Setup Laravel & Breeze',
            'description' => 'Inisialisasi project dan setup autentikasi frontend.',
            'position' => 0,
            'priority' => 'Medium',
            'status' => 'On Track',
            'created_at' => now()->subDays(1),
        ]);

        $done->tasks()->create([
            'title' => 'Slicing UI Landing Page',
            'description' => 'Membuat halaman depan menggunakan Tailwind CSS.',
            'position' => 0,
            'priority' => 'High',
            'status' => 'In Research',
            'created_at' => now()->subDays(1),
        ]);
    }
}
