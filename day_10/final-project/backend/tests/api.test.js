const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../src/app');
const { pool, checkConnection } = require('../src/config/db');
const {
  deriveInspectionStatus,
  deriveCleanlinessStatus,
  parsePositiveInt,
  isValidDateString,
  validateFacilityPayload,
  validateInspectionPayload,
  validateComplaintCreatePayload,
  validateComplaintUpdatePayload,
} = require('../src/middleware/validators');

describe('Validation and scoring rules (unit)', () => {
  it('derives inspection and cleanliness statuses accurately for scores 1-10', () => {
    for (const s of [8, 9, 10]) {
      assert.equal(deriveInspectionStatus(s), 'Passed');
      assert.equal(deriveCleanlinessStatus(s), 'Good');
    }
    for (const s of [5, 6, 7]) {
      assert.equal(deriveInspectionStatus(s), 'Needs Improvement');
      assert.equal(deriveCleanlinessStatus(s), 'Average');
    }
    for (const s of [1, 2, 3, 4]) {
      assert.equal(deriveInspectionStatus(s), 'Failed');
      assert.equal(deriveCleanlinessStatus(s), 'Poor');
    }
  });

  it('validates positive integer IDs and rejects invalid values', () => {
    assert.equal(parsePositiveInt('42'), 42);
    assert.equal(parsePositiveInt(7), 7);
    assert.throws(() => parsePositiveInt('0'));
    assert.throws(() => parsePositiveInt('-5'));
    assert.throws(() => parsePositiveInt('abc'));
    assert.throws(() => parsePositiveInt('12.5'));
  });

  it('validates real calendar dates in YYYY-MM-DD format', () => {
    assert.equal(isValidDateString('2026-12-27'), true);
    assert.equal(isValidDateString('2024-02-29'), true);
    assert.equal(isValidDateString('2026-02-30'), false);
    assert.equal(isValidDateString('27-12-2026'), false);
    assert.equal(isValidDateString(''), false);
  });

  it('validates facility payloads', () => {
    const valid = validateFacilityPayload({
      name: ' North Annex ',
      location: ' Block C ',
      type: 'Office',
    });
    assert.deepEqual(valid, {
      name: 'North Annex',
      location: 'Block C',
      type: 'Office',
    });
    assert.throws(() => validateFacilityPayload({ name: '', location: 'X', type: 'Office' }));
    assert.throws(() => validateFacilityPayload({ name: 'X', location: 'Y', type: 'Warehouse' }));
  });

  it('validates inspection payloads and derives statuses', () => {
    const valid = validateInspectionPayload({
      facility_id: 2,
      inspector_name: 'Maya Sen',
      inspection_date: '2026-12-26',
      cleanliness_score: 6,
      remarks: 'Minor dust in hallway',
    });
    assert.equal(valid.status, 'Needs Improvement');
    assert.equal(valid.facility_cleanliness_status, 'Average');
    assert.throws(() =>
      validateInspectionPayload({
        facility_id: 2,
        inspector_name: 'Maya Sen',
        inspection_date: '2026-12-26',
        cleanliness_score: 11,
      })
    );
  });

  it('validates complaint create and update payloads', () => {
    const created = validateComplaintCreatePayload({
      facility_id: 1,
      title: 'Water leak',
      description: 'Pipe leaking near lobby sink',
      priority: 'High',
    });
    assert.equal(created.status, 'Open');
    assert.equal(created.priority, 'High');
    assert.throws(() =>
      validateComplaintUpdatePayload({ status: 'Closed' })
    );
    const updated = validateComplaintUpdatePayload({ status: 'In Progress' });
    assert.equal(updated.status, 'In Progress');
  });
});

describe('HTTP API integration tests', () => {
  let server;
  let baseUrl;
  let dbAvailable = false;

  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      await checkConnection();
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('returns 400 for invalid facility, inspection, and complaint IDs', async () => {
    for (const path of ['/api/facilities/abc', '/api/inspections/0', '/api/complaints/-3']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 400);
      const body = await res.json();
      assert.equal(body.success, false);
    }
  });

  it('returns 400 for invalid POST payloads before touching DB', async () => {
    const res = await fetch(`${baseUrl}/api/inspections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        facility_id: 1,
        inspector_name: 'Tester',
        inspection_date: '2026-12-27',
        cleanliness_score: 0,
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('sets CORS headers for React (5173) and Angular (4200) origins', async () => {
    for (const origin of ['http://localhost:5173', 'http://localhost:4200']) {
      const res = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: origin },
      });
      assert.equal(res.headers.get('access-control-allow-origin'), origin);
    }
  });

  it('performs full CRUD flow against MySQL when database is connected', async (t) => {
    if (!dbAvailable) {
      t.skip('MySQL database is not running/reachable in this environment.');
      return;
    }

    // 1. Create facility
    const facilityName = `API Test Facility ${Date.now()}`;
    const createFacRes = await fetch(`${baseUrl}/api/facilities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: facilityName,
        location: 'Test Wing 1',
        type: 'Office',
      }),
    });
    assert.equal(createFacRes.status, 201);
    const createdFacility = (await createFacRes.json()).data;
    assert.equal(createdFacility.cleanliness_status, 'Pending');

    try {
      // 2. Update facility
      const updateFacRes = await fetch(`${baseUrl}/api/facilities/${createdFacility.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: 'Test Wing 2' }),
      });
      assert.equal(updateFacRes.status, 200);
      assert.equal((await updateFacRes.json()).data.location, 'Test Wing 2');

      // 3. Submit inspection and verify facility score/status auto-update
      const createInspRes = await fetch(`${baseUrl}/api/inspections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facility_id: createdFacility.id,
          inspector_name: 'QA Inspector',
          inspection_date: '2026-12-27',
          cleanliness_score: 9,
          remarks: 'Clean test run',
        }),
      });
      assert.equal(createInspRes.status, 201);
      const createdInspection = (await createInspRes.json()).data;
      assert.equal(createdInspection.status, 'Passed');

      const refreshedFacRes = await fetch(`${baseUrl}/api/facilities/${createdFacility.id}`);
      const refreshedFacility = (await refreshedFacRes.json()).data;
      assert.equal(refreshedFacility.cleanliness_score, 9);
      assert.equal(refreshedFacility.cleanliness_status, 'Good');
      assert.equal(refreshedFacility.last_inspection_date, '2026-12-27');

      // 4. Submit complaint and update its status
      const createCompRes = await fetch(`${baseUrl}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facility_id: createdFacility.id,
          title: 'Test dustbin issue',
          description: 'Overflowing bin near elevator',
          priority: 'High',
          complaint_date: '2026-12-27',
        }),
      });
      assert.equal(createCompRes.status, 201);
      const createdComplaint = (await createCompRes.json()).data;
      assert.equal(createdComplaint.status, 'Open');

      const updateCompRes = await fetch(`${baseUrl}/api/complaints/${createdComplaint.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Resolved' }),
      });
      assert.equal(updateCompRes.status, 200);
      assert.equal((await updateCompRes.json()).data.status, 'Resolved');

      // 5. Verify dashboard stats endpoint returns real numeric aggregates
      const statsRes = await fetch(`${baseUrl}/api/dashboard/stats`);
      assert.equal(statsRes.status, 200);
      const stats = (await statsRes.json()).data;
      assert.ok(stats.totalFacilities >= 1);
      assert.ok(stats.totalInspections >= 1);
      assert.ok(stats.totalComplaints >= 1);
    } finally {
      // Clean up test facility (cascades to test inspection & complaint)
      await fetch(`${baseUrl}/api/facilities/${createdFacility.id}`, { method: 'DELETE' });
    }
  });
});
