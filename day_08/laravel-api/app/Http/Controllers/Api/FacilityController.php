<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFacilityRequest;
use App\Http\Requests\UpdateFacilityRequest;
use App\Models\Facility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FacilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $facilities = Facility::query()
            ->with('department:id,name,code')
            ->withCount(['inspections', 'complaints'])
            ->when($request->filled('department_id'), fn ($query) => $query->where('department_id', $request->integer('department_id')))
            ->when($request->filled('status'), fn ($query) => $query->where('status', (string) $request->string('status')))
            ->when($request->filled('search'), function ($query) use ($request): void {
                $search = '%'.$request->string('search').'%';
                $query->where(fn ($nested) => $nested
                    ->where('name', 'like', $search)
                    ->orWhere('location', 'like', $search)
                    ->orWhere('type', 'like', $search));
            })
            ->latest('id')
            ->paginate(min($request->integer('per_page', 15), 100));

        return response()->json($facilities);
    }

    public function store(StoreFacilityRequest $request): JsonResponse
    {
        $facility = Facility::create($request->validated());

        return response()->json([
            'message' => 'Facility created successfully.',
            'data' => $facility->load('department:id,name,code'),
        ], 201);
    }

    public function show(Facility $facility): JsonResponse
    {
        return response()->json([
            'data' => $facility->load([
                'department:id,name,code',
                'inspections.inspector:id,name,email',
                'complaints.reporter:id,name,email',
                'complaints.assignee:id,name,email',
            ]),
        ]);
    }

    public function update(UpdateFacilityRequest $request, Facility $facility): JsonResponse
    {
        $facility->update($request->validated());

        return response()->json([
            'message' => 'Facility updated successfully.',
            'data' => $facility->fresh()->load('department:id,name,code'),
        ]);
    }

    public function destroy(Facility $facility): JsonResponse
    {
        $facility->delete();

        return response()->json(null, 204);
    }
}

