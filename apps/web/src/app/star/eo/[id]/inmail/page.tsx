export default function StarInmail({ params }: { params: { id: string } }) {
  const thread = [
    { from: '🛡 Road Safety Group', time: 'Today', text: 'Please share contractor details.' },
    { from: '⭐ Authority', time: 'Today', text: 'Site visit at 3 PM.' }
  ];
  return (
    <main className="container">
      <header className="appHeader">📥 Inmail — EO #{params.id}</header>
      <section className="card">
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
          {thread.map((m, i) => (
            <li key={i}>
              <div style={{ fontWeight: 600 }}>{m.from} <span style={{ fontWeight: 400, opacity: 0.7 }}>· {m.time}</span></div>
              <div>{m.text}</div>
            </li>
          ))}
        </ul>
        <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
          <textarea placeholder="Write a short message" style={{ minHeight: 72, borderRadius: 8, border: '1px solid var(--border-neutral)', padding: 8 }} />
          <div className="actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ok">Reply</button>
          </div>
        </div>
      </section>
    </main>
  );
}
