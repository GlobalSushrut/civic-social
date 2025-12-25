export default function SurvaChecklist({ params }: { params: { id: string } }) {
  return (
    <main className="container">
      <header className="appHeader">✅ Validation checklist</header>
      <section className="card">
        <div className="row"><strong>EO</strong><span>#{params.id}</span></div>
        <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" /> Evidence clear
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" /> Duplicate?
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" /> Risk level set
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" /> Needs authority
          </label>
          <textarea placeholder="Note (≤ 6 words)" style={{ minHeight: 72, borderRadius: 8, border: '1px solid var(--border-neutral)', padding: 8 }} />
          <div className="row">
            <span>Quorum: 0/3</span>
            <div className="actions">
              <button className="btn ok">Submit</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
