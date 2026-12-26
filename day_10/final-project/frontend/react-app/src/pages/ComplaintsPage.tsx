import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { api } from '../services/api';
import type { Complaint, ComplaintPriority, ComplaintStatus, Facility } from '../types';
import {
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  formatDisplayDate,
  getErrorMessage,
  getTodayIsoDate,
} from '../utils/format';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';

export function ComplaintsPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [facilityId, setFacilityId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [complaintDate, setComplaintDate] = useState(getTodayIsoDate());
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [facilityList, complaintList] = await Promise.all([
        api.getFacilities(),
        api.getComplaints({ status: statusFilter, priority: priorityFilter }),
      ]);
      setFacilities(facilityList);
      setComplaints(complaintList);
      setFacilityId((current) => {
        if (current && facilityList.some((f) => String(f.id) === current)) return current;
        return facilityList[0] ? String(facilityList[0].id) : '';
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!facilityId) nextErrors.facility_id = 'Please select a facility.';
    if (!title.trim()) nextErrors.title = 'Complaint title is required.';
    if (!description.trim()) nextErrors.description = 'Description is required.';
    if (!complaintDate) nextErrors.complaint_date = 'Complaint date is required.';

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    setError(null);
    setFeedback(null);

    try {
      const created = await api.createComplaint({
        facility_id: Number(facilityId),
        title: title.trim(),
        description: description.trim(),
        priority,
        complaint_date: complaintDate,
      });
      setFeedback(`Complaint "${created.title}" logged for ${created.facility_name}.`);
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setComplaintDate(getTodayIsoDate());
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(complaint: Complaint, nextStatus: ComplaintStatus) {
    if (complaint.status === nextStatus) return;
    setUpdatingId(complaint.id);
    setError(null);
    setFeedback(null);
    try {
      await api.updateComplaint(complaint.id, { status: nextStatus });
      setFeedback(`Updated "${complaint.title}" status to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update complaint status.'));
    } finally {
      setUpdatingId(null);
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
              <h2 className="card-title">Submit a Complaint</h2>
              <p className="section-description">Log hygiene, maintenance or safety issues</p>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="comp-facility" className="form-label">
                  Related Facility <span className="required-mark">*</span>
                </label>
                <select
                  id="comp-facility"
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
                <label htmlFor="comp-title" className="form-label">
                  Complaint Title <span className="required-mark">*</span>
                </label>
                <input
                  id="comp-title"
                  type="text"
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Overflowing waste bin"
                  maxLength={150}
                />
                {formErrors.title ? <span className="field-error">{formErrors.title}</span> : null}
              </div>

              <div className="form-field">
                <label htmlFor="comp-description" className="form-label">
                  Description <span className="required-mark">*</span>
                </label>
                <textarea
                  id="comp-description"
                  className="textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue and exact location inside the facility..."
                  maxLength={2000}
                />
                {formErrors.description ? (
                  <span className="field-error">{formErrors.description}</span>
                ) : null}
              </div>

              <div className="split-grid" style={{ gap: 12 }}>
                <div className="form-field">
                  <label htmlFor="comp-priority" className="form-label">
                    Priority
                  </label>
                  <select
                    id="comp-priority"
                    className="select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                  >
                    {COMPLAINT_PRIORITIES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="comp-date" className="form-label">
                    Complaint Date
                  </label>
                  <input
                    id="comp-date"
                    type="date"
                    className="input"
                    value={complaintDate}
                    onChange={(e) => setComplaintDate(e.target.value)}
                  />
                  {formErrors.complaint_date ? (
                    <span className="field-error">{formErrors.complaint_date}</span>
                  ) : null}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || facilities.length === 0}
              >
                <MessageSquarePlus size={16} />
                {submitting ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </form>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Complaints Log ({complaints.length})</h2>
              <p className="section-description">Change status directly to track resolution</p>
            </div>
            <div className="toolbar">
              <select
                className="select select-inline"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter complaints by priority"
              >
                <option value="">All Priorities</option>
                {COMPLAINT_PRIORITIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <select
                className="select select-inline"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter complaints by status"
              >
                <option value="">All Statuses</option>
                {COMPLAINT_STATUSES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingState label="Loading complaints..." />
          ) : complaints.length === 0 ? (
            <EmptyState
              title="No complaints found"
              description="Submit a new complaint or adjust your filter criteria."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Complaint &amp; Facility</th>
                    <th>Date</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="cell-primary">{item.title}</div>
                        <div className="cell-secondary">{item.facility_name}</div>
                        <div className="cell-remarks" style={{ marginTop: 4 }}>
                          {item.description}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(item.complaint_date)}
                      </td>
                      <td>
                        <StatusBadge value={item.priority} />
                      </td>
                      <td>
                        <StatusBadge value={item.status} />
                      </td>
                      <td>
                        <select
                          className="select select-inline"
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) =>
                            void handleStatusChange(item, e.target.value as ComplaintStatus)
                          }
                          aria-label={`Update status for ${item.title}`}
                        >
                          {COMPLAINT_STATUSES.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </td>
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
