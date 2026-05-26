<?php

namespace App\Http\Controllers;

use App\Models\Project;

use Illuminate\Http\Request;

class InvitationMemberController extends Controller
{
    //
    public function storeMember(Request $request, Project $project)
    {

        $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        $project->members()->syncWithoutDetaching([

            $request->user_id
        ]);

        return back()->with('success', 'Member berhasil ditambahkan');
    }
}
