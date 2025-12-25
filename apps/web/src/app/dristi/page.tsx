export default function Dristi() {
  const items = [
    { group: '🛡 Road Safety Group', title: 'Road repair started', status: '🟢 Work in progress' },
    { group: '🛡 Health Cell', title: 'Clinic opened today', status: '🟢 Resolved' }
  ];
  return (
    <main className="container">
      <header className="appHeader">🟣 Verified updates</header>
      {items.map((it, i) => (
        <section key={i} className="card">
          <div className="photoPlaceholder">PHOTO</div>
          <div className="statusBar statusVerified">Verified by community + authority</div>
          <div className="row"><strong>{it.group}</strong><span>{it.status}</span></div>
          <div style={{ marginTop: 4 }}>{it.title}</div>
        </section>
      ))}
    </main>
  );
}
