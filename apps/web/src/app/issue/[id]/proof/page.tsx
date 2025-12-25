export default function IssueProof({ params }: { params: { id: string } }) {
  return (
    <main className="container">
      <header className="appHeader">🔒 Proofs for #{params.id}</header>
      <section className="card">
        <div className="row"><strong>Checkpoint</strong><span className="chip verified">mock-ckpt-abc123</span></div>
        <div className="row"><strong>Status</strong><span className="chip checking">Unverified (demo)</span></div>
      </section>
      <section className="card">
        <div className="row"><strong>Event log (append-only)</strong></div>
        <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
          <li>e0: report_submitted</li>
          <li>e1: community_confirm</li>
          <li>e2: star_acknowledged</li>
          <li>e3: resolved</li>
        </ul>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn ghost">Copy checkpoint</button>
          <button className="btn ghost">Download proof</button>
        </div>
      </section>
      <section className="card">
        <div className="row"><strong>Notes</strong></div>
        <p style={{ marginTop: 0 }}>This is a stub page. Backend will supply Merkle checkpoint and proof bundle.</p>
      </section>
    </main>
  );
}
