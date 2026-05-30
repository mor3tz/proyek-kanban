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
        $project->load(['owner', 'members', 'columns.tasks.assignees']);
        $users = User::select('id', 'name', 'email')->get();
        return Inertia::render('Projects/Show', [
            'project' => $project,
            'users' => $users
        ]);
    }

    // Update untuk memperbarui proyek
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
                    Task::whereKey($taskData['id'])->update(['position' => $index]);
                }
            }
        });
        return back();
    }

    // Store untuk menambahkan proyek
    public function store(Request $request)
    {

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'nullable|date',
            'status' => 'nullable|string',
        ]);

        // otomatis tambahkan creator sebagai member
        $project =  Project::create([
            'name' => $data['name'],
            'description' => $data['description'],
            'deadline' => $data['deadline'],
            'status' => $data['status'],
            'user_id' => Auth::id(),
        ]);

        // $project = Project::where('name', $data['name'])->first();
        $project->members()->attach(Auth::id());

        return redirect()->route('projects.index');
    }

    public function storeColumn(Request $request, Project $project)
    {
        $validate = $request->validate([
            'title' => 'required|string|max:255',
        ]);

        $validate['position'] = $project->columns()->count();

        $project->columns()->create($validate);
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
        $taskData = collect($validate)->except('user_id')->toArray();
        $task = $column->tasks()->create($taskData);

        if ($request->filled('user_id')) {

            $task->assignees()->attach([$request->user_id]);
        }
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
        $validated = $request->validated([
            'title' => 'required|string|max:255',
            'user_id' => 'nullable|exists:users,id',
            'description' => 'nullable|string',
            'label' => 'nullable|string|max:100',
            'label_color' => 'nullable|string|max:255',
            'priority' => 'nullable|string|max:100',
            'status' => 'nullable|string|max:100',
        ]);

        $taskData = collect($validated)->except('user_id')->toArray();
        $task->update($taskData);

        if ($request->filled('user_id')) {

            $task->assignees()->sync([$request->user_id]);
        } else {
            $task->assignees()->detach();
        }

        return back();
    }

    //  Menampilkan daftar proyek
    public function index(): Response
    {
        $projects = Project::with('members')->where('user_id', Auth::id())->orWhereHas('members', function ($query) {
            $query->where('user_id', Auth::id());
        })->latest()->get();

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

}
