import React from 'react';
import { Home, LayoutGrid, Play, RotateCcw, Settings, Volume2, VolumeX } from 'lucide-react';
import { audioController } from '../utils/audio';

export default function PauseMenu({
  level,
  settings,
  onResume,
  onRestart,
  onToggleSound,
  onOpenSettings,
  onLevelSelect,
  onMainMenu,
}) {
  const soundOn = settings.musicEnabled || settings.sfxEnabled;

  return (
    <div className="modal-backdrop animate-in" role="dialog" aria-modal="true" aria-label="Game Paused">
      <div className="panel-card modal-card">
        <div className="menu-eyebrow">Simulation Paused</div>
        <h2 style={{ margin: '4px 0 6px', color: 'var(--cyan)' }}>
          LEVEL {level.id}: {level.title}
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Press <kbd>Space</kbd> or <kbd>Esc</kbd> to resume control.
        </p>

        <div className="menu-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              audioController.playSfx('click');
              onResume();
            }}
          >
            <Play size={17} /> Resume Mission
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => {
              audioController.playSfx('click');
              onRestart();
            }}
          >
            <RotateCcw size={17} /> Restart Level
          </button>

          <div className="menu-actions-row">
            <button
              className="btn btn-secondary"
              onClick={() => {
                audioController.playSfx('click');
                onToggleSound();
              }}
            >
              {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              Sound: {soundOn ? 'ON' : 'OFF'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                audioController.playSfx('click');
                onOpenSettings();
              }}
            >
              <Settings size={16} /> Settings
            </button>
          </div>

          <div className="menu-actions-row">
            <button
              className="btn btn-secondary"
              onClick={() => {
                audioController.playSfx('click');
                onLevelSelect();
              }}
            >
              <LayoutGrid size={16} /> Level Select
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                audioController.playSfx('click');
                onMainMenu();
              }}
            >
              <Home size={16} /> Main Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
