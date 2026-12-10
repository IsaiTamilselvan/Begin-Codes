import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProblems } from '../services/problemService';
import { getMySubmissions } from '../services/submissionService';
import { getErrorMessage } from '../api/client';
import { StatusPill, Pill } from '../components/Pills';
import { Skeleton, SkeletonStats } from '../components/Skeleton';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';

function ProgressRing({ solved, total }) {
  const pct = total === 0 ? 0 : Math.min(100, Math.round((solved / total) * 100));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="bc-ring">
      <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">
        <circle cx="66" cy="66" r={radius} fill="none" stroke="var(--bc-surface-2)" strokeWidth="10" />
        <circle
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke="var(--bc-accent)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
        />
      </svg>
      <div className="bc-ring-center">
        <div className="bc-stat-value">{solved}</div>
        <div className="small" style={{ color: 'var(--bc-muted)' }}>of {total}</div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const [problems, setProblems] = useState(null);
  const [subs, setSubs] = useState(null);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const load = async () => {
    setError('');
    try {
      const [probs, s] = await Promise.all([getProblems(), getMySubmissions()]);
      setProblems(probs);
      setSubs([...s].sort((a, b) => b.id - a.id));
    } catch (err) {
      setError(getErrorMessage(err));
      setProblems([]);
      setSubs([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalProblems = problems ? problems.length : 0;
  const solvedCount = subs
    ? new Set(subs.filter((s) => s.status === 'Accepted').map((s) => Number(s.problemId))).size
    : 0;
  const total = subs ? subs.length : 0;
  const accepted = subs ? subs.filter((s) => s.status === 'Accepted').length : 0;
  const rate = total === 0 ? 0 : Math.round((accepted / total) * 100);

  const langCounts = useMemo(() => {
    if (!subs) return [];
    const counts = {};
    subs.forEach((s) => {
      counts[s.language] = (counts[s.language] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([lang, count]) => ({ lang, count }))
      .sort((a, b) => b.count - a.count);
  }, [subs]);

  const maxLangCount = langCounts.length > 0 ? langCounts[0].count : 1;

  if (error) {
    return (
      <main className="container py-4">
        <ErrorAlert message={error} onRetry={load} />
      </main>
    );
  }

  if (!problems || !subs) {
    return (
      <main className="container py-4">
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <Skeleton style={{ height: '320px', width: '100%' }} />
          </div>
          <div className="col-12 col-lg-8">
            <SkeletonStats />
            <Skeleton style={{ height: '260px', width: '100%' }} />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="bc-card p-4 text-center">
            <span className="bc-avatar mx-auto mb-3" style={{ width: '64px', height: '64px', fontSize: '1.4rem' }}>
              {user.username ? user.username.charAt(0).toUpperCase() : '?'}
            </span>
            <h1 className="h5 mb-1">{user.username}</h1>
            <p className="small mb-2" style={{ color: 'var(--bc-muted)' }}>{user.email}</p>
            <Pill variant={user.role === 'ADMIN' ? 'accent' : 'neutral'}>{user.role === 'ADMIN' ? 'Admin' : 'User'}</Pill>
            <div className="d-flex justify-content-center mt-4">
              <ProgressRing solved={solvedCount} total={totalProblems} />
            </div>
            <div className="small mt-2" style={{ color: 'var(--bc-muted)' }}>Problems solved</div>
          </div>

          <div className="row g-3 mt-1">
            <div className="col-4">
              <div className="bc-card-muted p-3 text-center">
                <div className="h5 mb-0">{total}</div>
                <div className="small" style={{ color: 'var(--bc-muted)' }}>Submissions</div>
              </div>
            </div>
            <div className="col-4">
              <div className="bc-card-muted p-3 text-center">
                <div className="h5 mb-0">{accepted}</div>
                <div className="small" style={{ color: 'var(--bc-muted)' }}>Accepted</div>
              </div>
            </div>
            <div className="col-4">
              <div className="bc-card-muted p-3 text-center">
                <div className="h5 mb-0">{rate}%</div>
                <div className="small" style={{ color: 'var(--bc-muted)' }}>Rate</div>
              </div>
            </div>
          </div>

          {langCounts.length > 0 && (
            <div className="bc-card p-4 mt-3">
              <h2 className="small fw-semibold text-uppercase mb-3" style={{ color: 'var(--bc-muted)', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                Submissions by language
              </h2>
              <div className="d-flex flex-column gap-3">
                {langCounts.map(({ lang, count }) => (
                  <div key={lang}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-capitalize">{lang}</span>
                      <span style={{ color: 'var(--bc-muted)' }}>{count}</span>
                    </div>
                    <div className="bc-lang-bar">
                      <div className="bc-lang-bar-fill" style={{ width: `${Math.round((count / maxLangCount) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="col-12 col-lg-8">
          <div className="bc-card p-4">
            <h2 className="small fw-semibold text-uppercase mb-3" style={{ color: 'var(--bc-muted)', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
              Submissions
            </h2>
            {subs.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="No submissions yet" message="Solve a problem to see it here." />
            ) : (
              <div className="table-responsive">
                <table className="table bc-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Problem</th>
                      <th>Language</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {subs.map((s) => (
                      <tr key={s.id}>
                        <td style={{ color: 'var(--bc-muted)' }}>{s.id}</td>
                        <td>
                          <Link to={`/problems/${s.problemId}`} className="text-decoration-none fw-medium">
                            {s.problemTitle || `Problem #${s.problemId}`}
                          </Link>
                        </td>
                        <td className="text-capitalize">{s.language}</td>
                        <td><StatusPill status={s.status} /></td>
                        <td className="text-end">
                          <button
                            className="bc-icon-btn"
                            onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                            aria-label={expandedId === s.id ? 'Hide code' : 'View code'}
                          >
                            {expandedId === s.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {expandedId !== null && (() => {
              const sub = subs.find((s) => s.id === expandedId);
              if (!sub) return null;
              return (
                <div className="mt-3">
                  <pre className="bc-mono bc-code-block">{sub.code}</pre>
                  {sub.details && (
                    <pre className="bc-mono bc-code-block mt-2" style={{ color: 'var(--bc-warning)' }}>{sub.details}</pre>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </main>
  );
}
