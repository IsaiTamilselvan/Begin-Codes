import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, ListChecks, Play, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: ListChecks,
    title: 'Curated problems',
    text: 'Work through problems across difficulty levels and categories, and track what you have already solved.',
  },
  {
    icon: Play,
    title: 'Real execution',
    text: 'Submit in Java, Python, C++, or JavaScript. Your code runs against the expected output with a clear verdict.',
  },
  {
    icon: BarChart3,
    title: 'Progress that sticks',
    text: 'Every attempt is saved. Review your submissions, acceptance rate, and solved count on your profile.',
  },
];

export default function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to="/problems" replace />;

  return (
    <>
      <main className="bc-hero position-relative">
        <div className="bc-hero-glow" aria-hidden="true" />
        <div className="container text-center position-relative" style={{ zIndex: 1 }}>
          <div className="py-5 mt-5">
            <h1 className="bc-hero-title mb-3">Level up your coding</h1>
            <p className="lead mx-auto mb-4" style={{ maxWidth: '540px', color: 'var(--bc-muted)' }}>
              Practice problems, run your code against real test cases, and watch your solved count climb.
            </p>
            <div className="d-flex gap-3 justify-content-center">
              <Link to="/register" className="btn btn-primary btn-lg px-4 d-inline-flex align-items-center gap-2">
                Get started <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn btn-outline-secondary btn-lg px-4">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </main>

      <section className="container pb-5" style={{ maxWidth: '980px' }}>
        <div className="row g-4 py-4">
          {FEATURES.map((f) => (
            <div className="col-12 col-md-4" key={f.title}>
              <div className="bc-card p-4 h-100 bc-problem-card">
                <div className="bc-pill bc-pill-accent mb-3" style={{ width: 'fit-content' }}>
                  <f.icon size={16} />
                </div>
                <h3 className="h6 mb-2">{f.title}</h3>
                <p className="mb-0 small" style={{ color: 'var(--bc-muted)', lineHeight: 1.6 }}>{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
