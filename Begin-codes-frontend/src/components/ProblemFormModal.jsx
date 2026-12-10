import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const TYPES = ['int', 'long', 'double', 'boolean', 'String', 'int[]'];
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

const emptyTest = () => ({ inputs: [], expectedOutput: '', hidden: false });

function blankForm() {
  return {
    mode: 'function',
    title: '',
    description: '',
    difficulty: 'Easy',
    category: '',
    points: 0,
    sampleInput: '',
    expectedOutput: '',
    functionName: '',
    returnType: 'int',
    params: [{ name: '', type: 'int' }],
    tests: [emptyTest()],
  };
}

function fromProblem(p) {
  const base = {
    ...blankForm(),
    title: p.title || '',
    description: p.description || '',
    difficulty: p.difficulty || 'Easy',
    category: p.category || '',
    points: p.points ?? 0,
    sampleInput: p.sampleInput || '',
    expectedOutput: p.expectedOutput || '',
  };
  if (!p.functionName) return { ...base, mode: 'stdin' };
  const params = (p.params || '')
    .split(',')
    .filter(Boolean)
    .map((s) => {
      const [name, type] = s.split(':');
      return { name: (name || '').trim(), type: (type || 'int').trim() };
    });
  const tests = (p.testCases || []).map((t) => ({
    inputs: (t.input || '').split('\n'),
    expectedOutput: t.expectedOutput || '',
    hidden: !!t.hidden,
  }));
  return {
    ...base,
    mode: 'function',
    functionName: p.functionName,
    returnType: p.returnType || 'int',
    params: params.length ? params : [{ name: '', type: 'int' }],
    tests: tests.length ? tests : [emptyTest()],
  };
}

export default function ProblemFormModal({ open, initial, existingCategories, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setForm(initial ? fromProblem(initial) : blankForm());
    }
  }, [open, initial]);

  if (!open || !form) return null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setParam = (i, key, value) =>
    setForm((f) => ({ ...f, params: f.params.map((p, idx) => (idx === i ? { ...p, [key]: value } : p)) }));
  const addParam = () => setForm((f) => ({ ...f, params: [...f.params, { name: '', type: 'int' }] }));
  const removeParam = (i) =>
    setForm((f) => ({
      ...f,
      params: f.params.filter((_, idx) => idx !== i),
      tests: f.tests.map((t) => ({ ...t, inputs: t.inputs.filter((_, idx) => idx !== i) })),
    }));

  const setTest = (i, patch) =>
    setForm((f) => ({ ...f, tests: f.tests.map((t, idx) => (idx === i ? { ...t, ...patch } : t)) }));
  const setTestInput = (ti, pi, value) =>
    setForm((f) => ({
      ...f,
      tests: f.tests.map((t, idx) => {
        if (idx !== ti) return t;
        const inputs = [...t.inputs];
        while (inputs.length <= pi) inputs.push('');
        inputs[pi] = value;
        return { ...t, inputs };
      }),
    }));
  const addTest = () => setForm((f) => ({ ...f, tests: [...f.tests, emptyTest()] }));
  const removeTest = (i) => setForm((f) => ({ ...f, tests: f.tests.filter((_, idx) => idx !== i) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.description.trim() || !form.category.trim()) {
      setError('Title, description and category are required.');
      return;
    }
    if (form.points === '' || Number(form.points) < 0) {
      setError('Points must be 0 or greater.');
      return;
    }
    const common = {
      title: form.title.trim(),
      description: form.description,
      difficulty: form.difficulty,
      category: form.category.trim(),
      points: Number(form.points),
    };

    if (form.mode === 'stdin') {
      if (!form.expectedOutput.trim()) {
        setError('Expected output is required.');
        return;
      }
      onSubmit({ ...common, sampleInput: form.sampleInput, expectedOutput: form.expectedOutput });
      return;
    }

    if (!IDENT.test(form.functionName.trim())) {
      setError('Function name must be a valid identifier (letters, digits, _).');
      return;
    }
    if (form.params.length === 0) {
      setError('Add at least one parameter.');
      return;
    }
    const names = form.params.map((p) => p.name.trim());
    if (names.some((n) => !IDENT.test(n))) {
      setError('Every parameter needs a valid name.');
      return;
    }
    if (new Set(names).size !== names.length) {
      setError('Parameter names must be unique.');
      return;
    }
    if (form.tests.length === 0) {
      setError('Add at least one test case.');
      return;
    }
    for (let i = 0; i < form.tests.length; i++) {
      const t = form.tests[i];
      const vals = form.params.map((_, pi) => (t.inputs[pi] ?? '').trim());
      if (vals.some((v) => v === '')) {
        setError(`Test ${i + 1}: fill all parameter values.`);
        return;
      }
      if (!t.expectedOutput.trim()) {
        setError(`Test ${i + 1}: expected output is required.`);
        return;
      }
    }
    if (form.tests.every((t) => t.hidden)) {
      setError('At least one test case must be visible (not hidden).');
      return;
    }

    onSubmit({
      ...common,
      functionName: form.functionName.trim(),
      returnType: form.returnType,
      params: form.params.map((p) => `${p.name.trim()}:${p.type}`).join(','),
      testCases: form.tests.map((t) => ({
        input: form.params.map((_, pi) => (t.inputs[pi] ?? '').trim()).join('\n'),
        expectedOutput: t.expectedOutput.trim(),
        hidden: t.hidden,
      })),
    });
  };

  const isFn = form.mode === 'function';

  return (
    <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" onClick={saving ? undefined : onCancel}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable" role="document" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-header border-0 pb-0">
              <h5 className="modal-title h6">{initial ? 'Edit problem' : 'New problem'}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} disabled={saving} />
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="btn-group mb-3" role="group">
                <button
                  type="button"
                  className={`btn btn-sm ${isFn ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setForm((f) => ({ ...f, mode: 'function' }))}
                >
                  Function style
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${!isFn ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setForm((f) => ({ ...f, mode: 'stdin' }))}
                >
                  Stdin style (old)
                </button>
              </div>

              <div className="mb-3">
                <label className="form-label">Title</label>
                <input className="form-control" value={form.title} onChange={set('title')} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={6} value={form.description} onChange={set('description')} required />
              </div>
              <div className="row">
                <div className="col-12 col-md-4 mb-3">
                  <label className="form-label">Difficulty</label>
                  <select className="form-select" value={form.difficulty} onChange={set('difficulty')}>
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <label className="form-label">Category</label>
                  <input className="form-control" list="bc-categories" value={form.category} onChange={set('category')} required />
                  <datalist id="bc-categories">
                    {existingCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <label className="form-label">Points</label>
                  <input type="number" min={0} className="form-control" value={form.points} onChange={set('points')} required />
                </div>
              </div>

              {isFn ? (
                <>
                  <div className="bc-card-muted p-3 mb-3">
                    <div className="fw-semibold mb-2">Function signature</div>
                    <div className="row g-2 mb-2">
                      <div className="col-12 col-md-6">
                        <label className="form-label small">Function name</label>
                        <input className="form-control bc-mono" placeholder="add" value={form.functionName} onChange={set('functionName')} />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small">Return type</label>
                        <select className="form-select" value={form.returnType} onChange={set('returnType')}>
                          {TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <label className="form-label small">Parameters</label>
                    {form.params.map((p, i) => (
                      <div className="d-flex gap-2 mb-2" key={i}>
                        <input
                          className="form-control bc-mono"
                          placeholder="name (e.g. a)"
                          value={p.name}
                          onChange={(e) => setParam(i, 'name', e.target.value)}
                        />
                        <select className="form-select" style={{ maxWidth: 140 }} value={p.type} onChange={(e) => setParam(i, 'type', e.target.value)}>
                          {TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                        <button type="button" className="bc-icon-btn" onClick={() => removeParam(i)} disabled={form.params.length === 1} aria-label="Remove parameter">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={addParam}>
                      <Plus size={14} className="me-1" /> Add parameter
                    </button>
                    <div className="small mt-2" style={{ color: 'var(--bc-muted)' }}>
                      int[] values: space-separated, e.g. <span className="bc-mono">1 2 3</span>. Boolean: true / false.
                    </div>
                  </div>

                  <div className="bc-card-muted p-3 mb-2">
                    <div className="fw-semibold mb-2">Test cases</div>
                    {form.tests.map((t, ti) => (
                      <div className="border rounded p-2 mb-2" key={ti}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-semibold">Test {ti + 1}</span>
                          <div className="d-flex align-items-center gap-3">
                            <label className="small d-flex align-items-center gap-1 mb-0">
                              <input type="checkbox" checked={t.hidden} onChange={(e) => setTest(ti, { hidden: e.target.checked })} />
                              Hidden
                            </label>
                            <button type="button" className="bc-icon-btn" onClick={() => removeTest(ti)} disabled={form.tests.length === 1} aria-label="Remove test">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <div className="row g-2">
                          {form.params.map((p, pi) => (
                            <div className="col-12 col-md-4" key={pi}>
                              <label className="form-label small mb-1">
                                {p.name || `param ${pi + 1}`} <span style={{ color: 'var(--bc-muted)' }}>({p.type})</span>
                              </label>
                              <input
                                className="form-control form-control-sm bc-mono"
                                value={t.inputs[pi] ?? ''}
                                onChange={(e) => setTestInput(ti, pi, e.target.value)}
                              />
                            </div>
                          ))}
                          <div className="col-12 col-md-4">
                            <label className="form-label small mb-1">Expected output ({form.returnType})</label>
                            <input
                              className="form-control form-control-sm bc-mono"
                              value={t.expectedOutput}
                              onChange={(e) => setTest(ti, { expectedOutput: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={addTest}>
                      <Plus size={14} className="me-1" /> Add test case
                    </button>
                  </div>
                </>
              ) : (
                <div className="row">
                  <div className="col-12 col-md-6 mb-3">
                    <label className="form-label">Sample input (optional)</label>
                    <textarea className="form-control bc-mono" rows={4} value={form.sampleInput} onChange={set('sampleInput')} />
                  </div>
                  <div className="col-12 col-md-6 mb-3">
                    <label className="form-label">Expected output</label>
                    <textarea className="form-control bc-mono" rows={4} value={form.expectedOutput} onChange={set('expectedOutput')} required />
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                    Saving…
                  </>
                ) : initial ? (
                  'Save changes'
                ) : (
                  'Create problem'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}