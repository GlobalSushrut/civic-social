export default function HanshaDispute({ params }: { params: { id: string } }) {
  return (
    <main className="container">
      <header className="appHeader">⚖ Dispute — EO #{params.id}</header>
      <section className="card">
        <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <strong>Side A evidence</strong>
            <div className="photoPlaceholder" style={{ marginTop: 8 }}>PHOTO/PROOF</div>
          </div>
          <div style={{ flex: 1 }}>
            <strong>Side B evidence</strong>
            <div className="photoPlaceholder" style={{ marginTop: 8 }}>PHOTO/PROOF</div>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          <div className="grid2">
            <button className="btn ghost">Keep</button>
            <button className="btn ghost">Quarantine</button>
          </div>
          <button className="btn ghost">Merge</button>
          <div>
            <strong>History log</strong>
            <ul style={{ marginTop: 8 }}>
              <li>12:10 — Evidence added</li>
              <li>12:20 — Quarantine lifted</li>
            </ul>
          </div>
          <div className="actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ok">Submit</button>
          </div>
        </div>
      </section>
    </main>
  );
}
