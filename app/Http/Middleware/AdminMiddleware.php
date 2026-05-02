<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse)  $next
     * @return \Illuminate\Http\Response|\Illuminate\Http\RedirectResponse
     */
    public function handle(Request $request, Closure $next)
    {
        if (!$request->user() || !$request->user()->isAdmin()) {
            // Log helpful debug info for denied admin requests (avoid full token logging)
            Log::warning('AdminMiddleware: access denied', [
                'has_user_object' => $request->user() ? true : false,
                'auth_header_present' => $request->header('Authorization') ? true : false,
                'auth_header_snippet' => $request->header('Authorization') ? substr($request->header('Authorization'), 0, 40) : null,
                'user_id' => $request->user() ? $request->user()->id : null,
                'user_role' => $request->user() ? $request->user()->role : null,
                'path' => $request->path(),
            ]);

            return response()->json([
                'message' => 'Unauthorized. Admin access required.',
            ], 403);
        }

        return $next($request);
    }
}
