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
    public function show(Project $project)
    {
        $userId = Auth::id();

        $existingMemberIds = $project->members()->pluck('users.id')->toArray();

        $friendsNotInProject = User::where('id', '!=', $userId)->whereIn('id', function($query) use ($userId) {
            $query->select('friend_id')->from('friendships')->where('user_id', $userId)->where('status', 'accepted')->union(DB::table('friendships')->select('user_id')->where('friend_id', $userId)->where('status', 'accepted'));
        })
        ->whereNotIn('id', $existingMemberIds)->get();
        $users = User::select('id', 'name', 'email')
        ->get();

        $project->load(['columns.tasks.assignees', 'members']);

        return Inertia::render('Projects/Show', [
            'project' => $project,
            'users' => $friendsNotInProject,
        ]);
        

    }

    // Update untuk memperbarui proyek
   public function reorder(Request $request)
   
   {
        $request->validate([
            'columns' => 'required|array',
            'columns.*.id' => 'required|exists:columns,id',
            'columns.*.tasks' => 'present|array',
            'columns.*.tasks.*.id' => 'required|exists:tasks,id',
            'columns.*.tasks.*.position' => 'required|integer',
        ]);


        DB::transaction(function () use ($request) {
            foreach ($request->columns as $columnData) {
                foreach ($columnData['tasks'] as $taskData) {
                    Task::where('id', $taskData['id'])->update([
                        'position' => $taskData['position'],
                        'column_id' => $columnData['id'],
                    ]);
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

        // Pastikan pembuat proyek langsung dianggap member yang sudah accepted
        $project->members()->syncWithoutDetaching([
            Auth::id() => ['status' => 'accepted'],
        ]);

        return redirect()->route('projects.index');
    }

    // Menghapus proyek
    public function destroy(Project $project)
    {
        // Pastikan hanya owner yang bisa menghapus proyek
        if ($project->user_id !== Auth::id()) {
            abort(403, 'Unauthorized');
        }

        $project->delete();
        return redirect()->route('projects.index');
    }

    // Menambahkan kolom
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
        $validated = $request->validate([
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
        $userId = Auth::id();

    // 1. Ambil proyek milik sendiri ATAU proyek orang lain yang sudah di ACCEPT
    $projects = Project::with('members')
        ->where('user_id', $userId)
        ->orWhereHas('members', function ($query) use ($userId) {
            $query->where('user_id', $userId)->where('project_user.status', 'accepted');
        })
        ->latest()
        ->get();

    // 2. Ambil khusus proyek yang mengundang tetapi statusnya masih PENDING
    $invitations = Project::with('owner')
        ->whereHas('members', function ($query) use ($userId) {
            $query->where('user_id', $userId)->where('project_user.status', 'pending');
        })
        ->latest()
        ->get();

    return Inertia::render('Projects/index', [
        'projects' => $projects,
        'invitations' => $invitations, // Kirimkan data undangan ke frontend index
        'dateFormat' => config('app.date_format'),
    ]);
    }

    // Menambahkan proyek
    public function create(): Response
    {
        return Inertia::render('Projects/Create');
    }

    // Edit proyek
    public function update(Request $request, Project $project)
    {
        // Pastikan hanya owner proyek yang dapat merubah data proyek ini
        if ($project->user_id !== Auth::id()) {
            abort(403, 'Unauthorized');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'nullable|date',
            'status' => 'required|string|in:ongoing,pending', 
        ]);

        $project->update([
            'name' => $validated['name'],
            'description' => $validated['description'],
            'deadline' => $validated['deadline'] ?? $project->deadline,
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Proyek berhasil diperbarui!');
    }
}
