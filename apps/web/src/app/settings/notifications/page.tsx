export default function NotificationSettings() {
  return (
    <main className="container">
      <header className="appHeader">🔔 Notifications</header>
      <section className="card">
        <div style={{ display: 'grid', gap: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" defaultChecked /> Push notifications
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" /> Email updates
          </label>
          <div>
            <div style={{ marginBottom: 6 }}>Nearby radius</div>
            <select className="input" defaultValue="1km">
              <option value="500m">500 m</option>
              <option value="1km">1 km</option>
              <option value="2km">2 km</option>
            </select>
          </div>
        </div>
      </section>
    </main>
  );
}
