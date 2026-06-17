<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Task;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Summary of index
     * @return \Inertia\Response
     */
    public function index(): Response
    {
        $userId = Auth::id();
        $today = Carbon::today();
        $upcomingDeadline = (clone $today)->addDays(7);

        $accessibleProjects = Project::query()->where(function ($query) use ($userId) {
            $query->where('user_id', $userId)->orWhereHas('members', function ($memberQuery) use ($userId) {
                $memberQuery->where('user_id', $userId)->where('project_user.status', 'accepted');
            });
        });

        $pendingInvitations = Project::whereHas('members', function ($query) use ($userId) {
            $query->where('user_id', $userId)->where('project_user.status', 'pending');
        })->count();

        $activeProjects = (clone $accessibleProjects)->count();

        $deadlineSoonProjects = (clone $accessibleProjects)
            ->whereNotNull('deadline')
            ->whereBetween('deadline', [$today, $upcomingDeadline])
            ->count();

        $totalTasks = Task::whereHas('column.project', function ($query) use ($userId) {
            $query->where('user_id', $userId)->orWhereHas('members', function ($memberQuery) use ($userId) {
                $memberQuery->where('user_id', $userId)->where('project_user.status', 'accepted');
            });
        })->count();

        $recentProjects = (clone $accessibleProjects)
            ->with(['owner:id,name', 'columns.tasks'])
            ->latest('updated_at')
            ->take(3)
            ->get(['id', 'name', 'description', 'deadline', 'status', 'created_at', 'updated_at', 'user_id'])
            ->map(function ($project) {
                $taskCount = $project->columns->sum(function ($column) {
                    return $column->tasks->count();
                });

                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'description' => $project->description,
                    'status' => $project->status ?: 'active',
                    'deadline' => $project->deadline
                        ? Carbon::parse($project->deadline)->format('d M Y')
                        : 'Belum ditentukan',
                    'taskCount' => $taskCount,
                    'memberName' => $project->owner?->name ?? 'Unknown',
                    'progress' => $this->calculateProgress($project->created_at, $project->deadline),
                    'updatedAt' => $project->updated_at->timestamp,
                ];
            });

        $recentTasks = Task::with(['column.project:id,name'])
            ->whereHas('column.project', function ($query) use ($userId) {
                $query->where('user_id', $userId)->orWhereHas('members', function ($memberQuery) use ($userId) {
                    $memberQuery->where('user_id', $userId)->where('project_user.status', 'accepted');
                });
            })
            ->latest('updated_at')
            ->take(5)
            ->get();

        $activityFeed = collect()
            ->merge($recentProjects->map(function ($project) {
                return [
                    'title' => 'Project ' . $project['name'] . ' updated',
                    'meta' => Carbon::createFromTimestamp($project['updatedAt'])->diffForHumans() . ' · ' . $project['memberName'],
                    'tone' => 'bg-sky-100 text-sky-700',
                    'timestamp' => $project['updatedAt'],
                ];
            }))
            ->merge($recentTasks->map(function ($task) {
                return [
                    'title' => 'Task ' . $task->title . ' updated',
                    'meta' => $task->updated_at->diffForHumans() . ' · ' . ($task->column?->project?->name ?? 'Unknown project'),
                    'tone' => 'bg-emerald-100 text-emerald-700',
                    'timestamp' => $task->updated_at->timestamp,
                ];
            }))
            ->sortByDesc('timestamp')
            ->take(4)
            ->map(function ($item) {
                unset($item['timestamp']);

                return $item;
            })
            ->values();

        $summaryCards = [
            [
                'label' => 'Active projects',
                'value' => $activeProjects,
                'note' => $deadlineSoonProjects . ' projects due soon',
                'tone' => 'from-[#1772A7] to-sky-500',
                'icon' => 'ri-kanban-view',
            ],
            [
                'label' => 'Tasks in progress',
                'value' => $totalTasks,
                'note' => 'Across all accessible projects',
                'tone' => 'from-emerald-500 to-emerald-400',
                'icon' => 'ri-task-line',
            ],
            [
                'label' => 'Deadline soon',
                'value' => $deadlineSoonProjects,
                'note' => 'Needs attention this week',
                'tone' => 'from-amber-500 to-orange-400',
                'icon' => 'ri-alarm-warning-line',
            ],
            [
                'label' => 'Team updates',
                'value' => $activityFeed->count(),
                'note' => $pendingInvitations . ' pending invitations',
                'tone' => 'from-slate-700 to-slate-500',
                'icon' => 'ri-message-3-line',
            ],
        ];

        $projectProgress = $recentProjects->map(function ($project) {
            return [
                'name' => $project['name'],
                'progress' => $project['progress'],
                'status' => $this->progressLabel($project['progress']),
            ];
        });

        return Inertia::render('Dashboard', [
            'summaryCards' => $summaryCards,
            'activityFeed' => $activityFeed,
            'projectProgress' => $projectProgress,
            'recentProjects' => $recentProjects,
            'dashboardMeta' => [
                'activeProjects' => $activeProjects,
                'totalTasks' => $totalTasks,
                'deadlineSoonProjects' => $deadlineSoonProjects,
                'pendingInvitations' => $pendingInvitations,
            ],
        ]);
    }

    private function calculateProgress(Carbon $createdAt, $deadline): int
    {
        if (! $deadline) {
            return 50;
        }

        $start = $createdAt->copy()->startOfDay();
        $end = Carbon::parse($deadline)->endOfDay();

        if ($end->lessThanOrEqualTo($start)) {
            return 100;
        }

        $elapsed = $start->diffInSeconds(now(), false);
        $total = max($start->diffInSeconds($end), 1);
        $clampedElapsed = max(0, min($elapsed, $total));

        return (int) round(($clampedElapsed / $total) * 100);
    }

    private function progressLabel(int $progress): string
    {
        if ($progress >= 80) {
            return 'On track';
        }

        if ($progress >= 50) {
            return 'Needs review';
        }

        return 'At risk';
    }
}
