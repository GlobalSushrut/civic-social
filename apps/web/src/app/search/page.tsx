export default function SearchPage({ searchParams }: { searchParams?: { q?: string } }) {
  const q = searchParams?.q ?? '';
  const results = q
    ? [
        { id: 'eo300', title: 'Broken road near school', cat: '🚧 Road', status: '🟡 Checking' },
        { id: 'eo124', title: 'Clinic open', cat: '🧑‍⚕️ Health', status: '🟢 Resolved' }
      ]
    : [];
  return (
    <main className="container">
      <header className="appHeader">Search</header>
      <section className="card">
        <form action="/search" method="get" style={{ display: 'flex', gap: 8 }}>
          <input className="input" name="q" defaultValue={q} placeholder="Type to search" />
          <button className="btn ok" type="submit">Go</button>
        </form>
      </section>
      <section className="card" style={{ marginTop: 12 }}>
        {q && <div style={{ marginBottom: 8 }}>Results for: <strong>{q}</strong></div>}
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {results.map(r => (
            <li key={r.id} className="row" style={{ alignItems: 'center' }}>
              <a href={`/issue/${r.id}`}>{r.cat} {r.title}</a>
              <span>{r.status}</span>
            </li>
          ))}
          {!q && <li>Type a keyword to search.</li>}
          {q && results.length === 0 && <li>No results.</li>}
        </ul>
      </section>
    </main>
  );
}
