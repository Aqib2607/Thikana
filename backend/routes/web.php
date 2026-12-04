<?php

use App\Http\Controllers\FrontendGatewayController;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;

/*
|--------------------------------------------------------------------------
| Web Routes - Same-Origin Frontend Integration
|--------------------------------------------------------------------------
|
| Primary entry points for the Thikana frontend application. Non-API web
| requests are routed to the frontend runtime, preserving same-origin
| semantics for authentication, API calls, and nested client routes.
|
| Stateless gateway serving skips session/cookie middleware so static HTML,
| Open Graph tags, and asset bundles never incur database session round-trips
| or emit Set-Cookie / Cache-Control: private headers that slow or block
| social link-preview crawlers (WhatsApp, Messenger, LinkedIn, etc.).
|
*/

Route::withoutMiddleware([
    EncryptCookies::class,
    AddQueuedCookiesToResponse::class,
    StartSession::class,
    ShareErrorsFromSession::class,
    PreventRequestForgery::class,
])->group(function () {
    Route::get('/', [FrontendGatewayController::class, 'handle'])->name('home');
    Route::get('/login', [FrontendGatewayController::class, 'handle'])->name('login');
    Route::fallback([FrontendGatewayController::class, 'handle'])->name('frontend.fallback');
});
