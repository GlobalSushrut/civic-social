export default function EditProfile() {
  return (
    <main className="container">
      <header className="appHeader">✏️ Edit profile</header>
      <section className="card">
        <form style={{ display: 'grid', gap: 12 }}>
          <input className="input" placeholder="Display name (optional)" />
          <select className="input" defaultValue="en">
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="bn">বাংলা</option>
            <option value="ta">தமிழ்</option>
            <option value="ur">اردو</option>
            <option value="fr">Français</option>
          </select>
          <input className="input" placeholder="Area (bucket)" />
          <div className="actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ok" type="submit">Save</button>
          </div>
        </form>
      </section>
    </main>
  );
}
