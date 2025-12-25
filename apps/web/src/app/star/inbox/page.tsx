export default function StarInbox() {
  const items = [
    { id: 'eo200', title: 'Road collapse', cat: '🚧 Road', sev: '🔴 Dangerous', verified: 3 },
    { id: 'eo201', title: 'Water leak', cat: '🚰 Water', sev: '🟡 Medium', verified: 4 }
  ];
  return (
    <main className="container">
      <header className="appHeader">📍 Your area — Pre‑broadcast queue</header>
      {items.map((it) => (
        <section key={it.id} className="card">
          <div className="photoPlaceholder">PHOTO</div>
          <div className="row"><strong>{it.cat} {it.title}</strong><span>{it.sev}</span></div>
          <div className="row"><span>✔ Community verified ({it.verified})</span></div>
          <div className="actions">
            <a href={`/star/eo/${it.id}/reply`} className="btn ok">Respond</a>
            <a href={`/issue/${it.id}`} className="btn ghost">View</a>
          </div>
        </section>
      ))}
    </main>
  );
}
