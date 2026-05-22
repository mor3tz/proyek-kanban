<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;


class ProjectSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::first(); // Ambil user pertama untuk dijadikan owner proyek

        if (!$user) {
            $this->command->info('Silahkan register akun dulu sebelum menjalankan seeder ini.');
        }

        // Buat beberapa proyek dengan kolom dan tugas
        $project = Project::create([
            'name' => 'Aplikasi E-commerce Keren',
            'description' => 'Proyek untuk membuat aplikasi e-commerce dengan fitur lengkap.',
            'user_id' => $user->id,
        ]);

        // Tambahkan kolom dan tugas ke proyek pertama
        $todo = $project->columns()->create(['title' => 'To Do', 'position' => 0]);
        $inprogress = $project->columns()->create(['title' => 'In Progress', 'position' => 1]);
        $done = $project->columns()->create(['title' => 'Done', 'position' => 2]);

        // Tambahkan tugas ke kolom To Do
        $todo->tasks()->create([
            'title' => 'Rancang UI/UX',
            'description' => 'Buat desain antarmuka pengguna yang menarik dan mudah digunakan.',
            'position' => 0,
        ]);

        $inprogress->tasks()->create([
            'title' => 'Implementasi Backend',
            'description' => 'Bangun API dan logika bisnis untuk aplikasi e-commerce.',
            'position' => 0,
        ]);

        $done->tasks()->create([
            'title' => 'Setup Proyek',
            'description' => 'Inisialisasi proyek dengan struktur dasar dan konfigurasi.',
            'position' => 0,
        ]);
    }
}
