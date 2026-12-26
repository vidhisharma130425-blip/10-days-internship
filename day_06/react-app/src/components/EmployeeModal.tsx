import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { emptyEmployee, statusOptions, typeOptions } from '../data/constants';
import type { Employee, EmployeeDraft, FormErrors } from '../types';
import { validateEmployee } from '../utils';

interface EmployeeModalProps {
  employee: Employee | null;
  open: boolean;
  onClose: () => void;
  onSave: (draft: EmployeeDraft) => Promise<void>;
}

export function EmployeeModal({ employee, open, onClose, onSave }: EmployeeModalProps) {
  const [draft, setDraft] = useState<EmployeeDraft>(emptyEmployee);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (employee) {
        const { id: _ignoredId, ...editable } = employee;
        void _ignoredId;
        setDraft(editable);
      } else {
        setDraft({ ...emptyEmployee });
      }
      setErrors({});
    }
  }, [employee, open]);

  if (!open) return null;

  const changeField = (field: keyof EmployeeDraft, value: string | number) => {
    setDraft((current) => ({ ...current, [field]: value } as EmployeeDraft));
    setErrors({});
  };

  const handleTextChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    changeField(event.target.name as keyof EmployeeDraft, event.target.value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateEmployee(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      onClose();
    } catch (caught: unknown) {
      setErrors({ form: caught instanceof Error ? caught.message : 'Could not save this employee.' });
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (field: keyof FormErrors) => errors[field] && <small className="field-error">{errors[field]}</small>;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header"><div><span className="eyebrow">People directory</span><h2 id="modal-title">{employee ? 'Edit employee' : 'Add employee'}</h2></div><button className="close-button" onClick={onClose} aria-label="Close form"><X size={18} /></button></div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <label>Full name<input name="name" value={draft.name} onChange={handleTextChange} placeholder="e.g. Nisha Patel" aria-invalid={Boolean(errors.name)} />{fieldError('name')}</label>
            <label>Role<input name="role" value={draft.role} onChange={handleTextChange} placeholder="e.g. Product Manager" aria-invalid={Boolean(errors.role)} />{fieldError('role')}</label>
            <label>Department<input name="department" value={draft.department} onChange={handleTextChange} placeholder="e.g. Product" aria-invalid={Boolean(errors.department)} />{fieldError('department')}</label>
            <label>Location<input name="location" value={draft.location} onChange={handleTextChange} placeholder="e.g. Bengaluru, IN" aria-invalid={Boolean(errors.location)} />{fieldError('location')}</label>
            <label>Email<input name="email" type="email" value={draft.email} onChange={handleTextChange} placeholder="name@vidhi.dev" aria-invalid={Boolean(errors.email)} />{fieldError('email')}</label>
            <label>Employment type<select value={draft.type} onChange={(event) => changeField('type', event.target.value)}>{typeOptions.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Status<select value={draft.status} onChange={(event) => changeField('status', event.target.value)}>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label>Annual salary (₹)<input name="salary" type="number" min="1" value={draft.salary || ''} onChange={(event) => changeField('salary', Number(event.target.value))} placeholder="1000000" aria-invalid={Boolean(errors.salary)} />{fieldError('salary')}</label>
            <label>Joined date<input name="joined" type="date" value={draft.joined} onChange={handleTextChange} aria-invalid={Boolean(errors.joined)} />{fieldError('joined')}</label>
          </div>
          <label>Short bio<textarea name="bio" value={draft.bio ?? ''} onChange={handleTextChange} rows={3} placeholder="What does this person focus on?" /></label>
          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <div className="form-actions"><button type="button" className="button button-light" onClick={onClose}>Cancel</button><button type="submit" className="button button-dark" disabled={saving}>{saving ? 'Saving…' : employee ? 'Save changes' : 'Add employee'}</button></div>
        </form>
      </section>
    </div>
  );
}
