import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import type { Facility, FacilityPayload } from '../types';
import {
  CLEANLINESS_STATUSES,
  FACILITY_TYPES,
  formatDisplayDate,
  getErrorMessage,
} from '../utils/format';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { FacilityFormModal } from '../components/FacilityFormModal';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';

export function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [deletingTarget, setDeletingTarget] = useState<Facility | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFacilities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getFacilities({
        search,
        type: typeFilter,
        status: statusFilter,
      });
      setFacilities(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load facilities.'));
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFacilities();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadFacilities]);

  function openAddModal() {
    setEditingFacility(null);
    setModalError(null);
    setModalOpen(true);
  }

  function openEditModal(facility: Facility) {
    setEditingFacility(facility);
    setModalError(null);
    setModalOpen(true);
  }

  async function handleFormSubmit(payload: FacilityPayload) {
    setSaving(true);
    setModalError(null);
    try {
      if (editingFacility) {
        await api.updateFacility(editingFacility.id, payload);
        setFeedback(`Updated "${payload.name}" successfully.`);
      } else {
        await api.createFacility(payload);
        setFeedback(`Added "${payload.name}" successfully.`);
      }
      setModalOpen(false);
      await loadFacilities();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Could not save facility.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteFacility(deletingTarget.id);
      setFeedback(`Deleted "${deletingTarget.name}" and its linked records.`);
      setDeletingTarget(null);
      await loadFacilities();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete facility.'));
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = Boolean(search.trim() || typeFilter || statusFilter);

  return (
    <>
      {feedback ? (
        <AlertBanner type="success" message={feedback} onDismiss={() => setFeedback(null)} />
      ) : null}
      {error ? (
        <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />
      ) : null}

      <div className="section-header">
        <div>
          <h2>All Facilities ({facilities.length})</h2>
          <p className="section-description">
            Search by name or location, or filter by facility type and cleanliness status
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Facility
        </button>
      </div>

      <section className="card">
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-input-wrap">
              <Search size={16} className="search-input-icon" />
              <input
                type="search"
                className="input search-input"
                placeholder="Search by facility name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search facilities by name or location"
              />
            </div>

            <select
              className="select"
              style={{ width: 'auto', minWidth: 160 }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by facility type"
            >
              <option value="">All Types</option>
              {FACILITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              className="select"
              style={{ width: 'auto', minWidth: 160 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by cleanliness status"
            >
              <option value="">All Statuses</option>
              {CLEANLINESS_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {hasFilters ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('');
                  setStatusFilter('');
                }}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading facilities..." />
        ) : facilities.length === 0 ? (
          <EmptyState
            title={hasFilters ? 'No matching facilities' : 'No facilities added yet'}
            description={
              hasFilters
                ? 'Try adjusting your search or filter selections.'
                : 'Add your first facility to begin recording inspections and complaints.'
            }
            action={
              !hasFilters ? (
                <button type="button" className="btn btn-primary" onClick={openAddModal}>
                  <Plus size={16} />
                  Add Facility
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Facility Name</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Cleanliness Score</th>
                  <th>Status</th>
                  <th>Last Inspection</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {facilities.map((facility) => (
                  <tr key={facility.id}>
                    <td className="cell-primary">{facility.name}</td>
                    <td>{facility.location}</td>
                    <td>{facility.type}</td>
                    <td>
                      {facility.cleanliness_score !== null ? (
                        <span className="score-pill">{facility.cleanliness_score}/10</span>
                      ) : (
                        <span className="section-description">—</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge value={facility.cleanliness_status} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatDisplayDate(facility.last_inspection_date)}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => openEditModal(facility)}
                          aria-label={`Edit ${facility.name}`}
                          title="Edit facility"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-icon--danger"
                          onClick={() => setDeletingTarget(facility)}
                          aria-label={`Delete ${facility.name}`}
                          title="Delete facility"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FacilityFormModal
        open={modalOpen}
        facility={editingFacility}
        submitting={saving}
        serverError={modalError}
        onSubmit={handleFormSubmit}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        title="Delete Facility"
        message={
          deletingTarget
            ? `Are you sure you want to delete "${deletingTarget.name}"? All linked inspections and complaints will also be permanently removed.`
            : ''
        }
        confirmLabel="Delete Facility"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTarget(null)}
      />
    </>
  );
}
