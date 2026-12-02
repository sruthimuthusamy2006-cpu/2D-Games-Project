import React from 'react';
import { BatteryCharging, Fuel, Sun, Wind } from 'lucide-react';

export default function EnergySources({
  level,
  gameState,
  onToggleGenerator,
  onUseEmergencyReserve,
}) {
  const { solarKw, windKw, generatorKw, generatorOn, fuelRemaining, emergencyChargesLeft, emergencyBoostKwh } =
    gameState;

  return (
    <section className="panel-card sources-panel">
      <h3 className="panel-heading">
        <span>Energy Sources</span>
        <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          {level.env.dayCycle.toUpperCase()}
        </span>
      </h3>

      {/* 1. Solar Panels */}
      <div className="source-card">
        <div className="source-top">
          <span className="source-label">
            <Sun size={16} color="#facc15" /> Solar Panels
          </span>
          <span className="mono" style={{ color: solarKw > 0 ? 'var(--green)' : 'var(--text-muted)' }}>
            +{solarKw.toFixed(1)} kW
          </span>
        </div>
        <div className="source-sub">
          <span>
            {level.env.dayCycle === 'night'
              ? 'Nighttime — 0% irradiance'
              : level.env.dayCycle === 'cloudy'
                ? 'Cloud cover limiting output'
                : level.env.dayCycle === 'storm'
                  ? 'Storm blackout attenuation'
                  : 'Surface array nominal'}
          </span>
        </div>
      </div>

      {/* 2. Wind Turbines */}
      <div className="source-card">
        <div className="source-top">
          <span className="source-label">
            <Wind size={16} color="#38bdf8" /> Wind Turbines
          </span>
          <span className="mono" style={{ color: windKw > 0 ? 'var(--cyan)' : 'var(--text-muted)' }}>
            +{windKw.toFixed(1)} kW
          </span>
        </div>
        <div className="source-sub">
          <span>
            {level.env.windDamaged ? 'Storm-damaged (45% cap)' : 'Variable atmospheric flow'}
          </span>
        </div>
      </div>

      {/* 3. Backup Generator */}
      <div className="source-card">
        <div className="source-top">
          <span className="source-label">
            <Fuel size={16} color="#fb923c" /> Backup Generator
          </span>
          <button
            className={`switch-btn ${generatorOn ? 'on' : ''}`}
            disabled={fuelRemaining <= 0}
            onClick={onToggleGenerator}
            aria-label="Toggle Backup Generator"
          >
            {generatorOn ? 'ON' : fuelRemaining <= 0 ? 'EMPTY' : 'OFF'}
          </button>
        </div>
        <div className="source-sub">
          <span>Output: +{generatorKw.toFixed(1)} kW</span>
          <span className="mono">Fuel: {fuelRemaining.toFixed(0)}%</span>
        </div>
        <div className="fuel-bar-track">
          <div className="fuel-bar-fill" style={{ width: `${fuelRemaining}%` }} />
        </div>
      </div>

      {/* 4. Emergency Battery Reserve */}
      <div className="source-card">
        <div className="source-top">
          <span className="source-label">
            <BatteryCharging size={16} color="#22c55e" /> Emergency Reserve
          </span>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--cyan)' }}>
            {emergencyChargesLeft} left
          </span>
        </div>
        <div className="source-sub" style={{ marginTop: 7 }}>
          <span>+{emergencyBoostKwh} kWh burst</span>
          <button
            className="btn btn-warning"
            style={{ padding: '4px 10px', minHeight: 32, fontSize: '0.72rem' }}
            disabled={emergencyChargesLeft <= 0 || gameState.batteryPct >= 95}
            onClick={onUseEmergencyReserve}
          >
            DISCHARGE
          </button>
        </div>
      </div>
    </section>
  );
}
