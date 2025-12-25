type Props = {
  title: string;
  category: string; // e.g., '🚧 Road'
  status: 'ok' | 'checking' | 'danger' | 'verified';
  statusText: string;
  distance?: string; // e.g., '📍 1 km' or '📍 Area name'
  showConfirm?: boolean;
  showInfo?: boolean;
};

export default function EvidenceCard({ title, category, status, statusText, distance, showConfirm = true, showInfo = true }: Props) {
  const statusClass =
    status === 'ok' ? 'statusOk' : status === 'checking' ? 'statusChecking' : status === 'danger' ? 'statusDanger' : 'statusVerified';
  return (
    <section className="card">
      <div className="photoPlaceholder">PHOTO</div>
      <div className={`statusBar ${statusClass}`}>{statusText}</div>
      <div className="row" style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span>{category}</span>
          <span style={{ fontWeight: 600 }}>{title}</span>
        </div>
        {distance ? <span className="chip checking">{distance}</span> : null}
      </div>
      <div className="actions">
        {showConfirm && (
          <button className="btn ok">✔ Confirm</button>
        )}
        {showInfo && (
          <button className="btn ghost">❓ What is this?</button>
        )}
      </div>
    </section>
  );
}
