import React, { useState } from 'react';
import { ArrowLeft, Trash2, Volume2, ShieldCheck } from 'lucide-react';
import { audioController } from '../utils/audio';

export default function Settings({ saveData, onUpdateSettings, onResetProgress, onBack }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDoneMsg, setResetDoneMsg] = useState(false);

  const { settings } = saveData;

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
        <h2 className="screen-title">System Settings</h2>
      </div>

      <section className="panel-card settings-card">
        <div className="settings-list">
          <div className="setting-row">
            <div className="setting-info">
              <h4>Background Music</h4>
              <p>Ambient shelter synthesizer audio loop.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                className="range-input"
                aria-label="Music Volume"
                value={settings.musicVolume}
                onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
              />
              <button
                className={`btn ${settings.musicEnabled ? 'btn-success' : 'btn-secondary'}`}
                onClick={() => {
                  const next = !settings.musicEnabled;
                  onUpdateSettings({ musicEnabled: next });
                  audioController.playSfx('click');
                }}
              >
                <Volume2 size={16} /> {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <h4>Sound Effects (SFX)</h4>
              <p>Switch toggles, generator pulses, battery warnings, and mission alerts.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                className="range-input"
                aria-label="SFX Volume"
                value={settings.sfxVolume}
                onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) })}
              />
              <button
                className={`btn ${settings.sfxEnabled ? 'btn-success' : 'btn-secondary'}`}
                onClick={() => {
                  const next = !settings.sfxEnabled;
                  onUpdateSettings({ sfxEnabled: next });
                  if (next) audioController.playSfx('powerOn');
                }}
              >
                {settings.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <h4>Energy Efficiency Assist</h4>
              <p>Grants +15% renewable &amp; generator output for relaxed academic demonstrations.</p>
            </div>
            <button
              className={`btn ${settings.difficultyAssist ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                audioController.playSfx('click');
                onUpdateSettings({ difficultyAssist: !settings.difficultyAssist });
              }}
            >
              <ShieldCheck size={16} /> {settings.difficultyAssist ? 'ENABLED' : 'STANDARD'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <h4>Reduced Motion</h4>
              <p>Disables pulsing animations and slows canvas motion for accessibility.</p>
            </div>
            <button
              className={`btn ${settings.reducedMotion ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                audioController.playSfx('click');
                onUpdateSettings({ reducedMotion: !settings.reducedMotion });
              }}
            >
              {settings.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row" style={{ borderColor: 'rgba(239, 68, 68, 0.35)' }}>
            <div className="setting-info">
              <h4 style={{ color: '#fca5a5' }}>Reset Campaign Progress</h4>
              <p>Clears all unlocked levels, star ratings, high scores, and achievements.</p>
            </div>

            {!confirmReset ? (
              <button
                className="btn btn-danger"
                onClick={() => {
                  audioController.playSfx('click');
                  setConfirmReset(true);
                  setResetDoneMsg(false);
                }}
              >
                <Trash2 size={16} /> Reset Progress
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setResetDoneMsg(true);
                    audioController.playSfx('powerOff');
                  }}
                >
                  Confirm Wipe
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    audioController.playSfx('click');
                    setConfirmReset(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {resetDoneMsg && (
            <div style={{ color: 'var(--green)', fontSize: '0.86rem', fontWeight: 700 }}>
              All saved progress has been safely reset to Level 1.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
