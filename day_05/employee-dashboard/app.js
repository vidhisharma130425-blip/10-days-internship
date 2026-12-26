const STORAGE_KEY = 'vidhi.employee-dashboard.v1';
const seedUrl = './data/employees.json';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const byName = (first, second) => first.name.localeCompare(second.name);

const state = {
  employees: [],
  filters: { search: '', department: 'all', status: 'all', sort: 'name-asc' },
  selectedId: null,
  editingId: null,
};

const elements = {
  list: $('#employee-list'),
  loading: $('#loading-state'),
  empty: $('#empty-state'),
  drawer: $('#detail-drawer'),
  overlay: $('#overlay'),
  modal: $('#employee-modal'),
  form: $('#employee-form'),
  toast: $('#toast'),
};

const employeeStore = {
  async getAll() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    const response = await fetch(seedUrl);
    if (!response.ok) throw new Error(`Could not load employees (${response.status})`);
    const employees = await response.json();
    this.persist(employees);
    return employees;
  },
  persist(employees) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  },
  async create(employee) {
    const next = [...state.employees, employee];
    this.persist(next);
    return employee;
  },
  async update(id, changes) {
    const next = state.employees.map((employee) => employee.id === id ? { ...employee, ...changes } : employee);
    this.persist(next);
    return next.find((employee) => employee.id === id);
  },
  async remove(id) {
    const next = state.employees.filter((employee) => employee.id !== id);
    this.persist(next);
  },
  reset() {
    localStorage.removeItem(STORAGE_KEY);
  },
};

const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
const avatarClass = (employee) => `avatar-${employee.color ? ({ '#f7c59f': 'amber', '#b9d7ea': 'blue', '#d4c2fc': 'purple', '#f3b5a4': 'pink', '#c7dfc5': 'green', '#f6dc9b': 'amber', '#a9d8cf': 'green', '#ecc2d2': 'pink' }[employee.color] || 'amber') : 'amber'}`;
const formatCurrency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 }).format(value);
const formatDate = (value) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character]));

function getVisibleEmployees() {
  const { search, department, status, sort } = state.filters;
  const query = search.trim().toLowerCase();
  const filtered = state.employees.filter((employee) => {
    const searchable = [employee.name, employee.role, employee.department, employee.email, employee.location].join(' ').toLowerCase();
    return (!query || searchable.includes(query)) && (department === 'all' || employee.department === department) && (status === 'all' || employee.status === status);
  });
  return [...filtered].sort((first, second) => {
    if (sort === 'name-desc') return byName(second, first);
    if (sort === 'joined-desc') return new Date(second.joined) - new Date(first.joined);
    if (sort === 'joined-asc') return new Date(first.joined) - new Date(second.joined);
    if (sort === 'salary-desc') return second.salary - first.salary;
    return byName(first, second);
  });
}

function renderMetrics() {
  const active = state.employees.filter(({ status }) => status === 'Active').length;
  const departments = new Set(state.employees.map(({ department }) => department)).size;
  const payroll = state.employees.reduce((total, employee) => total + employee.salary, 0);
  $('#metric-total').textContent = state.employees.length.toString().padStart(2, '0');
  $('#metric-active').textContent = active.toString().padStart(2, '0');
  $('#metric-departments').textContent = departments.toString().padStart(2, '0');
  $('#metric-payroll').textContent = formatCurrency(payroll / 12);
  $('#nav-count').textContent = state.employees.length.toString().padStart(2, '0');
}

function renderDepartmentOptions() {
  const select = $('#department-filter');
  const current = state.filters.department;
  const departments = [...new Set(state.employees.map(({ department }) => department))].sort();
  select.innerHTML = '<option value="all">All departments</option>' + departments.map((department) => `<option value="${escapeHtml(department)}">${escapeHtml(department)}</option>`).join('');
  select.value = departments.includes(current) ? current : 'all';
}

function employeeRow(employee) {
  const statusClass = employee.status.toLowerCase().replace(' ', '-');
  return `<tr class="employee-row" data-id="${employee.id}">
    <td><div class="employee-cell"><span class="avatar ${avatarClass(employee)}">${initials(escapeHtml(employee.name))}</span><span><strong class="employee-name">${escapeHtml(employee.name)}</strong><small class="employee-email">${escapeHtml(employee.email)}</small></span></div></td>
    <td class="role-cell">${escapeHtml(employee.role)}</td><td><span class="department-pill">${escapeHtml(employee.department)}</span></td>
    <td class="role-cell">${escapeHtml(employee.type)}</td><td><span class="status ${statusClass}">${escapeHtml(employee.status)}</span></td>
    <td><div class="row-actions"><button class="row-action view-action" data-id="${employee.id}" aria-label="View ${escapeHtml(employee.name)}">↗</button><button class="row-action edit-action" data-id="${employee.id}" aria-label="Edit ${escapeHtml(employee.name)}">✎</button><button class="row-action delete-action" data-id="${employee.id}" aria-label="Delete ${escapeHtml(employee.name)}">×</button></div></td>
  </tr>`;
}

function renderList() {
  const visible = getVisibleEmployees();
  $('#visible-count').textContent = visible.length.toString().padStart(2, '0');
  elements.list.innerHTML = visible.map(employeeRow).join('');
  elements.empty.classList.toggle('hidden', visible.length !== 0);
  elements.list.closest('table').classList.toggle('hidden', visible.length === 0);
  $$('.view-action').forEach((button) => button.addEventListener('click', () => openDetails(button.dataset.id)));
  $$('.edit-action').forEach((button) => button.addEventListener('click', () => openForm(button.dataset.id)));
  $$('.delete-action').forEach((button) => button.addEventListener('click', () => deleteEmployee(button.dataset.id)));
}

function updateView() { renderMetrics(); renderDepartmentOptions(); renderList(); }

function openDetails(id) {
  const employee = state.employees.find(({ id: employeeId }) => employeeId === id);
  if (!employee) return;
  state.selectedId = id;
  elements.drawer.querySelector('#detail-content').innerHTML = `<div class="detail-profile"><span class="avatar detail-avatar ${avatarClass(employee)}">${initials(employee.name)}</span><h2 id="drawer-title">${escapeHtml(employee.name)}</h2><p>${escapeHtml(employee.role)} · ${escapeHtml(employee.department)}</p></div><div class="detail-grid"><div class="detail-item"><span>Email</span><strong>${escapeHtml(employee.email)}</strong></div><div class="detail-item"><span>Location</span><strong>${escapeHtml(employee.location)}</strong></div><div class="detail-item"><span>Joined</span><strong>${formatDate(employee.joined)}</strong></div><div class="detail-item"><span>Salary</span><strong>${formatCurrency(employee.salary)}</strong></div><div class="detail-item"><span>Type</span><strong>${escapeHtml(employee.type)}</strong></div><div class="detail-item"><span>Status</span><strong>${escapeHtml(employee.status)}</strong></div></div><div class="detail-bio">${escapeHtml(employee.bio || 'No bio added yet.')}</div><div class="detail-actions"><button class="button button-primary" id="detail-edit">Edit profile</button><button class="button button-ghost" id="detail-delete">Delete</button></div>`;
  elements.drawer.classList.add('open'); elements.drawer.setAttribute('aria-hidden', 'false'); elements.overlay.classList.remove('hidden');
  $('#detail-edit').addEventListener('click', () => { closeDetails(); openForm(id); });
  $('#detail-delete').addEventListener('click', () => deleteEmployee(id));
}

function closeDetails() { elements.drawer.classList.remove('open'); elements.drawer.setAttribute('aria-hidden', 'true'); elements.overlay.classList.add('hidden'); }

function openForm(id = null) {
  state.editingId = id;
  const employee = state.employees.find(({ id: employeeId }) => employeeId === id);
  $('#modal-title').textContent = employee ? 'Edit employee' : 'Add employee';
  $('#save-employee').textContent = employee ? 'Save changes' : 'Save employee';
  $('#form-error').textContent = '';
  const values = employee || { name: '', role: '', department: '', location: '', email: '', type: 'Full-time', status: 'Active', salary: '', joined: new Date().toISOString().slice(0, 10), bio: '' };
  Object.entries(values).forEach(([key, value]) => { const field = $(`#form-${key}`); if (field) field.value = value; });
  elements.modal.classList.remove('hidden');
  $('#form-name').focus();
}

function closeForm() { elements.modal.classList.add('hidden'); state.editingId = null; }

async function saveEmployee(event) {
  event.preventDefault();
  const formData = new FormData(elements.form);
  const values = Object.fromEntries(formData.entries());
  const isEditing = Boolean(state.editingId);
  const employee = { ...values, salary: Number(values.salary), id: state.editingId || `EMP-${Date.now().toString().slice(-6)}`, color: state.editingId ? state.employees.find(({ id }) => id === state.editingId)?.color : '#d4c2fc' };
  if (!values.name || !values.email || Number.isNaN(employee.salary)) { $('#form-error').textContent = 'Please complete the required fields.'; return; }
  if (isEditing) await employeeStore.update(state.editingId, employee); else await employeeStore.create(employee);
  state.employees = isEditing ? state.employees.map((item) => item.id === state.editingId ? employee : item) : [...state.employees, employee];
  closeForm(); updateView(); showToast(isEditing ? 'Employee updated.' : 'Employee added.');
}

async function deleteEmployee(id) {
  const employee = state.employees.find(({ id: employeeId }) => employeeId === id);
  if (!employee || !window.confirm(`Delete ${employee.name} from the directory?`)) return;
  await employeeStore.remove(id); state.employees = state.employees.filter(({ id: employeeId }) => employeeId !== id); closeDetails(); updateView(); showToast('Employee deleted.');
}

function showToast(message) { elements.toast.textContent = message; elements.toast.classList.remove('hidden'); window.clearTimeout(showToast.timeout); showToast.timeout = window.setTimeout(() => elements.toast.classList.add('hidden'), 2800); }

function exportData() {
  const blob = new Blob([JSON.stringify(state.employees, null, 2)], { type: 'application/json' });
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'peopleboard-employees.json' });
  link.click(); URL.revokeObjectURL(link.href); showToast('Employee data exported.');
}

async function init() {
  try { state.employees = await employeeStore.getAll(); elements.loading.classList.add('hidden'); updateView(); }
  catch (error) { elements.loading.innerHTML = `<strong>Could not load data</strong><span>${escapeHtml(error.message)}</span>`; }
}

$('#search-input').addEventListener('input', ({ target }) => { state.filters.search = target.value; renderList(); });
$('#department-filter').addEventListener('change', ({ target }) => { state.filters.department = target.value; renderList(); });
$('#status-filter').addEventListener('change', ({ target }) => { state.filters.status = target.value; renderList(); });
$('#sort-select').addEventListener('change', ({ target }) => { state.filters.sort = target.value; renderList(); });
$('#open-add').addEventListener('click', () => openForm()); $('#close-modal').addEventListener('click', closeForm); $('#cancel-form').addEventListener('click', closeForm); elements.form.addEventListener('submit', saveEmployee);
$('#close-drawer').addEventListener('click', closeDetails); elements.overlay.addEventListener('click', closeDetails); $('#export-data').addEventListener('click', exportData);
$('#reset-data').addEventListener('click', async () => { if (!window.confirm('Reset the directory to the original JSON data?')) return; employeeStore.reset(); state.employees = await employeeStore.getAll(); updateView(); showToast('Original data restored.'); });
document.addEventListener('keydown', (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#search-input').focus(); } if (event.key === 'Escape') { closeForm(); closeDetails(); } });

init();
