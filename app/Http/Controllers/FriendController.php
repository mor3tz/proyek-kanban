<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use App\Models\Friendship;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;


class FriendController extends Controller
{
    // Mencari user lain berdasarkan email atau nama secara real-time
    public function search(Request $request) {
        $search = $request->query('q');
        $currentUserId = Auth::id();

        if (empty($search)) return response()->json([]);

        $users = User::where('id', '!=', $currentUserId)
            ->where(function($query) use ($search){
                // PERBAIKAN 1: Tanda % di awal dan di akhir kata kunci
                $keyword =  "%" . strtolower($search) . "%";   
                $query->where(DB::raw('LOWER(name)'), 'LIKE', $keyword)
                      ->orWhere(DB::raw('LOWER(email)'), 'LIKE', $keyword);
            })
            ->select('id', 'name', 'email')
            ->limit(5)
            ->get();

        $users->transform(function($user) use ($currentUserId) {
            $friendship = Friendship::where(function($q) use ($currentUserId, $user) {
                $q->where('user_id', $currentUserId)->where('friend_id', $user->id);
            })->orWhere(function($q) use ($currentUserId, $user) {
                $q->where('user_id', $user->id)->where('friend_id', $currentUserId);
            })->first();

            // PERBAIKAN 2 & 3: Gunakan null murni & hapus double dollar ($$)
            $user->friendship_status = $friendship ? $friendship->status : null;
            $user->is_sender = $friendship ? ($friendship->user_id == $currentUserId) : false;
            return $user;
        });

        return response()->json($users);
    }

    // Mengirim permintaan pertemanan baru (status pending)
    public function addFriend(Request $request) {
        $request->validate([
            'friend_id' => 'required|exists:users,id'
        ]);

        $userId = Auth::id();
        $friendId = $request->friend_id;

        $exists = Friendship::where(function($q) use ($userId, $friendId) {
            $q->where('user_id', $userId)->where('friend_id', $friendId);
        })->orWhere(function($q) use ($userId, $friendId) {
            $q->where('user_id', $friendId)->where('friend_id', $userId);
        })->first();

        if (!$exists) {
            Friendship::create([
                'user_id' => $userId,
                'friend_id' => $friendId,
                'status' => 'pending'
            ]);
        } else if ($exists->status === 'rejected'){
            if ($exists->user_id === $userId) {
                $exists->update(['status' => 'pending']);
            }
        }
        return back();
    }

    // Menerima permintaan pertemanan (Update status ke accepted)
    public function acceptFriend(Request $request) {
        $request->validate(['friend_id' => 'required|exists:users,id']);

        // PERBAIKAN 4: Koreksi snake_case nama variabel & auth()->id()
        Friendship::where('user_id', $request->friend_id)
                  ->where('friend_id', Auth::id())
                  ->update(['status' => 'accepted']);
                  
        return back();
    }

    // Menolak permintaan pertemanan (Update status ke rejected)
    public function rejectFriend(Request $request) {
        $request->validate(['friend_id' => 'required|exists:users,id']);

        // PERBAIKAN 5: Koreksi nama kolom target ('friend_id' untuk penerima)
        Friendship::where('user_id', $request->friend_id)
                  ->where('friend_id', Auth::id())
                  ->update(['status' => 'rejected']);
                  
        return back();
    }

    public function index()
    {
        $userId = Auth::id();
        $friends = User::where('id', '!=', $userId)
        -> whereIn('id', function($query) use ($userId){
            $query->select('friend_id')->from('friendships')->where('user_id', $userId)->where('status', 'accepted')
            ->union(DB::table('friendships')->select('user_id')->where('friend_id', $userId)->where('status', 'accepted'));
        })
        ->get()
        ->map(function($friend) {
            $friend->is_online = Cache::has('user-is-online-' . $friend->id);
            return $friend;
        });
        return Inertia::render('Friends/Index', [
            'allFriends' => $friends
        ]);
    }
}