import React from 'react';

export const PageSkeleton: React.FC = () => (
  <div aria-busy="true" aria-live="polite" style={{ maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
    <div className="skeleton" style={{ height: 42, width: '40%', borderRadius: 12 }} />
    <div className="grid-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton" style={{ height: 84, borderRadius: 16 }} />
      ))}
    </div>
    <div className="skeleton" style={{ height: 280, borderRadius: 20 }} />
  </div>
);
