<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInspectionRequest;
use App\Http\Requests\UpdateInspectionRequest;
use App\Models\Inspection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InspectionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $inspections = Inspection::query()
            ->with(['facility:id,name,location', 'inspector:id,name,email'])
            ->when($request->filled('facility_id'), fn ($query) => $query->where('facility_id', $request->integer('facility_id')))
            ->when($request->filled('status'), fn ($query) => $query->where('status', (string) $request->string('status')))
            ->when($request->filled('from'), fn ($query) => $query->whereDate('inspected_at', '>=', $request->date('from')))
            ->when($request->filled('to'), fn ($query) => $query->whereDate('inspected_at', '<=', $request->date('to')))
            ->latest('inspected_at')
            ->paginate(min($request->integer('per_page', 15), 100));

        return response()->json($inspections);
    }

    public function store(StoreInspectionRequest $request): JsonResponse
    {
        $inspection = Inspection::create($request->validated());

        return response()->json([
            'message' => 'Inspection created successfully.',
            'data' => $inspection->load(['facility:id,name,location', 'inspector:id,name,email']),
        ], 201);
    }

    public function show(Inspection $inspection): JsonResponse
    {
        return response()->json([
            'data' => $inspection->load([
                'facility:id,name,location',
                'inspector:id,name,email',
                'complaints:id,inspection_id,title,status,priority',
            ]),
        ]);
    }

    public function update(UpdateInspectionRequest $request, Inspection $inspection): JsonResponse
    {
        $inspection->update($request->validated());

        return response()->json([
            'message' => 'Inspection updated successfully.',
            'data' => $inspection->fresh()->load(['facility:id,name,location', 'inspector:id,name,email']),
        ]);
    }

    public function destroy(Inspection $inspection): JsonResponse
    {
        $inspection->delete();

        return response()->json(null, 204);
    }
}

