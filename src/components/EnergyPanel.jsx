import React from 'react';
import { BatteryCharging, Zap } from 'lucide-react';
import { getStatusSeverity } from '../utils/calculations';

export default function EnergyPanel({ gameState }) {
  const {
    batteryPct,
    batteryKwh,
    batteryCapacityKwh,
    totalGeneratedKw,
    totalConsumedKw,
    netPowerKw,
    overloadActive,
  } = gameState;

  const sev = getStatusSeverity(batteryPct, { warning: 35, critical: 20 });
  const fillBg =
    sev === 'critical'
      ? 'linear-gradient(90deg, #dc2626, #ef4444)'
      : sev === 'warning'
        ? 'linear-gradient(90deg, #d97706, #f59e0b)'
        : 'linear-gradient(90deg, #00c6e0, #22c55e)';

  return (
    <section className="panel-card energy-panel">
      <h3 className="panel-heading">
        <span>
          <BatteryCharging size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
          Battery &amp; Power Grid
        </span>
        <span className={`survival-status-tag status-${sev}`}>{sev}</span>
      </h3>

      <div className="battery-visual-wrap">
        <div className="battery-body" role="progressbar" aria-valuenow={Math.round(batteryPct)} aria-valuemin={0} aria-valuemax={100}>
          <div className="battery-fill" style={{ width: `${batteryPct}%`, background: fillBg }} />
        </div>
        <div className="battery-readout">
          <span
            className="battery-pct-big"
            style={{
              color:
                sev === 'critical' ? 'var(--red)' : sev === 'warning' ? 'var(--orange)' : 'var(--cyan)',
            }}
          >
            {batteryPct.toFixed(1)}%
          </span>
          <span className="battery-kwh-sub">
            {batteryKwh.toFixed(1)} / {batteryCapacityKwh} kWh
          </span>
        </div>
      </div>

      <div className="energy-stats-grid">
        <div className="energy-stat-box">
          <span>Generated</span>
          <strong style={{ color: 'var(--green)' }}>+{totalGeneratedKw.toFixed(1)} kW</strong>
        </div>
        <div className="energy-stat-box">
          <span>Consumed</span>
          <strong style={{ color: overloadActive ? 'var(--red)' : 'var(--orange)' }}>
            -{totalConsumedKw.toFixed(1)} kW
          </strong>
        </div>
        <div className="energy-stat-box" style={{ gridColumn: 'span 2' }}>
          <span>Net Power Balance</span>
          <strong className={netPowerKw >= 0 ? 'net-positive' : 'net-negative'}>
            <Zap size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {netPowerKw >= 0 ? '+' : ''}
            {netPowerKw.toFixed(2)} kW ({netPowerKw >= 0 ? 'CHARGING' : 'DISCHARGING'})
          </strong>
        </div>
      </div>
    </section>
  );
}
