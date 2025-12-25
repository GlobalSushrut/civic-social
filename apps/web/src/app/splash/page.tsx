export default function Splash() {
  return (
    <main className="container">
      <header className="appHeader">Civic Evidence</header>
      <section className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 18, marginBottom: 8 }}>
          "Report problems. Community checks. Action happens."
        </div>
        <div className="actions" style={{ justifyContent: 'center' }}>
          <a className="btn ok" href="/report/step-1">Start</a>
        </div>
      </section>
    </main>
  );
}
