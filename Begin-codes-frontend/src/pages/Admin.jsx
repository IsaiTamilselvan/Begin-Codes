import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, FolderKanban, Send, Users } from 'lucide-react';
import { getProblems, getProblem, createProblem, updateProblem, deleteProblem } from '../services/problemService';
import { getAllSubmissions } from '../services/submissionService';
import { getAllUsers } from '../services/userService';
import { getErrorMessage } from '../api/client';
import { DifficultyPill, StatusPill, Pill } from '../components/Pills';
import { SkeletonList } from '../components/Skeleton';
import ErrorAlert from '../components/ErrorAlert';
import ConfirmModal from '../components/ConfirmModal';
import ProblemFormModal from '../components/ProblemFormModal';
import EmptyState from '../components/EmptyState';

export default function Admin() {
  const [tab, setTab] = useState('problems');
  const [problems, setProblems] = useState(null);
  const [submissions, setSubmissions] = useState(null);
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [p, s] = await Promise.all([getProblems(), getAllSubmissions()]);
      setProblems(p);
      setSubmissions([...s].sort((a, b) => b.id - a.id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsers((prev) => {
      if (prev !== null) return prev;
      getAllUsers()
        .then(setUsers)
        .catch((err) => {
          setError(getErrorMessage(err));
          setUsers([]);
        });
      return prev;
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab, loadUsers]);

  const categories = problems ? [...new Set(problems.map((p) => p.category).filter(Boolean))] : [];

  const openEdit = async (p) => {
    setFormError('');
    try {
      const full = await getProblem(p.id);
      setEditing(full);
      setFormOpen(true);
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleSave = async (values) => {
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await updateProblem(editing.id, values);
      } else {
        await createProblem(values);
      }
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteProblem(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setDeleteTarget(null);
      setDeleteError(
        err.response && (err.response.status === 400 || err.response.status === 500)
          ? "This problem can't be deleted because it has submissions."
          : getErrorMessage(err)
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <h1 className="h3 mb-0">Admin</h1>
        {tab === 'problems' && (
          <button
            className="btn btn-primary d-inline-flex align-items-center gap-2"
            onClick={() => { setEditing(null); setFormError(''); setFormOpen(true); }}
          >
            <Plus size={16} /> New problem
          </button>
        )}
      </div>

      <ErrorAlert message={deleteError} />
      <ErrorAlert message={error} onRetry={load} />

      <div className="d-flex border-bottom mb-4">
        <button className={`bc-tab d-flex align-items-center gap-2${tab === 'problems' ? ' active' : ''}`} onClick={() => setTab('problems')}>
          <FolderKanban size={15} /> Problems
        </button>
        <button className={`bc-tab d-flex align-items-center gap-2${tab === 'submissions' ? ' active' : ''}`} onClick={() => setTab('submissions')}>
          <Send size={15} /> Submissions
        </button>
        <button className={`bc-tab d-flex align-items-center gap-2${tab === 'users' ? ' active' : ''}`} onClick={() => setTab('users')}>
          <Users size={15} /> Users
        </button>
      </div>

      {tab === 'problems' && (
        problems === null ? (
          <SkeletonList rows={5} />
        ) : problems.length === 0 ? (
          <div className="bc-card"><EmptyState icon={FolderKanban} title="No problems yet" message="Create the first problem." /></div>
        ) : (
          <div className="bc-card p-1">
            <div className="table-responsive">
              <table className="table bc-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Difficulty</th>
                    <th>Points</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.map((p) => (
                    <tr key={p.id}>
                      <td style={{ color: 'var(--bc-muted)' }}>{p.id}</td>
                      <td className="fw-medium">{p.title}</td>
                      <td style={{ color: 'var(--bc-muted)' }}>{p.category}</td>
                      <td><DifficultyPill difficulty={p.difficulty} /></td>
                      <td>{p.points}</td>
                      <td className="text-end text-nowrap">
                        <button
                          className="btn btn-sm btn-outline-secondary me-2"
                          onClick={() => openEdit(p)}
                        >
                          Edit
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(p)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {tab === 'submissions' && (
        submissions === null ? (
          <SkeletonList rows={5} />
        ) : submissions.length === 0 ? (
          <div className="bc-card"><EmptyState icon={Send} title="No submissions yet" /></div>
        ) : (
          <div className="bc-card p-1">
            <div className="table-responsive">
              <table className="table bc-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Problem</th>
                    <th>Language</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s) => (
                    <tr key={s.id}>
                      <td style={{ color: 'var(--bc-muted)' }}>{s.id}</td>
                      <td>{s.username || `#${s.userId}`}</td>
                      <td>{s.problemTitle || `#${s.problemId}`}</td>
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
            {expandedId !== null && (() => {
              const sub = submissions.find((x) => x.id === expandedId);
              if (!sub) return null;
              return (
                <div className="p-3">
                  <pre className="bc-mono bc-code-block">{sub.code}</pre>
                  {sub.details && (
                    <pre className="bc-mono bc-code-block mt-2" style={{ color: 'var(--bc-warning)' }}>{sub.details}</pre>
                  )}
                </div>
              );
            })()}
          </div>
        )
      )}

      {tab === 'users' && (
        users === null ? (
          <SkeletonList rows={5} />
        ) : users.length === 0 ? (
          <div className="bc-card"><EmptyState icon={Users} title="No users yet" /></div>
        ) : (
          <div className="bc-card p-1">
            <div className="table-responsive">
              <table className="table bc-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Solved</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td style={{ color: 'var(--bc-muted)' }}>{u.id}</td>
                      <td className="fw-medium">{u.username}</td>
                      <td style={{ color: 'var(--bc-muted)' }}>{u.email}</td>
                      <td>{u.solvedProblems ?? 0}</td>
                      <td><Pill variant={u.role === 'ADMIN' ? 'accent' : 'neutral'}>{u.role === 'ADMIN' ? 'Admin' : 'User'}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      <ProblemFormModal
        open={formOpen}
        initial={editing}
        existingCategories={categories}
        onSubmit={handleSave}
        onCancel={() => { setFormOpen(false); setEditing(null); }}
        saving={saving}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete problem"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </main>
  );
}