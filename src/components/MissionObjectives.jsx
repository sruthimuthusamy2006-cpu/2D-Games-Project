import React from 'react';
import { CheckCircle2, Circle, Target } from 'lucide-react';

export default function MissionObjectives({ level, gameState }) {
  const { evaluatedObjectives } = gameState;
  const doneCount = evaluatedObjectives.filter((o) => o.completed).length;

  return (
    <section className="panel-card objectives-panel">
      <h3 className="panel-heading">
        <span>
          <Target size={15} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
          Mission Objectives ({doneCount}/{evaluatedObjectives.length})
        </span>
        <span style={{ fontSize: '0.72rem', color: 'var(--green)' }}>
          {level.winMode === 'objective' ? 'GOAL-DRIVEN' : 'SURVIVE TIMER'}
        </span>
      </h3>

      <div className="objectives-list">
        {evaluatedObjectives.map((obj) => (
          <div key={obj.id} className={`objective-item ${obj.completed ? 'done' : ''}`}>
            <div className="objective-left">
              {obj.completed ? (
                <CheckCircle2 size={15} color="#4ade80" style={{ flexShrink: 0 }} />
              ) : (
                <Circle size={15} color="#64748b" style={{ flexShrink: 0 }} />
              )}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{obj.label}</span>
            </div>
            <span className="objective-progress">{obj.progressText}</span>
          </div>
        ))}
      </div>

      <div className="hint-strip">
        <strong>Officer Tip:</strong> {level.hint}
      </div>
    </section>
  );
}
