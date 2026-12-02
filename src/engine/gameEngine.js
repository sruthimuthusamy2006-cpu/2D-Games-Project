import { SYSTEM_MAP } from '../data/systems';
import { calculateBatteryPercent, clamp, roundTo } from '../utils/calculations';
import { stepEnergy } from './energyEngine';
import { stepSurvival } from './survivalEngine';
import { evaluateMissionOutcome, evaluateObjective } from './missionEngine';
import { calculateMissionScore } from './scoringEngine';

/**
 * Builds deterministic initial state for any of the 20 levels.
 */
export function createInitialGameState(level, options = {}) {
  const capacity = level.batteryCapacityKwh || 100;
  const startPct = clamp(level.startingBatteryPct ?? 60, 5, 100);
  const startKwh = roundTo((startPct / 100) * capacity, 2);

  const initialSystems = {
    oxygen: false,
    water: false,
    fridge: false,
    medical: false,
    security: false,
    heating: false,
    cooling: false,
    comms: false,
    lighting: false,
    entertainment: false,
    ...level.initialSystems,
  };

  let initialConsumedKw = 0;
  for (const [id, on] of Object.entries(initialSystems)) {
    if (on && SYSTEM_MAP[id]) initialConsumedKw += SYSTEM_MAP[id].powerKw;
  }

  const baseState = {
    levelId: level.id,
    status: 'playing', // 'playing' | 'paused' | 'completed' | 'failed'
    elapsedTime: 0,
    remainingTime: level.durationSeconds,
    batteryCapacityKwh: capacity,
    batteryKwh: startKwh,
    batteryPct: startPct,
    minBatteryPct: startPct,
    solarKw: roundTo((level.env.solarMaxKw || 0) * 0.6, 2),
    windKw: roundTo((level.env.windMaxKw || 0) * 0.6, 2),
    generatorKw: level.initialGeneratorOn ? level.env.generatorKw || 9.5 : 0,
    totalGeneratedKw: 0,
    totalConsumedKw: roundTo(initialConsumedKw, 2),
    netPowerKw: 0,
    activeSystemsCount: Object.values(initialSystems).filter(Boolean).length,
    generatorOn: Boolean(level.initialGeneratorOn),
    usedGenerator: Boolean(level.initialGeneratorOn),
    fuelRemaining: level.env.generatorFuel ?? 100,
    emergencyChargesLeft: level.env.emergencyCharges ?? 1,
    emergencyBoostKwh: level.env.emergencyBoostKwh ?? 20,
    solarFactor: 0.7,
    overloadActive: false,
    systems: initialSystems,
    survival: {
      oxygen: level.initialSurvival?.oxygen ?? 78,
      water: level.initialSurvival?.water ?? 76,
      food: level.initialSurvival?.food ?? 80,
      health: level.initialSurvival?.health ?? 88,
      temperature: level.initialSurvival?.temperature ?? level.env.ambientTempC ?? 21,
      security: level.initialSurvival?.security ?? 85,
    },
    ambientTemp: level.env.ambientTempC ?? 21,
    waterProduced: 0,
    commsProgress: 0,
    restorationProgress: 0,
    energyScoreAccumulator: 0,
    difficultyAssist: Boolean(options.difficultyAssist),
    alerts: [
      {
        id: `init-${level.id}`,
        severity: 'info',
        message: `Level ${level.id}: ${level.title} initialized. Stabilize shelter power.`,
        time: 0,
      },
    ],
    lastAlertFlags: {},
    failureReason: null,
    scoreResult: null,
    evaluatedObjectives: [],
  };

  baseState.totalGeneratedKw = roundTo(
    baseState.solarKw + baseState.windKw + baseState.generatorKw,
    2
  );
  baseState.netPowerKw = roundTo(baseState.totalGeneratedKw - baseState.totalConsumedKw, 2);
  baseState.evaluatedObjectives = level.objectives.map((obj) => evaluateObjective(obj, baseState));

  return baseState;
}

function pushAlert(alerts, severity, message, time) {
  const entry = {
    id: `${severity}-${Math.round(time * 10)}-${alerts.length}`,
    severity,
    message,
    time: roundTo(time, 1),
  };
  return [entry, ...alerts].slice(0, 6);
}

/**
 * Pure per-tick simulation step.
 */
export function stepGameState(level, prevState, deltaSeconds) {
  if (prevState.status !== 'playing' || deltaSeconds <= 0) {
    return prevState;
  }

  const dt = Math.min(deltaSeconds, 0.5);
  const elapsedTime = prevState.elapsedTime + dt;
  const remainingTime = Math.max(0, prevState.remainingTime - dt);

  const energy = stepEnergy(level, prevState, dt);
  const surv = stepSurvival(level, { ...prevState, elapsedTime }, energy, dt);

  let alerts = prevState.alerts;
  const flags = { ...prevState.lastAlertFlags };

  if (energy.generatorExhaustedNow && !flags.fuelEmpty) {
    alerts = pushAlert(alerts, 'warning', 'Backup Generator fuel depleted! Switch to conservation mode.', elapsedTime);
    flags.fuelEmpty = true;
  }
  if (energy.batteryPct <= 20 && !flags.lowBattCrit) {
    alerts = pushAlert(alerts, 'critical', 'CRITICAL BATTERY (<20%)! Shut down non-essential systems or use Emergency Reserve!', elapsedTime);
    flags.lowBattCrit = true;
  } else if (energy.batteryPct <= 35 && !flags.lowBattWarn) {
    alerts = pushAlert(alerts, 'warning', 'Low Battery Warning (<35%). Reduce power consumption.', elapsedTime);
    flags.lowBattWarn = true;
  } else if (energy.batteryPct > 45) {
    flags.lowBattWarn = false;
    flags.lowBattCrit = false;
  }

  if (energy.overloadActive && !flags.overload) {
    alerts = pushAlert(alerts, 'critical', `GRID OVERLOAD! Consumption exceeds ${level.env.overloadThresholdKw} kW limit!`, elapsedTime);
    flags.overload = true;
  } else if (!energy.overloadActive) {
    flags.overload = false;
  }

  if (surv.survival.oxygen <= 35 && !flags.lowO2) {
    alerts = pushAlert(alerts, 'critical', 'OXYGEN CRITICAL! Activate Oxygen Generator immediately.', elapsedTime);
    flags.lowO2 = true;
  } else if (surv.survival.oxygen > 50) {
    flags.lowO2 = false;
  }

  if (surv.survival.water <= 30 && !flags.lowWater) {
    alerts = pushAlert(alerts, 'warning', 'Water reserves low! Activate Water Purifier.', elapsedTime);
    flags.lowWater = true;
  } else if (surv.survival.water > 45) {
    flags.lowWater = false;
  }

  if ((surv.survival.temperature < 14 || surv.survival.temperature > 30) && !flags.tempCrit) {
    alerts = pushAlert(alerts, 'critical', `EXTREME TEMPERATURE (${surv.survival.temperature.toFixed(1)}°C)! Adjust climate control.`, elapsedTime);
    flags.tempCrit = true;
  } else if (surv.survival.temperature >= 17 && surv.survival.temperature <= 27) {
    flags.tempCrit = false;
  }

  if (surv.survival.security <= 35 && !flags.secLow) {
    alerts = pushAlert(alerts, 'critical', 'SECURITY ALERT! Activate Security Cameras immediately.', elapsedTime);
    flags.secLow = true;
  } else if (surv.survival.security > 55) {
    flags.secLow = false;
  }

  const nextState = {
    ...prevState,
    elapsedTime,
    remainingTime,
    ...energy,
    ...surv,
    alerts,
    lastAlertFlags: flags,
  };

  const outcome = evaluateMissionOutcome(level, nextState);
  nextState.evaluatedObjectives = outcome.evaluatedObjectives;

  if (outcome.status === 'completed') {
    nextState.status = 'completed';
    nextState.scoreResult = calculateMissionScore(level, nextState, outcome.evaluatedObjectives);
  } else if (outcome.status === 'failed') {
    nextState.status = 'failed';
    nextState.failureReason = outcome.failureReason;
  }

  return nextState;
}

export function toggleSystemState(level, state, systemId) {
  if (state.status !== 'playing' || !SYSTEM_MAP[systemId]) return state;
  const nextSystems = {
    ...state.systems,
    [systemId]: !state.systems[systemId],
  };

  let consumed = 0;
  let activeCount = 0;
  for (const [id, on] of Object.entries(nextSystems)) {
    if (on && SYSTEM_MAP[id]) {
      consumed += SYSTEM_MAP[id].powerKw;
      activeCount += 1;
    }
  }
  const totalConsumedKw = roundTo(consumed, 2);
  const netPowerKw = roundTo(state.totalGeneratedKw - totalConsumedKw, 2);
  const overloadActive =
    typeof level.env.overloadThresholdKw === 'number' &&
    totalConsumedKw > level.env.overloadThresholdKw;

  const updated = {
    ...state,
    systems: nextSystems,
    totalConsumedKw,
    activeSystemsCount: activeCount,
    netPowerKw,
    overloadActive,
  };
  updated.evaluatedObjectives = level.objectives.map((obj) => evaluateObjective(obj, updated));
  return updated;
}

export function toggleGeneratorState(level, state) {
  if (state.status !== 'playing') return state;
  if (level.env.generatorAvailable === false) return state;
  if (!state.generatorOn && state.fuelRemaining <= 0) return state;

  const nextGenOn = !state.generatorOn;
  const genKw = nextGenOn ? level.env.generatorKw || 9.5 : 0;
  const assistMult = state.difficultyAssist ? 1.15 : 1.0;
  const effectiveGenKw = roundTo(genKw * assistMult, 2);
  const prevGenKw = state.generatorKw;
  const totalGeneratedKw = roundTo(state.totalGeneratedKw - prevGenKw + effectiveGenKw, 2);
  const netPowerKw = roundTo(totalGeneratedKw - state.totalConsumedKw, 2);

  const updated = {
    ...state,
    generatorOn: nextGenOn,
    generatorKw: effectiveGenKw,
    totalGeneratedKw,
    netPowerKw,
    usedGenerator: state.usedGenerator || nextGenOn,
    alerts: pushAlert(
      state.alerts,
      'info',
      nextGenOn ? 'Backup Generator ENGAGED.' : 'Backup Generator switched to STANDBY.',
      state.elapsedTime
    ),
  };
  updated.evaluatedObjectives = level.objectives.map((obj) => evaluateObjective(obj, updated));
  return updated;
}

export function activateEmergencyReserve(level, state) {
  if (state.status !== 'playing' || state.emergencyChargesLeft <= 0) return state;

  const newKwh = clamp(state.batteryKwh + state.emergencyBoostKwh, 0, state.batteryCapacityKwh);
  const newPct = roundTo(calculateBatteryPercent(newKwh, state.batteryCapacityKwh), 1);

  const updated = {
    ...state,
    batteryKwh: roundTo(newKwh, 2),
    batteryPct: newPct,
    emergencyChargesLeft: state.emergencyChargesLeft - 1,
    alerts: pushAlert(
      state.alerts,
      'info',
      `Emergency Battery Reserve discharged (+${state.emergencyBoostKwh} kWh)!`,
      state.elapsedTime
    ),
  };
  updated.evaluatedObjectives = level.objectives.map((obj) => evaluateObjective(obj, updated));
  return updated;
}
