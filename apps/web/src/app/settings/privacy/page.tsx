export default function PrivacyBasics() {
  return (
    <main className="container">
      <header className="appHeader">🔒 Privacy basics</header>
      <section className="card">
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          <li>No raw GPS stored; only area buckets</li>
          <li>No public names on issues</li>
          <li>Evidence can be redacted before publish</li>
          <li>All changes are append-only (auditable)</li>
        </ul>
      </section>
    </main>
  );
}
