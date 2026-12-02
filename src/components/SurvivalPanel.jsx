import React from 'react';
import { Droplets, HeartPulse, Shield, Thermometer, Utensils, Wind } from 'lucide-react';
import { clamp, getStatusSeverity, getTempSeverity } from '../utils/calculations';

function barColorForSeverity(sev) {
  if (sev === 'critical') return '#ef4444';
  if (sev === 'warning') return '#f59e0b';
  return '#22c55e';
}

export default function SurvivalPanel({ level, gameState }) {
  const { survival, commsProgress, restorationProgress } = gameState;

  const metrics = [
    {
      id: 'oxygen',
      label: 'Oxygen',
      value: survival.oxygen,
      display: `${survival.oxygen.toFixed(0)}%`,
      sev: getStatusSeverity(survival.oxygen, { warning: 50, critical: 35 }),
      Icon: Wind,
    },
    {
      id: 'water',
      label: 'Water',
      value: survival.water,
      display: `${survival.water.toFixed(0)}%`,
      sev: getStatusSeverity(survival.water, { warning: 45, critical: 25 }),
      Icon: Droplets,
    },
    {
      id: 'food',
      label: 'Food',
      value: survival.food,
      display: `${survival.food.toFixed(0)}%`,
      sev: getStatusSeverity(survival.food, { warning: 45, critical: 25 }),
      Icon: Utensils,
    },
    {
      id: 'health',
      label: 'Health',
      value: survival.health,
      display: `${survival.health.toFixed(0)}%`,
      sev: getStatusSeverity(survival.health, { warning: 60, critical: 35 }),
      Icon: HeartPulse,
    },
    {
      id: 'temperature',
      label: 'Temperature',
      value: clamp(((survival.temperature + 10) / 55) * 100, 0, 100),
      display: `${survival.temperature.toFixed(1)}°C`,
      sev: getTempSeverity(survival.temperature),
      Icon: Thermometer,
    },
    {
      id: 'security',
      label: 'Security',
      value: survival.security,
      display: `${survival.security.toFixed(0)}%`,
      sev: getStatusSeverity(survival.security, { warning: 55, critical: 35 }),
      Icon: Shield,
    },
  ];

  return (
    <section className="panel-card survival-panel">
      <h3 className="panel-heading">
        <span>Survivor Vitals</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>STATUS MONITOR</span>
      </h3>

      {metrics.map(({ id, label, value, display, sev, Icon }) => (
        <div key={id} className="survival-meter">
          <div className="survival-meter-top">
            <span className="survival-label">
              <Icon size={14} color={barColorForSeverity(sev)} />
              {label}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="mono" style={{ fontWeight: 800 }}>
                {display}
              </span>
              <span className={`survival-status-tag status-${sev}`}>{sev}</span>
            </div>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${clamp(value, 0, 100)}%`,
                background: barColorForSeverity(sev),
              }}
            />
          </div>
        </div>
      ))}

      {level.hasCommsObjective && (
        <div className="survival-meter" style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border-metal)' }}>
          <div className="survival-meter-top">
            <span className="survival-label" style={{ color: 'var(--cyan)' }}>
              Signal Transmission
            </span>
            <span className="mono" style={{ color: 'var(--cyan)', fontWeight: 800 }}>
              {commsProgress.toFixed(0)}%
            </span>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{ width: `${commsProgress}%`, background: 'var(--cyan)' }}
            />
          </div>
        </div>
      )}

      {level.hasRestorationCore && (
        <div className="survival-meter" style={{ marginTop: 10 }}>
          <div className="survival-meter-top">
            <span className="survival-label" style={{ color: 'var(--green)' }}>
              Restoration Core Charge
            </span>
            <span className="mono" style={{ color: 'var(--green)', fontWeight: 800 }}>
              {restorationProgress.toFixed(0)}%
            </span>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${restorationProgress}%`,
                background: 'linear-gradient(90deg, var(--cyan), var(--green))',
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
