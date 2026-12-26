import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  MessageSquareWarning,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import type { DashboardStats } from '../types';
import { formatDisplayDate, getErrorMessage } from '../utils/format';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="card">
        <LoadingState label="Fetching live dashboard metrics..." />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="form-stack">
        <AlertBanner
          type="error"
          message={error || 'Unable to load dashboard statistics.'}
        />
        <div>
          <button type="button" className="btn btn-secondary" onClick={loadStats}>
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const total = stats.totalFacilities || 1;
  const goodPct = Math.round((stats.facilitiesByCleanliness.good / total) * 100);
  const avgPct = Math.round((stats.facilitiesByCleanliness.average / total) * 100);
  const poorPct = Math.round((stats.facilitiesByCleanliness.poor / total) * 100);

  return (
    <>
      <div className="section-header">
        <div>
          <h2>Summary Metrics</h2>
          <p className="section-description">
            Calculated directly from MySQL records via <code>/api/dashboard/stats</code>
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={loadStats}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      <section className="stats-grid" aria-label="Key metrics">
        <StatCard
          label="Total Facilities"
          value={stats.totalFacilities}
          hint={
            stats.averageCleanlinessScore !== null
              ? `Avg. cleanliness score: ${stats.averageCleanlinessScore}/10`
              : 'No inspections yet'
          }
          icon={<Building2 size={20} />}
          tone="teal"
        />
        <StatCard
          label="Total Inspections"
          value={stats.totalInspections}
          hint="Recorded cleanliness checks"
          icon={<ClipboardCheck size={20} />}
          tone="blue"
        />
        <StatCard
          label="Total Complaints"
          value={stats.totalComplaints}
          hint={`${stats.complaintsByStatus.resolved} resolved • ${stats.complaintsByStatus.inProgress} in progress`}
          icon={<MessageSquareWarning size={20} />}
          tone="amber"
        />
        <StatCard
          label="Open Complaints"
          value={stats.openComplaints}
          hint="Awaiting action"
          icon={<AlertTriangle size={20} />}
          tone="red"
        />
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Facility Cleanliness Status</h2>
            <p className="section-description">
              Distribution across Good (8–10), Average (5–7), and Poor (1–4)
              {stats.facilitiesByCleanliness.pending > 0
                ? ` • ${stats.facilitiesByCleanliness.pending} pending inspection`
                : ''}
            </p>
          </div>
          <Link to="/facilities" className="text-link">
            Manage facilities
          </Link>
        </div>
        <div className="card-body">
          <div className="cleanliness-grid">
            <div className="distribution-item">
              <div className="distribution-row">
                <StatusBadge value="Good" />
                <span className="section-description">{goodPct}%</span>
              </div>
              <div className="distribution-count">{stats.facilitiesByCleanliness.good}</div>
              <div className="progress-track">
                <div className="progress-fill progress-fill--good" style={{ width: `${goodPct}%` }} />
              </div>
            </div>

            <div className="distribution-item">
              <div className="distribution-row">
                <StatusBadge value="Average" />
                <span className="section-description">{avgPct}%</span>
              </div>
              <div className="distribution-count">{stats.facilitiesByCleanliness.average}</div>
              <div className="progress-track">
                <div
                  className="progress-fill progress-fill--average"
                  style={{ width: `${avgPct}%` }}
                />
              </div>
            </div>

            <div className="distribution-item">
              <div className="distribution-row">
                <StatusBadge value="Poor" />
                <span className="section-description">{poorPct}%</span>
              </div>
              <div className="distribution-count">{stats.facilitiesByCleanliness.poor}</div>
              <div className="progress-track">
                <div className="progress-fill progress-fill--poor" style={{ width: `${poorPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="split-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Inspections</h2>
            <Link to="/inspections" className="text-link">
              View all
            </Link>
          </div>
          {stats.recentInspections.length === 0 ? (
            <EmptyState
              title="No inspections recorded"
              description="Submit an inspection to see recent facility scores here."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Facility</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentInspections.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="cell-primary">{item.facility_name}</div>
                        <div className="cell-secondary">{item.inspector_name}</div>
                      </td>
                      <td>
                        <span className="score-pill">{item.cleanliness_score}/10</span>
                      </td>
                      <td>
                        <StatusBadge value={item.status} />
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(item.inspection_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Complaints</h2>
            <Link to="/complaints" className="text-link">
              View all
            </Link>
          </div>
          {stats.recentComplaints.length === 0 ? (
            <EmptyState
              title="No complaints submitted"
              description="Logged facility complaints will appear here."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentComplaints.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="cell-primary">{item.title}</div>
                        <div className="cell-secondary">{item.facility_name}</div>
                      </td>
                      <td>
                        <StatusBadge value={item.priority} />
                      </td>
                      <td>
                        <StatusBadge value={item.status} />
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(item.complaint_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
