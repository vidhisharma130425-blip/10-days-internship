<?php

use App\Http\Controllers\Api\ComplaintController;
use App\Http\Controllers\Api\FacilityController;
use App\Http\Controllers\Api\InspectionController;
use Illuminate\Support\Facades\Route;

Route::middleware('api.token')->group(function (): void {
    Route::apiResource('facilities', FacilityController::class);
    Route::apiResource('inspections', InspectionController::class);
    Route::apiResource('complaints', ComplaintController::class);
});

