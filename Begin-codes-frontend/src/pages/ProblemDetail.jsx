import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertTriangle, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProblem, getTemplates } from '../services/problemService';
import { submitSolution, runSolution, getMySubmissions } from '../services/submissionService';
import { getErrorMessage } from '../api/client';
import { starterFor } from '../utils/starterCode';
import { DifficultyPill, Pill, StatusPill } from '../components/Pills';
import CodeEditor from '../components/CodeEditor';
import Loader from '../components/Loader';
import ErrorAlert from '../components/ErrorAlert';

const LANGUAGES = [
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'javascript', label: 'JavaScript' },
];

function ResultIcon({ status }) {
  if (status === 'Accepted') return <CheckCircle2 size={16} />;
  if (status === 'Wrong Answer') return <XCircle size={16} />;
  if (status === 'Time Limit Exceeded') return <Clock size={16} />;
  return <AlertTriangle size={16} />;
}

function ResultPanel({ submission }) {
  const status = submission.status;
  const alertClass =
    status === 'Accepted'
      ? 'alert-success'
      : status === 'Wrong Answer'
        ? 'alert-danger'
        : status === 'Time Limit Exceeded'
          ? 'alert-warning'
          : 'alert-warning';

  return (
    <div className={`alert ${alertClass} mt-3 mb-0`} role="status">
      <div className="d-flex align-items-center gap-2 fw-semibold">
        <ResultIcon status={status} />
        {status}
        {submission.run && <span className="small fw-normal">(sample tests only, not saved)</span>}
      </div>
      {submission.details && (
        <pre className="bc-mono bc-code-block mt-2 mb-0" style={{ maxHeight: '180px' }}>
          {submission.details}
        </pre>
      )}
    </div>
  );
}

export default function ProblemDetail() {
  const { id } = useParams();
  const { refreshMe } = useAuth();
  const [problem, setProblem] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('description');
  const [mySubs, setMySubs] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [language, setLanguage] = useState('java');
  const [codes, setCodes] = useState({});
  const [templates, setTemplates] = useState({});
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const [p, subs] = await Promise.all([getProblem(id), getMySubmissions()]);
      setProblem(p);
      if (p.functionName) {
        try {
          setTemplates(await getTemplates(id));
        } catch {
          setTemplates({});
        }
      } else {
        setTemplates({});
      }
      setMySubs(
        subs
          .filter((s) => Number(s.problemId) === Number(id))
          .sort((a, b) => b.id - a.id)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isFn = !!(problem && problem.functionName);
  const languages = isFn ? LANGUAGES.filter((l) => l.value !== 'c') : LANGUAGES;
  const defaultCode = (lang) => (isFn ? templates[lang] || '' : starterFor(lang));
  const code = codes[language] ?? defaultCode(language);
  const setCode = (value) => setCodes((c) => ({ ...c, [language]: value }));

  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  const handleRun = async () => {
    if (running || submitting) return;
    setRunning(true);
    setSubmitError('');
    setResult(null);
    try {
      const r = await runSolution({ problemId: Number(id), code, language });
      setResult({ status: r.status, details: r.details, run: true });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (submitting || running) return;
    setSubmitting(true);
    setSubmitError('');
    setResult(null);
    try {
      const submission = await submitSolution({ problemId: Number(id), code, language });
      setResult(submission);
      try {
        await refreshMe();
      } catch {
        // solved-count refresh is best-effort
      }
      try {
        const subs = await getMySubmissions();
        setMySubs(subs.filter((s) => Number(s.problemId) === Number(id)).sort((a, b) => b.id - a.id));
      } catch {
        // list refresh is best-effort
      }
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <main className="container py-4">
        <ErrorAlert message={error} onRetry={load} />
        <Link to="/problems" className="btn btn-outline-secondary mt-3">Back to problems</Link>
      </main>
    );
  }

  if (!problem) {
    return (
      <main className="container py-4">
        <Loader label="Loading problem…" />
      </main>
    );
  }

  const hasSampleInput = problem.sampleInput !== null && problem.sampleInput !== undefined;

  return (
    <main className="container py-4">
      <Link to="/problems" className="bc-nav-link small d-inline-block text-decoration-none">← All problems</Link>
      <div className="row g-4 mt-1">
        <div className="col-12 col-lg-5">
          <div className="bc-card p-4">
            <div className="d-flex border-bottom mb-3">
              <button className={`bc-tab${tab === 'description' ? ' active' : ''}`} onClick={() => setTab('description')}>
                Description
              </button>
              <button className={`bc-tab${tab === 'submissions' ? ' active' : ''}`} onClick={() => setTab('submissions')}>
                My submissions
              </button>
            </div>

            {tab === 'description' ? (
              <>
                <h1 className="h4 mb-2">{problem.title}</h1>
                <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
                  <DifficultyPill difficulty={problem.difficulty} />
                  <Pill variant="neutral">{problem.category}</Pill>
                  <Pill variant="accent">{problem.points} points</Pill>
                </div>
                <div className="bc-problem-description">{problem.description}</div>
                {isFn && problem.testCases && problem.testCases.length > 0 && (
                  <div className="mt-4">
                    <div className="small mb-2 fw-semibold text-uppercase" style={{ color: 'var(--bc-muted)', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                      Examples
                    </div>
                    {problem.testCases.map((t, i) => {
                      const names = (problem.params || '').split(',').filter(Boolean).map((x) => x.split(':')[0]);
                      const lines = (t.input || '').split('\n');
                      return (
                        <pre key={t.id ?? i} className="bc-mono bc-code-block mb-2">
                          {lines.map((l, k) => `${names[k] || 'arg' + (k + 1)} = ${l}`).join('\n')}
                          {`\nOutput: ${t.expectedOutput}`}
                        </pre>
                      );
                    })}
                  </div>
                )}
                {!isFn && hasSampleInput && (
                  <div className="mt-4">
                    <div className="small mb-1 fw-semibold text-uppercase" style={{ color: 'var(--bc-muted)', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                      Sample input
                    </div>
                    <pre className="bc-mono bc-code-block mb-0">{problem.sampleInput || '(empty)'}</pre>
                  </div>
                )}
              </>
            ) : mySubs === null ? (
              <Loader label="Loading submissions…" />
            ) : mySubs.length === 0 ? (
              <p className="mb-0" style={{ color: 'var(--bc-muted)' }}>No submissions yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table bc-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Language</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {mySubs.map((s) => (
                      <tr key={s.id}>
                        <td style={{ color: 'var(--bc-muted)' }}>{s.id}</td>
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
            {tab === 'submissions' && expandedId !== null && (() => {
              const sub = mySubs ? mySubs.find((x) => x.id === expandedId) : null;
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

        <div className="col-12 col-lg-7">
          <div className="bc-sticky-side">
            <div className="bc-card p-4">
              <div className="d-flex justify-content-between align-items-end mb-3 gap-3">
                <div style={{ minWidth: '150px' }}>
                  <label className="form-label" htmlFor="language-select">Language</label>
                  <select
                    id="language-select"
                    className="form-select"
                    value={language}
                    onChange={(e) => changeLanguage(e.target.value)}
                  >
                    {languages.map((l) => (
                      <option key={l.value} value={l.value}>{l.label}</option>
                    ))}
                  </select>
                </div>
                <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-secondary px-4"
                  onClick={handleRun}
                  disabled={running || submitting}
                >
                  {running ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Running…
                    </>
                  ) : (
                    'Run'
                  )}
                </button>
                <button
                  className="btn btn-primary px-4"
                  onClick={handleSubmit}
                  disabled={submitting || running}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Running…
                    </>
                  ) : (
                    'Submit'
                  )}
                </button>
                </div>
              </div>
              {submitError && <div className="alert alert-danger py-2">{submitError}</div>}
              {result && <ResultPanel submission={result} />}
              <div className="mt-3" onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); handleSubmit(); } }}>
                <CodeEditor value={code} onChange={setCode} language={language} />
              </div>
              <p className="small mt-2 mb-0" style={{ color: 'var(--bc-muted)' }}>
                Run = sample tests only. Submit = all tests. Ctrl+Enter submits.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}