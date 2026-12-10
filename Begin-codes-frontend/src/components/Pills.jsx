export function DifficultyPill({ difficulty }) {
  const map = { Easy: 'bc-pill-easy', Medium: 'bc-pill-medium', Hard: 'bc-pill-hard' };
  return <span className={`bc-pill ${map[difficulty] || 'bc-pill-neutral'}`}>{difficulty || 'Unknown'}</span>;
}

const STATUS_STYLES = {
  Accepted: 'bc-pill-accepted',
  'Wrong Answer': 'bc-pill-wrong',
  'Compilation Error': 'bc-pill-warning',
  'Runtime Error': 'bc-pill-warning',
  'Time Limit Exceeded': 'bc-pill-warning',
};

export function StatusPill({ status }) {
  return <span className={`bc-pill ${STATUS_STYLES[status] || 'bc-pill-neutral'}`}>{status || 'Unknown'}</span>;
}

export function Pill({ variant = 'neutral', children }) {
  return <span className={`bc-pill bc-pill-${variant}`}>{children}</span>;
}
