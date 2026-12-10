import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, CheckCircle2, Library, Trophy } from 'lucide-react';
import { getProblems } from '../services/problemService';
import { getMySubmissions } from '../services/submissionService';
import { getErrorMessage } from '../api/client';
import { DifficultyPill } from '../components/Pills';
import { Skeleton, SkeletonList, SkeletonStats } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export default function Problems() {
  const [problems, setProblems] = useState(null);
  const [solvedIds, setSolvedIds] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [category, setCategory] = useState('All');
  const [solvedOnly, setSolvedOnly] = useState(false);

  const load = async () => {
    setError('');
    try {
      const probs = await getProblems();
      setProblems(probs);
      try {
        const subs = await getMySubmissions();
        setSolvedIds(new Set(subs.filter((s) => s.status === 'Accepted').map((s) => Number(s.problemId))));
      } catch {
        setSolvedIds(new Set());
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setProblems([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => {
    if (!problems) return [];
    return [...new Set(problems.map((p) => p.category).filter(Boolean))].sort();
  }, [problems]);

  const solvedCount = solvedIds ? solvedIds.size : 0;

  const filtered = useMemo(() => {
    if (!problems) return [];
    return problems
      .filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
      .filter((p) => difficulty === 'All' || p.difficulty === difficulty)
      .filter((p) => category === 'All' || p.category === category)
      .filter((p) => !solvedOnly || solvedIds.has(p.id));
  }, [problems, search, difficulty, category, solvedOnly, solvedIds]);

  if (error) {
    return (
      <main className="container py-4">
        <ErrorAlert message={error} onRetry={load} />
      </main>
    );
  }

  if (problems === null || solvedIds === null) {
    return (
      <main className="container py-4">
        <SkeletonStats />
        <SkeletonList rows={6} />
      </main>
    );
  }

  return (
    <main className="container py-4">
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="bc-card d-flex align-items-center gap-3 p-3">
            <span className="bc-pill bc-pill-accent p-2"><Library size={18} /></span>
            <div>
              <div className="bc-stat-value">{problems.length}</div>
              <div className="small" style={{ color: 'var(--bc-muted)' }}>Total problems</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="bc-card d-flex align-items-center gap-3 p-3">
            <span className="bc-pill bc-pill-accepted p-2"><Trophy size={18} /></span>
            <div>
              <div className="bc-stat-value">{solvedCount}</div>
              <div className="small" style={{ color: 'var(--bc-muted)' }}>Solved by me</div>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row gap-2 mb-3">
        <div className="position-relative flex-grow-1">
          <Search
            size={16}
            className="position-absolute"
            style={{ left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--bc-muted)' }}
            aria-hidden="true"
          />
          <input
            className="form-control"
            style={{ paddingLeft: '36px' }}
            placeholder="Search by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search problems by title"
          />
        </div>
        <select
          className="form-select"
          style={{ maxWidth: '220px' }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="button"
          className={`bc-chip d-flex align-items-center gap-1${solvedOnly ? ' active' : ''}`}
          onClick={() => setSolvedOnly((s) => !s)}
          aria-pressed={solvedOnly}
        >
          <CheckCircle2 size={14} /> Solved
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {['All', ...DIFFICULTIES].map((d) => (
          <button
            key={d}
            type="button"
            className={`bc-chip${difficulty === d ? ' active' : ''}`}
            onClick={() => setDifficulty(d)}
            aria-pressed={difficulty === d}
          >
            {d === 'All' ? 'All levels' : d}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bc-card">
          <EmptyState icon={Search} title="No problems found" message="Try adjusting your search or filters." />
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((p) => {
            const solved = solvedIds.has(p.id);
            return (
              <Link to={`/problems/${p.id}`} key={p.id} className="text-decoration-none">
                <div className="bc-card bc-problem-card d-flex flex-column flex-md-row align-items-md-center gap-2 gap-md-3 p-3">
                  <span className="text-nowrap small" style={{ color: 'var(--bc-muted)', minWidth: '42px' }}>#{p.id}</span>
                  <div className="flex-grow-1">
                    <div className="fw-semibold" style={{ color: 'var(--bc-text)' }}>{p.title}</div>
                    <div className="small" style={{ color: 'var(--bc-muted)' }}>{p.category}</div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <DifficultyPill difficulty={p.difficulty} />
                    <span className="small text-nowrap" style={{ color: 'var(--bc-muted)' }}>{p.points} pts</span>
                    <span style={{ minWidth: '24px', textAlign: 'center' }}>
                      {solved && <CheckCircle2 size={20} style={{ color: 'var(--bc-success)' }} aria-label="Solved" />}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
