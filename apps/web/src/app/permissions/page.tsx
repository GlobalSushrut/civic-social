export default function Permissions() {
  return (
    <main className="container">
      <header className="appHeader">Permissions</header>
      <section className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>📷 Camera</div>
          <div className="actions"><button className="btn ok">Allow</button></div>
        </div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>📍 Location (approx)</div>
          <div className="actions"><button className="btn ghost">Skip for now</button></div>
        </div>
      </section>
    </main>
  );
}
