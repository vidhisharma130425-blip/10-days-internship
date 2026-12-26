<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreComplaintRequest;
use App\Http\Requests\UpdateComplaintRequest;
use App\Models\Complaint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ComplaintController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $complaints = Complaint::query()
            ->with(['facility:id,name,location', 'reporter:id,name,email', 'assignee:id,name,email'])
            ->when($request->filled('facility_id'), fn ($query) => $query->where('facility_id', $request->integer('facility_id')))
            ->when($request->filled('status'), fn ($query) => $query->where('status', (string) $request->string('status')))
            ->when($request->filled('priority'), fn ($query) => $query->where('priority', (string) $request->string('priority')))
            ->latest()
            ->paginate(min($request->integer('per_page', 15), 100));

        return response()->json($complaints);
    }

    public function store(StoreComplaintRequest $request): JsonResponse
    {
        $complaint = Complaint::create($request->validated());

        return response()->json([
            'message' => 'Complaint created successfully.',
            'data' => $complaint->load(['facility:id,name,location', 'reporter:id,name,email', 'assignee:id,name,email']),
        ], 201);
    }

    public function show(Complaint $complaint): JsonResponse
    {
        return response()->json([
            'data' => $complaint->load([
                'facility:id,name,location',
                'inspection:id,facility_id,inspected_at,score,status',
                'reporter:id,name,email',
                'assignee:id,name,email',
            ]),
        ]);
    }

    public function update(UpdateComplaintRequest $request, Complaint $complaint): JsonResponse
    {
        $complaint->update($request->validated());

        return response()->json([
            'message' => 'Complaint updated successfully.',
            'data' => $complaint->fresh()->load(['facility:id,name,location', 'reporter:id,name,email', 'assignee:id,name,email']),
        ]);
    }

    public function destroy(Complaint $complaint): JsonResponse
    {
        $complaint->delete();

        return response()->json(null, 204);
    }
}

