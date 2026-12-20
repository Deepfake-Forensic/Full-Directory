import type { ReactNode } from 'react';

const ITEMS: Array<{ term: string; body: ReactNode }> = [
  {
    term: 'Request',
    body: (
      <>
        Each video is submitted to the selected model's endpoint as the multipart field <code>video</code>.
      </>
    ),
  },
  {
    term: 'Decision',
    body: 'The service averages the two clip scores and compares the result with its saved threshold.',
  },
  {
    term: 'Confidence',
    body: 'Confidence is the model score for the reported class.',
  },
];

export function ApiContract() {
  return (
    <section id="api-contract" className="border-t border-rule py-12">
      <h2 className="font-display text-2xl font-semibold tracking-tight">API contract</h2>
      <dl className="mt-6 grid gap-6 sm:grid-cols-3">
        {ITEMS.map((item) => (
          <div key={item.term} className="rounded-xl border border-rule bg-panel p-5">
            <dt className="text-sm font-semibold">{item.term}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-ink-soft">{item.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
