export default function KeysSettings() {
  return (
    <main className="container">
      <header className="appHeader">🔑 Non-custodial keys</header>
      <section className="card">
        <p style={{ marginTop: 0 }}>Your device holds your keys. Keep a backup. We do not store your private key.</p>
        <div className="actions" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button className="btn ghost">Generate new key</button>
          <button className="btn ghost">Export (QR)</button>
          <button className="btn ghost">Backup to file</button>
        </div>
      </section>
      <section className="card">
        <div className="row"><strong>Status</strong></div>
        <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
          <li>Key present: yes (mock)</li>
          <li>Last rotated: N/A</li>
          <li>Signature test: pending</li>
        </ul>
      </section>
    </main>
  );
}
