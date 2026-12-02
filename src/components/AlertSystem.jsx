import React from 'react';
import { AlertTriangle, Info, Siren } from 'lucide-react';

export default function AlertSystem({ gameState }) {
  const { alerts, overloadActive } = gameState;

  return (
    <section className="panel-card alerts-panel">
      <h3 className="panel-heading">
        <span>
          <Siren size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
          System Alerts &amp; Telemetry
        </span>
        <span
          className="mono"
          style={{
            fontSize: '0.72rem',
            color: overloadActive ? 'var(--red)' : 'var(--green)',
          }}
        >
          {overloadActive ? 'GRID OVERLOAD' : 'BUS NOMINAL'}
        </span>
      </h3>

      <div className="alerts-feed" aria-live="polite">
        {alerts.map((al) => (
          <div key={al.id} className={`alert-row ${al.severity}`}>
            {al.severity === 'critical' ? (
              <Siren size={15} color="#f87171" style={{ flexShrink: 0, marginTop: 1 }} />
            ) : al.severity === 'warning' ? (
              <AlertTriangle size={15} color="#fbbf24" style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
              <Info size={15} color="#00e5ff" style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <div style={{ flex: 1 }}>
              <span>{al.message}</span>
            </div>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              {al.time.toFixed(0)}s
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
