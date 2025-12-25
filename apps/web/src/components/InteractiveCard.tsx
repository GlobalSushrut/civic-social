"use client";
import { useRef, useState } from "react";
import EvidenceCard from "./EvidenceCard";

type Props = {
  id?: string;
  title: string;
  category: string;
  status: "ok" | "checking" | "danger" | "verified";
  statusText: string;
  distance?: string;
  showConfirm?: boolean;
  showInfo?: boolean;
  confirms?: number;
  trust?: 'unverified' | 'community' | 'authority' | 'zk_verified';
  onNeedHelp?: () => void;
};

export default function InteractiveCard(props: Props) {
  const [open, setOpen] = useState(false);
  const startY = useRef<number | null>(null);

  function onPointerDown(e: React.PointerEvent) {
    startY.current = e.clientY;
  }
  function onPointerMove(e: React.PointerEvent) {
    if (startY.current == null) return;
    const dy = e.clientY - startY.current;
    // drag up to open
    if (dy < -40) {
      setOpen(true);
      startY.current = null;
    }
  }
  function onPointerUp() {
    startY.current = null;
  }

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onClick={() => setOpen(true)}
      style={{ position: "relative" }}
    >
      {(props.confirms !== undefined || props.trust) && (
        <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6, zIndex: 2 }}>
          {typeof props.confirms === 'number' ? <span className="chip ok">✅ {props.confirms}</span> : null}
          {props.trust ? (
            <span className={`chip ${props.trust === 'zk_verified' || props.trust === 'authority' ? 'verified' : props.trust === 'community' ? 'checking' : 'danger'}`}>
              {props.trust === 'zk_verified' ? '🔒' : props.trust === 'authority' ? '🏛️' : props.trust === 'community' ? '🤝' : '⚪'}
            </span>
          ) : null}
        </div>
      )}
      <EvidenceCard
        title={props.title}
        category={props.category}
        status={props.status}
        statusText={props.statusText}
        distance={props.distance}
        showConfirm={props.showConfirm}
        showInfo={props.showInfo}
      />

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            background: "#fff",
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            boxShadow: "0 -6px 24px rgba(0,0,0,0.15)",
            padding: 12,
            zIndex: 30,
          }}
        >
          <div className="row" style={{ alignItems: "center" }}>
            <strong style={{ fontSize: 16 }}>{props.category} {props.title}</strong>
            <button className="btn ghost" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <a className="btn ghost" href="/report/step-1">✔ Confirm truth</a>
            <a className="btn ghost" href="/report/step-1?type=trust">🛡️ Raise trust note</a>
            <a className="btn ghost" href="/report/step-1?type=event">📣 Raise community event</a>
            {props.id ? <a className="btn ghost" href={`/issue/${props.id}`}>📄 Open details</a> : null}
            {props.id ? <a className="btn ghost" href={`/dristi/${props.id}`}>✅ Verified bulletin</a> : null}
            <a className="btn ghost" href="/settings/privacy">🔒 Proofs & privacy</a>
            <a className="btn ghost" href="/report/change-area">🗺️ Map</a>
            {props.onNeedHelp ? (
              <button className="btn ok" onClick={() => { props.onNeedHelp?.(); setOpen(false); }}>🆘 Request help here</button>
            ) : null}
            <a className="btn ghost" href="/help">❓ What is this?</a>
          </div>
        </div>
      )}
    </div>
  );
}
