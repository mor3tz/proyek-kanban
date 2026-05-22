<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\User;
use App\Models\Task;
use App\Models\Column;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    // Menampilkan detail proyek
    public function show(Project $project): Response
    {
        //Eager load columns, tasks, and assigned users to minimize queries
        $project->load(['columns.tasks.assignees']);
        $users = User::select('id', 'name', 'email')->get();
        return Inertia::render('Projects/Show', [
            'project' => $project,
            'users' => $users
        ]);
    }

    // Update the order of tasks in a column
    public function reorder(Request $request)
    {
        $request->validate([
            'columns' => 'required|array',
        ]);

        // Menggunakan transaction agar data aman dan konsisten
        DB::transaction(function () use ($request) {
            foreach ($request->columns as $column) {
                // Looping melalui setiap kolom
                foreach ($column['tasks'] as $index => $taskData) {
                    Task::where('id', $taskData['id'])->update(['column_id' => $column['id'], 'position' => $index]);
                }
            }
        });
        return back();
    }

    // Menambahkan task
    public function storeTask(Request $request)
    {
        $validate = $request->validate([
            'column_id' => 'required|exists:columns,id',
            'user_id' => 'nullable|exists:users,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'label' => 'nullable|string|max:100',
            'label_color' => 'nullable|string|max:255',
            'priority' => 'nullable|string|max:100',
            'status' => 'nullable|string|max:100',
        ]);

        // Ambil kolom terkait untuk menghitung posisi task terakhir
        $column = Column::findOrFail($request->column_id);

        // Posisi baru adalah jumlah task di kolom tersebut
        $validate['position'] = $column->tasks()->count();

        // Simpan data task baru ke db
        $column->tasks()->create($validate);

        return back();
    }

    // Menghapus task
    public function destroyTask(Task $task)
    {
        $task->delete();
        return back();
    }

    // Memperbarui task
    public function updateTask(Request $request, Task $task)
    {
        $validate = $request->validate([
            'title' => 'required|string|max:255',
            'user_id' => 'nullable|exists:users,id',
            'description' => 'nullable|string',
            'label' => 'nullable|string|max:100',
            'label_color' => 'nullable|string|max:255',
            'priority' => 'nullable|string|max:100',
            'status' => 'nullable|string|max:100',
        ]);

        $task->update($validate);
        return back();
    }

    //  Menampilkan daftar proyek
    public function index(): Response
    {
        $projects = Project::where('user_id', Auth::id())->latest()->get();
        return Inertia::render('Projects/index', [
            'projects' => $projects,
            'dateFormat' => config('app.date_format'),
        ]);
    }

    // Menambahkan proyek
    public function create(): Response
    {
        return Inertia::render('Projects/Create');
    }

    // Simpan proyek
    public function store(Request $request)
    {

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'nullable|date',
            'status' => 'nullable|string',
        ]);

        $data['user_id'] = Auth::id();

        Project::create($data);
        return redirect()->route('projects.index');
    }
}
