import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="container">
      <div className="bc-empty py-5 mt-5">
        <FileQuestion size={48} strokeWidth={1.5} aria-hidden="true" />
        <h1 className="h3 mb-2">Page not found</h1>
        <p className="mb-4">The page you are looking for does not exist.</p>
        <Link to="/problems" className="btn btn-primary px-4">Go to problems</Link>
      </div>
    </main>
  );
}
