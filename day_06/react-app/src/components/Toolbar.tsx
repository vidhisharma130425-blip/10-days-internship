import { Download, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { statusOptions, typeOptions } from '../data/constants';
import type { EmployeeFilters, EmployeeStatus, EmploymentType, SortOption } from '../types';

interface ToolbarProps {
  filters: EmployeeFilters;
  departments: string[];
  onChange: (filters: EmployeeFilters) => void;
  onExport: () => void;
  onReset: () => void;
}

export function Toolbar({ filters, departments, onChange, onExport, onReset }: ToolbarProps) {
  const setFilter = <K extends keyof EmployeeFilters>(key: K, value: EmployeeFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="toolbar">
      <label className="search-box">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={filters.search}
          onChange={(event) => setFilter('search', event.target.value)}
          placeholder="Search people..."
          aria-label="Search employees"
        />
        <kbd>⌘ K</kbd>
      </label>
      <div className="toolbar-actions">
        <label className="select-wrap">
          <span className="sr-only">Department</span>
          <select value={filters.department} onChange={(event) => setFilter('department', event.target.value)}>
            <option value="all">All departments</option>
            {departments.map((department) => <option key={department} value={department}>{department}</option>)}
          </select>
        </label>
        <label className="select-wrap">
          <span className="sr-only">Status</span>
          <select value={filters.status} onChange={(event) => setFilter('status', event.target.value as EmployeeStatus | 'all')}>
            <option value="all">All status</option>
            {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label className="select-wrap type-select">
          <span className="sr-only">Employment type</span>
          <select value={filters.type} onChange={(event) => setFilter('type', event.target.value as EmploymentType | 'all')}>
            <option value="all">All types</option>
            {typeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label className="select-wrap sort-select">
          <span className="sr-only">Sort employees</span>
          <select value={filters.sort} onChange={(event) => setFilter('sort', event.target.value as SortOption)}>
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
            <option value="joined-desc">Newest joined</option>
            <option value="joined-asc">Longest tenure</option>
            <option value="salary-desc">Highest salary</option>
          </select>
        </label>
      </div>
      <div className="toolbar-utility">
        <button className="utility-button" onClick={onReset} title="Reset to seed data"><RotateCcw size={15} />Reset</button>
        <button className="utility-button" onClick={onExport} title="Export employee data"><Download size={15} />Export</button>
        <span className="filter-icon"><SlidersHorizontal size={16} /></span>
      </div>
    </div>
  );
}
