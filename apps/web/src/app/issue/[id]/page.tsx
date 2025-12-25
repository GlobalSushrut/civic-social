export default function IssueDetail({ params }: { params: { id: string } }) {
  return (
    <main className="container">
      <header className="appHeader">Issue</header>
      <section className="card">
        <div className="photoPlaceholder">PHOTO #{params.id}</div>
        <div className="statusBar statusChecking">Community checking</div>
        <div className="row"><strong>Timeline</strong></div>
        <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
          <li>Reported</li>
          <li>Community checking</li>
          <li>Authority acknowledged</li>
          <li>Resolved</li>
        </ul>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn ok">＋ Add photo</button>
          <button className="btn ghost">✔ Confirm</button>
          <button className="btn ghost">🔔 Follow updates</button>
        </div>
        <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
          <label htmlFor="note"><strong>Optional note</strong></label>
          <textarea id="note" placeholder="Add a short note (max 2 lines)" maxLength={140} />
          <div className="actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ok">Submit note</button>
          </div>
        </div>
      </section>
    </main>
  );
}
