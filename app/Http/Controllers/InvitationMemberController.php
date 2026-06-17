<?php

namespace App\Http\Controllers;

use App\Models\Project;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class InvitationMemberController extends Controller
{
    //
    public function storeMember(Request $request, Project $project)
    {

        $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        // jika undang diri sendiri, batalkan proses
        if ($request->user_id == Auth::id()) {
            return back()->withErrors(['user_id' => 'You cannot invite yourself.']);
        }

        $project->members()->attach([

            $request->user_id => ['status' => 'pending']

        ]);

        return back()->with('success', 'Undangan berhasil dikirim!');
    }

    // Update untuk menerima undangan
    public function acceptInvitation(Request $request, Project $project)
    {
        $project->members()->syncWithoutDetaching([
            Auth::id() => ['status' => 'accepted'],
        ]);

        return redirect()
            ->route('projects.index')
            ->with('success', 'Anda telah bergabung dengan proyek!');
    }

    // Update untuk menolak undangan
    public function rejectInvitation(Request $request, Project $project)
    {
        $project->members()->detach(Auth::id());

        return redirect()
            ->route('projects.index')
            ->with('success', 'Anda telah menolak undangan proyek!');
    }
}
