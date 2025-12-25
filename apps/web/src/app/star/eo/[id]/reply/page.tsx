export default function StarReply({ params }: { params: { id: string } }) {
  const actions = ['🟡 Under Review', '🛠 Work Started', '🟢 Issue Fixed', '⚠ Not Our Responsibility'];
  return (
    <main className="container">
      <header className="appHeader">⭐ Official reply — EO #{params.id}</header>
      <section className="card">
        <div className="photoPlaceholder">PHOTO</div>
        <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          {actions.map((a) => (
            <button key={a} className="btn ghost" style={{ height: 48 }}>{a}</button>
          ))}
          <textarea placeholder="(Optional) Short note" style={{ minHeight: 72, borderRadius: 8, border: '1px solid var(--border-neutral)', padding: 8 }} />
          <div className="actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ok">Submit</button>
          </div>
        </div>
      </section>
    </main>
  );
}
