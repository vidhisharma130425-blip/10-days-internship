import { type FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Facility, FacilityPayload, FacilityType } from '../types';
import { FACILITY_TYPES } from '../utils/format';

interface FacilityFormModalProps {
  open: boolean;
  facility: Facility | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: FacilityPayload) => Promise<void>;
  onClose: () => void;
}

export function FacilityFormModal({
  open,
  facility,
  submitting,
  serverError,
  onSubmit,
  onClose,
}: FacilityFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<FacilityType>('Office');
  const [errors, setErrors] = useState<{ name?: string; location?: string }>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setName(facility?.name ?? '');
      setLocation(facility?.location ?? '');
      setType(facility?.type ?? 'Office');
      setErrors({});
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, facility]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: { name?: string; location?: string } = {};
    if (!name.trim()) nextErrors.name = 'Facility name is required.';
    if (!location.trim()) nextErrors.location = 'Location is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSubmit({ name: name.trim(), location: location.trim(), type });
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      onCancel={(e) => {
        e.preventDefault();
        if (!submitting) onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !submitting) {
          onClose();
        }
      }}
    >
      <div className="modal-header">
        <h2>{facility ? 'Edit Facility' : 'Add New Facility'}</h2>
        <button
          type="button"
          className="btn-icon"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close dialog"
        >
          <X size={16} />
        </button>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body form-stack">
          {serverError ? <div className="alert alert--error">{serverError}</div> : null}

          <div className="form-field">
            <label htmlFor="facility-name" className="form-label">
              Facility Name <span className="required-mark">*</span>
            </label>
            <input
              id="facility-name"
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., City General Hospital"
              maxLength={120}
              required
            />
            {errors.name ? <span className="field-error">{errors.name}</span> : null}
          </div>

          <div className="form-field">
            <label htmlFor="facility-location" className="form-label">
              Location <span className="required-mark">*</span>
            </label>
            <input
              id="facility-location"
              type="text"
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., MG Road, Sector 4"
              maxLength={180}
              required
            />
            {errors.location ? <span className="field-error">{errors.location}</span> : null}
          </div>

          <div className="form-field">
            <label htmlFor="facility-type" className="form-label">
              Facility Type <span className="required-mark">*</span>
            </label>
            <select
              id="facility-type"
              className="select"
              value={type}
              onChange={(e) => setType(e.target.value as FacilityType)}
            >
              {FACILITY_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          {!facility ? (
            <p className="form-hint">
              Cleanliness score and status are automatically updated after the first inspection.
            </p>
          ) : null}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : facility ? 'Save Changes' : 'Add Facility'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
