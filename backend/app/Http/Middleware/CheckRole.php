<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    // app/Http/Middleware/CheckRole.php
public function handle($request, Closure $next, string $role)
{
    if (auth()->user()->role !== $role) {
        return response()->json(['message' => 'Accès non autorisé'], 403);
    }
    return $next($request);
}
}
