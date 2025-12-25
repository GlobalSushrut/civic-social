export default function MyReports() {
  const reports = [
    { id: '123', title: 'Broken road', status: '🟡 Checking' },
    { id: '124', title: 'Clinic open', status: '🟢 Resolved' },
    { id: '125', title: 'Power restored', status: '🟣 Verified' },
  ];
  return (
    <main className="container">
      <header className="appHeader">📷 My reports</header>
      <section className="card">
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {reports.map(r => (
            <li key={r.id} className="row" style={{ alignItems: 'center' }}>
              <a href={`/issue/${r.id}`}>{r.title}</a>
              <span>{r.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
