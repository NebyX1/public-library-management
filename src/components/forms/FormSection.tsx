import type { ReactNode } from 'react';

export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="form-card">
      <h2 style={{ marginBottom: 14 }}>{title}</h2>
      <div className="form-grid">{children}</div>
    </section>
  );
}