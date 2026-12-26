<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $configuredToken = (string) config('app.day08_api_token', env('DAY08_API_TOKEN'));
        $providedToken = (string) $request->bearerToken();

        if ($configuredToken === '' || ! hash_equals($configuredToken, $providedToken)) {
            return response()->json([
                'message' => 'A valid Bearer token is required.',
            ], 401);
        }

        return $next($request);
    }
}

