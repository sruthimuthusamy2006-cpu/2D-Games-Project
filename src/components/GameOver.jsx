import React from 'react';
import { AlertOctagon, Home, LayoutGrid, RotateCcw } from 'lucide-react';
import { audioController } from '../utils/audio';

export default function GameOver({ level, gameState, onRetry, onLevelSelect, onMainMenu }) {
  return (
    <div className="modal-backdrop animate-in" role="dialog" aria-modal="true" aria-label="Mission Failed">
      <div className="panel-card modal-card" style={{ borderColor: 'rgba(239, 68, 68, 0.55)' }}>
        <AlertOctagon size={44} color="#ef4444" style={{ marginBottom: 8 }} />
        <div className="menu-eyebrow" style={{ color: 'var(--red)' }}>
          Mission Failed
        </div>
        <h2 style={{ margin: '4px 0 10px' }}>
          LEVEL {level.id}: {level.title}
        </h2>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 8,
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#fecaca',
            fontSize: '0.88rem',
            marginBottom: 12,
          }}
        >
          {gameState.failureReason || 'Shelter systems failed to meet mission parameters.'}
        </div>

        <div className="hint-strip" style={{ textAlign: 'left', marginBottom: 18 }}>
          <strong>Recovery Tip:</strong> {level.hint}
        </div>

        <div className="menu-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              audioController.playSfx('click');
              onRetry();
            }}
          >
            <RotateCcw size={17} /> Retry Level {level.id}
          </button>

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
