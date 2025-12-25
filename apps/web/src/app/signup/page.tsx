export default function Signup() {
  return (
    <main className="container">
      <header className="appHeader">Create account</header>
      <section className="card">
        <form style={{ display: 'grid', gap: 12 }}>
          <input placeholder="Name" style={{ height: 48, borderRadius: 8, border: '1px solid var(--border-neutral)', padding: '0 12px' }} />
          <input placeholder="Email or phone" style={{ height: 48, borderRadius: 8, border: '1px solid var(--border-neutral)', padding: '0 12px' }} />
          <input placeholder="Password" type="password" style={{ height: 48, borderRadius: 8, border: '1px solid var(--border-neutral)', padding: '0 12px' }} />
          <button className="btn ok" type="submit">Create</button>
        </form>
        <div style={{ marginTop: 12 }}>
          <a href="/login">Have an account? Login</a>
        </div>
      </section>
    </main>
  );
}
