export default function HanshaEO({ params }: { params: { id: string } }) {
  return (
    <main className="container">
      <header className="appHeader">🧭 Hansha — EO #{params.id}</header>
      <section className="card">
        <div className="photoPlaceholder">PHOTO</div>
        <div className="statusBar statusChecking">Under Review</div>
        <div style={{ display: 'grid', gap: 12 }}>
          <button className="btn ok">✔ Confirm</button>
          <button className="btn ghost">✖ Reject</button>
          <button className="btn ghost">⚠ Need more evidence</button>
          <a className="btn ghost" href={`/hansha/dispute/${params.id}`}>⚖ Arbitrate</a>
        </div>
      </section>
    </main>
  );
}
