import React from 'react';
import { ArrowLeft, BatteryCharging, HeartPulse, Keyboard, Play, Sun, Zap } from 'lucide-react';
import { ELECTRICAL_SYSTEMS } from '../data/systems';
import { audioController } from '../utils/audio';

export default function Instructions({ onBack, onStartPlaying }) {
  return (
    <div className="screen-container animate-in">
      <div className="screen-header">
        <button
          className="btn btn-secondary"
          onClick={() => {
            audioController.playSfx('click');
            onBack();
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <h2 className="screen-title">How To Play</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            audioController.playSfx('click');
            onStartPlaying();
          }}
        >
          <Play size={16} /> Play Now
        </button>
      </div>

      <section className="panel-card instructions-card">
        <div className="instructions-grid">
          <div className="instruction-box">
            <h3>
              <Zap size={18} /> Energy Formula
            </h3>
            <p>
              <strong>Net Power (kW)</strong> = Energy Generated − Energy Consumed.
              <br />
              <strong>Battery (kWh)</strong> = Previous Battery + (Net Power × Time).
              <br />
              Keep Net Power positive to recharge, or shut down non-essential systems to slow drain!
            </p>
          </div>

          <div className="instruction-box">
            <h3>
              <Sun size={18} /> Energy Sources
            </h3>
            <p>
              <strong>Solar Panels</strong> drop at night or under clouds.
              <br />
              <strong>Wind Turbines</strong> fluctuate naturally (reduced if storm-damaged).
              <br />
              <strong>Backup Generator</strong> adds high kW while fuel lasts—toggle it wisely!
              <br />
              <strong>Emergency Reserve</strong> injects instant kWh during crises.
            </p>
          </div>

          <div className="instruction-box">
            <h3>
              <HeartPulse size={18} /> Survival Indicators
            </h3>
            <p>
              Monitor <strong>Oxygen, Water, Food, Health, Temperature,</strong> and{' '}
              <strong>Security</strong>. Green = Normal, Orange = Warning, Red = Critical. If
              Battery, Health, Oxygen, or Water hits 0%, the mission fails.
            </p>
          </div>

          <div className="instruction-box">
            <h3>
              <Keyboard size={18} /> Controls &amp; Tips
            </h3>
            <p>
              Click or tap any system switch to toggle ON/OFF immediately.
              <br />
              <strong>Spacebar</strong>: Pause / Resume.
              <br />
              <strong>Escape</strong>: Open Pause Menu.
              <br />
              Earn up to <strong>3 Stars</strong> by finishing with high Battery &amp; Health!
            </p>
          </div>
        </div>

        <h3 style={{ margin: '6px 0 10px', color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <BatteryCharging size={18} /> All 10 Shelter Electrical Systems
        </h3>
        <div className="systems-ref-grid">
          {ELECTRICAL_SYSTEMS.map((sys) => (
            <div key={sys.id} className="system-ref-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <strong>{sys.name}</strong>
                <span className="mono" style={{ color: 'var(--orange)' }}>
                  {sys.powerKw} kW
                </span>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                {sys.description}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
