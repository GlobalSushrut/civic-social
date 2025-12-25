export default function DristiDetail({ params }: { params: { id: string } }) {
  return (
    <main className="container">
      <header className="appHeader">🟣 Verified update</header>
      <section className="card">
        <div className="photoPlaceholder">PHOTO #{params.id}</div>
        <div className="statusBar statusVerified">Verified by community + authority</div>
        <div className="row"><strong>🛡 Road Safety Group</strong><span>🟢 Work in progress</span></div>
        <div style={{ marginTop: 8 }}>Road repair started on Ward 12.</div>
      </section>
    </main>
  );
}
