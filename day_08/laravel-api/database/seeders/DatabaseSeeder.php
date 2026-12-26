<?php

namespace Database\Seeders;

use App\Models\Complaint;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Facility;
use App\Models\Inspection;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = collect([
            ['id' => 1, 'name' => 'Aarav Mehta', 'email' => 'aarav@example.test', 'role' => 'admin'],
            ['id' => 2, 'name' => 'Nisha Rao', 'email' => 'nisha@example.test', 'role' => 'inspector'],
            ['id' => 3, 'name' => 'Kabir Shah', 'email' => 'kabir@example.test', 'role' => 'staff'],
            ['id' => 4, 'name' => 'Maya Iyer', 'email' => 'maya@example.test', 'role' => 'staff'],
        ])->mapWithKeys(fn (array $user): array => [$user['id'] => User::updateOrCreate(['email' => $user['email']], $user)]);

        $departments = collect([
            ['id' => 1, 'name' => 'Operations', 'code' => 'OPS'],
            ['id' => 2, 'name' => 'Engineering', 'code' => 'ENG'],
            ['id' => 3, 'name' => 'Human Resources', 'code' => 'HR'],
        ])->mapWithKeys(fn (array $department): array => [$department['id'] => Department::updateOrCreate(['code' => $department['code']], $department)]);

        Employee::upsert([
            ['id' => 1, 'user_id' => $users[1]->id, 'department_id' => $departments[1]->id, 'employee_code' => 'EMP-001', 'job_title' => 'Operations Manager', 'salary' => 92000, 'hired_at' => '2020-04-15', 'status' => 'active'],
            ['id' => 2, 'user_id' => $users[2]->id, 'department_id' => $departments[2]->id, 'employee_code' => 'EMP-002', 'job_title' => 'Safety Inspector', 'salary' => 78000, 'hired_at' => '2021-08-02', 'status' => 'active'],
            ['id' => 3, 'user_id' => $users[3]->id, 'department_id' => $departments[2]->id, 'employee_code' => 'EMP-003', 'job_title' => 'Facilities Engineer', 'salary' => 86500, 'hired_at' => '2019-11-18', 'status' => 'active'],
            ['id' => 4, 'user_id' => $users[4]->id, 'department_id' => $departments[3]->id, 'employee_code' => 'EMP-004', 'job_title' => 'People Specialist', 'salary' => 69000, 'hired_at' => '2022-01-10', 'status' => 'active'],
        ], ['employee_code'], ['user_id', 'department_id', 'job_title', 'salary', 'hired_at', 'status']);

        $facilities = collect([
            ['id' => 1, 'department_id' => $departments[1]->id, 'name' => 'Central Cafeteria', 'location' => 'Building A - Ground Floor', 'type' => 'cafeteria', 'status' => 'active', 'capacity' => 180, 'opened_at' => '2018-06-01'],
            ['id' => 2, 'department_id' => $departments[2]->id, 'name' => 'North Wing Laboratory', 'location' => 'Building B - Level 2', 'type' => 'laboratory', 'status' => 'active', 'capacity' => 36, 'opened_at' => '2020-09-12'],
            ['id' => 3, 'department_id' => $departments[2]->id, 'name' => 'Server Room 01', 'location' => 'Building B - Basement', 'type' => 'server-room', 'status' => 'active', 'capacity' => 8, 'opened_at' => '2017-03-22'],
            ['id' => 4, 'department_id' => $departments[3]->id, 'name' => 'Wellness Room', 'location' => 'Building C - Level 1', 'type' => 'wellness', 'status' => 'maintenance', 'capacity' => 20, 'opened_at' => '2021-05-07'],
        ])->mapWithKeys(fn (array $facility): array => [$facility['id'] => Facility::updateOrCreate(['id' => $facility['id']], $facility)]);

        $inspections = collect([
            ['id' => 1, 'facility_id' => $facilities[1]->id, 'inspector_id' => $users[2]->id, 'inspected_at' => '2026-01-10', 'score' => 92, 'status' => 'passed', 'notes' => 'Clean and safely stocked.'],
            ['id' => 2, 'facility_id' => $facilities[2]->id, 'inspector_id' => $users[2]->id, 'inspected_at' => '2026-01-12', 'score' => 68, 'status' => 'failed', 'notes' => 'Ventilation service is overdue.'],
            ['id' => 3, 'facility_id' => $facilities[3]->id, 'inspector_id' => $users[2]->id, 'inspected_at' => '2026-01-14', 'score' => 81, 'status' => 'passed', 'notes' => 'Access log needs a monthly review.'],
            ['id' => 4, 'facility_id' => $facilities[4]->id, 'inspector_id' => $users[2]->id, 'inspected_at' => '2026-01-15', 'score' => 54, 'status' => 'failed', 'notes' => 'Water leak reported near the sink.'],
        ])->mapWithKeys(fn (array $inspection): array => [$inspection['id'] => Inspection::updateOrCreate(['id' => $inspection['id']], $inspection)]);

        Complaint::upsert([
            ['id' => 1, 'facility_id' => $facilities[2]->id, 'inspection_id' => $inspections[2]->id, 'reported_by' => $users[3]->id, 'assigned_to' => $users[2]->id, 'title' => 'Laboratory ventilation', 'description' => 'Airflow is weak during afternoon sessions.', 'priority' => 'high', 'status' => 'open', 'resolved_at' => null],
            ['id' => 2, 'facility_id' => $facilities[4]->id, 'inspection_id' => $inspections[4]->id, 'reported_by' => $users[4]->id, 'assigned_to' => $users[3]->id, 'title' => 'Wellness room leak', 'description' => 'Water collects below the sink after use.', 'priority' => 'high', 'status' => 'in_progress', 'resolved_at' => null],
            ['id' => 3, 'facility_id' => $facilities[1]->id, 'inspection_id' => $inspections[1]->id, 'reported_by' => $users[1]->id, 'assigned_to' => $users[3]->id, 'title' => 'Cafeteria lighting', 'description' => 'One light flickers near the north entrance.', 'priority' => 'low', 'status' => 'resolved', 'resolved_at' => '2026-01-18 10:30:00'],
        ], ['id'], ['facility_id', 'inspection_id', 'reported_by', 'assigned_to', 'title', 'description', 'priority', 'status', 'resolved_at']);
    }
}

