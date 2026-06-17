<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
public function share(Request $request): array
{
    return array_merge(parent::share($request), [
        // Array AUTH hanya berisi data user yang login saja
        'auth' => [
            'user' => $request->user(),
        ],

        // PERBAIKAN STRUKTUR: Sekarang sejajar dengan 'auth' agar terbaca oleh Header.jsx
        'friends' => function () use ($request) {
            if (!$request->user()) return [];

            $userId = $request->user()->id;

            $friends = User::where('id', '!=', $userId)
                ->whereIn('id', function($query) use ($userId) {
                    $query->select('friend_id')
                          ->from('friendships')
                          ->where('user_id', $userId)
                          ->where('status', 'accepted')
                          // PERBAIKAN 2: Melengkapi where('friend_id', $userId) pada union
                          ->union(DB::table('friendships')->select('user_id')->where('friend_id', $userId)->where('status', 'accepted'));
                          })
                          ->select('id', 'name', 'email','last_seen')
                          ->get();
    
            return $friends ->map(function ($friend) {
                $friend->is_online = Cache::has('user-is-online-' . $friend->id);
                return $friend;
            }); 
                         
        },

        'friendRequests' => function () use ($request) {
            // PERBAIKAN 1: Menggunakan tanda seru (!) agar tidak mengunci data saat user login
            if (!$request->user()) return [];

            return User::whereIn('id', function($query) use ($request) {
                $query->select('user_id')
                      ->from('friendships')
                      ->where('friend_id', $request->user()->id)
                      ->where('status', 'pending');
            })
            ->select('id', 'name', 'email')
            ->get();
        },
        
        'invitations' => $request->user()
            ? $request->user()
                ->projects()
                ->with('owner')
                ->wherePivot('status', 'pending')
                ->select('projects.id', 'projects.name', 'projects.user_id', 'projects.created_at')
                ->withPivot('created_at')
                ->get()
            : [],
    ]);
}
}