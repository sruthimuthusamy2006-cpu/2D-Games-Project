import React from 'react';
import {
  Wind,
  Droplets,
  Snowflake,
  HeartPulse,
  ShieldAlert,
  Flame,
  Fan,
  Radio,
  Lightbulb,
  Tv,
} from 'lucide-react';
import { ELECTRICAL_SYSTEMS } from '../data/systems';

const ICON_MAP = {
  Wind,
  Droplets,
  Snowflake,
  HeartPulse,
  ShieldAlert,
  Flame,
  Fan,
  Radio,
  Lightbulb,
  Tv,
};

export default function SystemControls({ gameState, onToggleSystem }) {
  const { systems, activeSystemsCount, totalConsumedKw, overloadActive } = gameState;

  return (
    <section className="panel-card systems-panel">
      <div className="panel-heading">
        <span>Electrical Systems (10 Units)</span>
        <span className="mono" style={{ color: overloadActive ? 'var(--red)' : 'var(--text-secondary)' }}>
          {activeSystemsCount}/10 ON • {totalConsumedKw.toFixed(1)} kW
        </span>
      </div>

      <div className="systems-grid">
        {ELECTRICAL_SYSTEMS.map((sys) => {
          const isOn = Boolean(systems[sys.id]);
          const IconComp = ICON_MAP[sys.icon] || Wind;
          const isLuxuryWarn = sys.id === 'entertainment' && isOn;

          return (
            <div
              key={sys.id}
              className={`system-card ${isOn ? 'is-on' : ''} ${isLuxuryWarn ? 'is-warning' : ''}`}
            >
              <div className="system-card-top">
                <div className="system-title-wrap">
                  <div className="system-icon-box">
                    <IconComp size={17} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="system-name" title={sys.name}>
                      {sys.name}
                    </div>
                    <div className="system-meta-line">
                      <span className="system-kw">{sys.powerKw.toFixed(1)} kW</span>
                      <span className="system-importance">{sys.importance}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`switch-btn ${isOn ? 'on' : ''}`}
                  onClick={() => onToggleSystem(sys.id)}
                  aria-pressed={isOn}
                  aria-label={`Toggle ${sys.name}`}
                >
                  {isOn ? 'ON' : 'OFF'}
                </button>
              </div>

              <p className="system-desc">{isOn ? sys.consequenceOn : sys.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
