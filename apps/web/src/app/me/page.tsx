export default function Me() {
  return (
    <main className="container">
      <header className="appHeader">👤 My profile</header>
      <section className="card">
        <div style={{ marginBottom: 8 }}>🟢 Trusted member</div>
        <div style={{ marginBottom: 16 }}>⭐ Star member (if any)</div>
        <div className="row"><a href="/me/reports">📷 My reports</a><span /></div>
        <div className="row"><a href="/settings/language">🌐 Language</a><span /></div>
        <div className="row"><a href="/help">❓ Help</a><span /></div>
        <div className="row"><a href="/me/edit">✏️ Edit profile</a><span /></div>
      </section>
    </main>
  );
}
