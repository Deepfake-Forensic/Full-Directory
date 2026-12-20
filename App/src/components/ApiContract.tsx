export function ApiContract() {
  return (
    <section id="api-contract" className="border-t border-rule py-10">
      <h2 className="font-display text-2xl font-medium">API contract</h2>
      <p className="mt-2 text-sm text-ink-soft">
        Each video is submitted to the selected model's endpoint as the multipart field <code>video</code>.
        The service averages the two clip scores and compares the result with its saved threshold.
        Confidence is the model score for the reported class.
      </p>
    </section>
  );
}
