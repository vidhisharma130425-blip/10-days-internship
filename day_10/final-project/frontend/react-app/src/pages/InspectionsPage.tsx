import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { ClipboardPlus } from 'lucide-react';
import { api } from '../services/api';
import type { Facility, Inspection } from '../types';
import {
  deriveInspectionStatus,
  formatDisplayDate,
  getErrorMessage,
  getTodayIsoDate,
} from '../utils/format';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';

export function InspectionsPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [facilityFilter, setFacilityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [facilityId, setFacilityId] = useState('');
  const [inspectorName, setInspectorName] = useState('');
  const [inspectionDate, setInspectionDate] = useState(getTodayIsoDate());
  const [score, setScore] = useState('8');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [facilityList, inspectionList] = await Promise.all([
        api.getFacilities(),
        api.getInspections(facilityFilter || undefined),
      ]);
      setFacilities(facilityList);
      setInspections(inspectionList);
      setFacilityId((current) => {
        if (current && facilityList.some((f) => String(f.id) === current)) return current;
        return facilityList[0] ? String(facilityList[0].id) : '';
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load inspection data.'));
    } finally {
      setLoading(false);
    }
  }, [facilityFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const numericScore = Number(score);
  const isScoreValid = Number.isInteger(numericScore) && numericScore >= 1 && numericScore <= 10;
  const previewStatus = isScoreValid ? deriveInspectionStatus(numericScore) : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!facilityId) nextErrors.facility_id = 'Please select a facility.';
    if (!inspectorName.trim()) nextErrors.inspector_name = 'Inspector name is required.';
    if (!inspectionDate) nextErrors.inspection_date = 'Inspection date is required.';
    if (!isScoreValid) nextErrors.cleanliness_score = 'Enter a whole number between 1 and 10.';

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    setError(null);
    setFeedback(null);

    try {
      const created = await api.createInspection({
        facility_id: Number(facilityId),
        inspector_name: inspectorName.trim(),
        inspection_date: inspectionDate,
        cleanliness_score: numericScore,
        remarks: remarks.trim(),
      });
      setFeedback(
        `Inspection recorded for "${created.facility_name}" (${created.status}). Facility status updated.`
      );
      setInspectorName('');
      setRemarks('');
      setScore('8');
      setInspectionDate(getTodayIsoDate());
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit inspection.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {feedback ? (
        <AlertBanner type="success" message={feedback} onDismiss={() => setFeedback(null)} />
      ) : null}
      {error ? (
        <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />
      ) : null}

      <div className="content-form-layout">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Record New Inspection</h2>
              <p className="section-description">Updates the facility score and status automatically</p>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="insp-facility" className="form-label">
                  Facility <span className="required-mark">*</span>
                </label>
                <select
                  id="insp-facility"
                  className="select"
                  value={facilityId}
                  onChange={(e) => setFacilityId(e.target.value)}
                  disabled={facilities.length === 0}
                >
                  {facilities.length === 0 ? (
                    <option value="">No facilities available</option>
                  ) : (
                    facilities.map((facility) => (
                      <option key={facility.id} value={facility.id}>
                        {facility.name} ({facility.type})
                      </option>
                    ))
                  )}
                </select>
                {formErrors.facility_id ? (
                  <span className="field-error">{formErrors.facility_id}</span>
                ) : null}
              </div>

              <div className="form-field">
                <label htmlFor="insp-inspector" className="form-label">
                  Inspector Name <span className="required-mark">*</span>
                </label>
                <input
                  id="insp-inspector"
                  type="text"
                  className="input"
                  value={inspectorName}
                  onChange={(e) => setInspectorName(e.target.value)}
                  placeholder="e.g., Dr. Ananya Mehta"
                  maxLength={100}
                />
                {formErrors.inspector_name ? (
                  <span className="field-error">{formErrors.inspector_name}</span>
                ) : null}
              </div>

              <div className="form-field">
                <label htmlFor="insp-date" className="form-label">
                  Inspection Date <span className="required-mark">*</span>
                </label>
                <input
                  id="insp-date"
                  type="date"
                  className="input"
                  value={inspectionDate}
                  onChange={(e) => setInspectionDate(e.target.value)}
                />
                {formErrors.inspection_date ? (
                  <span className="field-error">{formErrors.inspection_date}</span>
                ) : null}
              </div>

              <div className="form-field">
                <label htmlFor="insp-score" className="form-label">
                  Cleanliness Score (1–10) <span className="required-mark">*</span>
                </label>
                <input
                  id="insp-score"
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  className="input"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                />
                {formErrors.cleanliness_score ? (
                  <span className="field-error">{formErrors.cleanliness_score}</span>
                ) : null}
                <div className="score-preview">
                  <span>Auto-calculated status</span>
                  {previewStatus ? (
                    <StatusBadge value={previewStatus} />
                  ) : (
                    <span className="section-description">Enter 1–10</span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="insp-remarks" className="form-label">
                  Remarks
                </label>
                <textarea
                  id="insp-remarks"
                  className="textarea"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Observations, areas needing attention, or commendations..."
                  maxLength={1000}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || facilities.length === 0}
              >
                <ClipboardPlus size={16} />
                {submitting ? 'Submitting...' : 'Submit Inspection'}
              </button>
            </form>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Inspection History ({inspections.length})</h2>
              <p className="section-description">8–10 Passed • 5–7 Needs Improvement • 1–4 Failed</p>
            </div>
            <select
              className="select select-inline"
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
              aria-label="Filter inspections by facility"
            >
              <option value="">All Facilities</option>
              {facilities.map((facility) => (
                <option key={facility.id} value={facility.id}>
                  {facility.name}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <LoadingState label="Loading inspection history..." />
          ) : inspections.length === 0 ? (
            <EmptyState
              title="No inspections found"
              description="Submit an inspection using the form to build the history log."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Facility</th>
                    <th>Inspector</th>
                    <th>Date</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {inspections.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="cell-primary">{item.facility_name}</div>
                        <div className="cell-secondary">{item.facility_type}</div>
                      </td>
                      <td>{item.inspector_name}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(item.inspection_date)}
                      </td>
                      <td>
                        <span className="score-pill">{item.cleanliness_score}/10</span>
                      </td>
                      <td>
                        <StatusBadge value={item.status} />
                      </td>
                      <td className="cell-remarks">{item.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
