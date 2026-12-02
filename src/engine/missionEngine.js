/**
 * Evaluates mission objectives, victory conditions, and failure conditions.
 */

export function evaluateObjective(obj, state) {
  const { systems, survival, batteryPct, totalConsumedKw, generatorOn, commsProgress, restorationProgress, waterProduced, remainingTime } = state;

  switch (obj.type) {
    case 'system_on':
      return {
        ...obj,
        completed: Boolean(systems[obj.systemId]),
        progressText: systems[obj.systemId] ? 'ACTIVE' : 'OFF',
      };

    case 'system_off':
      return {
        ...obj,
        completed: !systems[obj.systemId],
        progressText: !systems[obj.systemId] ? 'OFF (OK)' : 'TURN OFF',
      };

    case 'min_battery':
      return {
        ...obj,
        completed: batteryPct >= obj.targetPct,
        progressText: `${Math.round(batteryPct)}% / ${obj.targetPct}%`,
      };

    case 'min_resource': {
      const val = survival[obj.resource] ?? 0;
      return {
        ...obj,
        completed: val >= obj.target,
        progressText: `${Math.round(val)}% / ${obj.target}%`,
      };
    }

    case 'temp_range': {
      const t = survival.temperature;
      const ok = t >= obj.minTemp && t <= obj.maxTemp;
      return {
        ...obj,
        completed: ok,
        progressText: `${t.toFixed(1)}°C (${obj.minTemp}–${obj.maxTemp}°C)`,
      };
    }

    case 'max_consumption':
      return {
        ...obj,
        completed: totalConsumedKw <= obj.maxKw,
        progressText: `${totalConsumedKw.toFixed(1)} / ≤${obj.maxKw} kW`,
      };

    case 'generator_active':
      return {
        ...obj,
        completed: generatorOn || state.usedGenerator,
        progressText: generatorOn ? 'ONLINE' : state.usedGenerator ? 'DEPLOYED' : 'STANDBY',
      };

    case 'water_produced':
      return {
        ...obj,
        completed: waterProduced >= obj.targetAmount,
        progressText: `${Math.min(Math.round(waterProduced), obj.targetAmount)} / ${obj.targetAmount} L`,
      };

    case 'comms_progress':
      return {
        ...obj,
        completed: commsProgress >= obj.targetPct,
        progressText: `${Math.round(commsProgress)}%`,
      };

    case 'restoration_core':
      return {
        ...obj,
        completed: restorationProgress >= obj.targetPct,
        progressText: `${Math.round(restorationProgress)}%`,
      };

    case 'survive_time':
      return {
        ...obj,
        completed: remainingTime <= 0,
        progressText: remainingTime <= 0 ? 'COMPLETE' : `${Math.ceil(remainingTime)}s left`,
      };

    default:
      return { ...obj, completed: false, progressText: '' };
  }
}

export function evaluateMissionOutcome(level, state) {
  const evaluatedObjectives = level.objectives.map((obj) => evaluateObjective(obj, state));
  const { survival, batteryPct, remainingTime } = state;

  // Immediate failure checks
  if (batteryPct <= 0) {
    return {
      status: 'failed',
      failureReason: 'POWER BLACKOUT: Shelter battery depleted to 0%. Essential life support shut down.',
      evaluatedObjectives,
    };
  }
  if (survival.health <= 0) {
    return {
      status: 'failed',
      failureReason: 'MEDICAL FAILURE: Survivor health dropped to 0%.',
      evaluatedObjectives,
    };
  }
  if (survival.oxygen <= 0) {
    return {
      status: 'failed',
      failureReason: 'OXYGEN EXHAUSTED: Shelter oxygen levels reached 0%.',
      evaluatedObjectives,
    };
  }
  if (survival.water <= 0) {
    return {
      status: 'failed',
      failureReason: 'WATER EXHAUSTED: Shelter clean water reserve reached 0%.',
      evaluatedObjectives,
    };
  }
  if (survival.security <= 0 && level.env.failOnZeroSecurity) {
    return {
      status: 'failed',
      failureReason: 'PERIMETER BREACH: Shelter security collapsed to 0%.',
      evaluatedObjectives,
    };
  }

  // Objective-driven early/exact completion (e.g., L9 comms signal, L14 rescue signal, L20 restoration core)
  if (level.winMode === 'objective') {
    const nonTimerObjectives = evaluatedObjectives.filter((o) => o.type !== 'survive_time');
    const allReady = nonTimerObjectives.every((o) => o.completed);
    if (allReady) {
      return {
        status: 'completed',
        failureReason: null,
        evaluatedObjectives: evaluatedObjectives.map((o) => ({ ...o, completed: true })),
      };
    }
    if (remainingTime <= 0) {
      const firstUnmet = nonTimerObjectives.find((o) => !o.completed);
      return {
        status: 'failed',
        failureReason: `TIME EXPIRED: Failed to complete "${firstUnmet?.label || 'mission objective'}" before the deadline.`,
        evaluatedObjectives,
      };
    }
    return {
      status: 'playing',
      failureReason: null,
      evaluatedObjectives,
    };
  }

  // Timer-driven survival levels
  if (remainingTime <= 0) {
    const unmet = evaluatedObjectives.filter((o) => o.type !== 'survive_time' && !o.completed);
    if (unmet.length === 0) {
      return {
        status: 'completed',
        failureReason: null,
        evaluatedObjectives: evaluatedObjectives.map((o) => ({ ...o, completed: true })),
      };
    }
    return {
      status: 'failed',
      failureReason: `OBJECTIVE UNMET AT SHIFT END: ${unmet[0].label} (${unmet[0].progressText}).`,
      evaluatedObjectives,
    };
  }

  return {
    status: 'playing',
    failureReason: null,
    evaluatedObjectives,
  };
}
