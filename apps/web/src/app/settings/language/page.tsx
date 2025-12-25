export default function LanguageSettings() {
  const langs = ['English', 'हिन्दी', 'বাংলা', 'தமிழ்', 'اردو', 'Français'];
  return (
    <main className="container">
      <header className="appHeader">🌐 Language</header>
      <section className="card">
        <div className="grid2">
          {langs.map((l) => (
            <button key={l} className="btn ghost" style={{ height: 48 }}>{l}</button>
          ))}
        </div>
      </section>
    </main>
  );
}
