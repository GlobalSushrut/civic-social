export default function HanshaQueue() {
  const items = [
    { id: 'eo130', cat: '⚠️ Safety', status: '🟡 Checking', title: 'Unsafe crossing' },
    { id: 'eo131', cat: '🚰 Water', status: '🟡 Checking', title: 'Water contamination' },
    { id: 'eo132', cat: '🚧 Road', status: '🟣 Acknowledged', title: 'Bridge crack' }
  ];
  return (
    <main className="container">
      <header className="appHeader">🧭 Hansha — Validator queue</header>
      {items.map((it) => (
        <section key={it.id} className="card">
          <div className="row"><strong>{it.cat} {it.title}</strong><span>{it.status}</span></div>
          <div className="actions">
            <a className="btn ok" href={`/hansha/eo/${it.id}`}>Open</a>
          </div>
        </section>
      ))}
    </main>
  );
}
