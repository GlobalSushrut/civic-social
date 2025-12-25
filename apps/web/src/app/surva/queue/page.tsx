export default function SurvaQueue() {
  const items = [
    { id: 'eo123', cat: '🚧 Road', status: '🟡 Checking', title: 'Broken road' },
    { id: 'eo124', cat: '⚡ Power', status: '🟡 Checking', title: 'Transformer noise' }
  ];
  return (
    <main className="container">
      <header className="appHeader">🛠 SURVA — Community Cell</header>
      {items.map((it) => (
        <section key={it.id} className="card">
          <div className="row"><strong>{it.cat} {it.title}</strong><span>{it.status}</span></div>
          <div className="actions">
            <a className="btn ok" href={`/surva/eo/${it.id}/checklist`}>✔ Approve</a>
            <button className="btn ghost">⚠ Quarantine</button>
            <button className="btn ghost">⬆ Escalate</button>
          </div>
        </section>
      ))}
    </main>
  );
}
