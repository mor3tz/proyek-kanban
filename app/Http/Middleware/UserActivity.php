<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use App\Models\User;
use Symfony\Component\HttpFoundation\Response;

class UserActivity
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {

        if (Auth::check())
            {
                $expiresAt = now()->addMinutes(1);
                Cache::put('user-is-online-' . Auth::id(), true, $expiresAt);

                User::where('id', Auth::id())->update(['last_seen' => now()]);
            }

        return $next($request);
    }
}
