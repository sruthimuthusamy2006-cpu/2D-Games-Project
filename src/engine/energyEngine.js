import { SYSTEM_MAP } from '../data/systems';
import {
  SIM_HOURS_PER_SECOND,
  calculateBatteryDeltaKwh,
  calculateBatteryPercent,
  calculateNetPowerKw,
  clamp,
  roundTo,
} from '../utils/calculations';

/**
 * Computes renewable and generator output (kW) for the current simulation tick.
 */
export function computeGeneration(level, state, deltaSeconds) {
  const { env } = level;
  const elapsed = state.elapsedTime;
  const duration = level.durationSeconds;
  const progress = duration > 0 ? elapsed / duration : 0;

  // 1. Solar Panel generation
  let solarFactor = 0;
  switch (env.dayCycle) {
    case 'day':
      solarFactor = 0.88 + 0.12 * Math.sin(progress * Math.PI);
      break;
    case 'cloudy':
      solarFactor = 0.34 + 0.14 * Math.sin(elapsed * 0.25);
      break;
    case 'night':
      solarFactor = 0;
      break;
    case 'storm':
      solarFactor = 0.14 + 0.08 * Math.sin(elapsed * 0.4);
      break;
    case 'cycle': {
      // Starts in daylight, dips to dusk/night in the middle, recovers or stays low
      const wave = Math.cos(progress * Math.PI * 1.35);
      solarFactor = clamp((wave + 0.35) * 0.72, 0, 1);
      break;
    }
    default:
      solarFactor = 0.8;
  }
  const solarKw = roundTo((env.solarMaxKw || 0) * solarFactor, 2);

  // 2. Wind Turbine generation
  const windBase = env.windDamaged ? (env.windMaxKw || 0) * 0.45 : env.windMaxKw || 0;
  const windWave = 0.65 + 0.35 * Math.sin(elapsed * 0.22 + 0.8);
  const windKw = roundTo(windBase * windWave, 2);

  // 3. Backup Generator
  let generatorKw = 0;
  let fuelRemaining = state.fuelRemaining;
  let generatorOn = state.generatorOn;
  let generatorExhaustedNow = false;

  if (generatorOn && env.generatorAvailable !== false) {
    if (fuelRemaining > 0) {
      generatorKw = env.generatorKw || 9.5;
      const burnRate = env.fuelBurnPerSec ?? 2.2;
      fuelRemaining = clamp(fuelRemaining - burnRate * deltaSeconds, 0, 100);
      if (fuelRemaining <= 0) {
        fuelRemaining = 0;
        generatorOn = false;
        generatorKw = 0;
        generatorExhaustedNow = true;
      }
    } else {
      generatorOn = false;
      generatorKw = 0;
    }
  }

  const totalGeneratedKw = roundTo(solarKw + windKw + generatorKw, 2);

  return {
    solarKw,
    windKw,
    generatorKw,
    totalGeneratedKw,
    fuelRemaining,
    generatorOn,
    generatorExhaustedNow,
    solarFactor,
  };
}

/**
 * Computes total active power consumption (kW) across all 10 electrical systems.
 */
export function computeConsumption(systemsState) {
  let totalConsumedKw = 0;
  let activeCount = 0;

  for (const [id, isOn] of Object.entries(systemsState)) {
    if (isOn && SYSTEM_MAP[id]) {
      totalConsumedKw += SYSTEM_MAP[id].powerKw;
      activeCount += 1;
    }
  }

  return {
    totalConsumedKw: roundTo(totalConsumedKw, 2),
    activeCount,
  };
}

/**
 * Updates battery state (kWh & %), net energy balance, and overload/reserve tracking.
 */
export function stepEnergy(level, state, deltaSeconds) {
  const assistMultiplier = state.difficultyAssist ? 1.15 : 1.0;
  const gen = computeGeneration(level, state, deltaSeconds);
  const effectiveGeneratedKw = roundTo(gen.totalGeneratedKw * assistMultiplier, 2);
  const cons = computeConsumption(state.systems);

  const netPowerKw = calculateNetPowerKw(effectiveGeneratedKw, cons.totalConsumedKw);
  const deltaKwh = calculateBatteryDeltaKwh(netPowerKw, deltaSeconds, SIM_HOURS_PER_SECOND);

  const nextBatteryKwh = clamp(state.batteryKwh + deltaKwh, 0, state.batteryCapacityKwh);
  const batteryPct = calculateBatteryPercent(nextBatteryKwh, state.batteryCapacityKwh);

  // Track energy efficiency / conserved metric
  const wastedLuxuryKw = state.systems.entertainment ? SYSTEM_MAP.entertainment.powerKw : 0;
  const overloadActive =
    typeof level.env.overloadThresholdKw === 'number' &&
    cons.totalConsumedKw > level.env.overloadThresholdKw;

  let overloadPenaltyKwh = 0;
  if (overloadActive) {
    // Grid overload wastes extra energy as heat
    overloadPenaltyKwh = 1.4 * deltaSeconds * SIM_HOURS_PER_SECOND;
  }

  const finalBatteryKwh = clamp(nextBatteryKwh - overloadPenaltyKwh, 0, state.batteryCapacityKwh);
  const finalBatteryPct = calculateBatteryPercent(finalBatteryKwh, state.batteryCapacityKwh);

  const conservedDelta =
    (netPowerKw >= 0 ? 0.6 : 0) + (wastedLuxuryKw === 0 ? 0.4 : -0.5);

  return {
    solarKw: roundTo(gen.solarKw * assistMultiplier, 2),
    windKw: roundTo(gen.windKw * assistMultiplier, 2),
    generatorKw: roundTo(gen.generatorKw * assistMultiplier, 2),
    totalGeneratedKw: effectiveGeneratedKw,
    totalConsumedKw: cons.totalConsumedKw,
    activeSystemsCount: cons.activeCount,
    netPowerKw,
    batteryKwh: roundTo(finalBatteryKwh, 3),
    batteryPct: roundTo(finalBatteryPct, 1),
    fuelRemaining: roundTo(gen.fuelRemaining, 1),
    generatorOn: gen.generatorOn,
    generatorExhaustedNow: gen.generatorExhaustedNow,
    solarFactor: gen.solarFactor,
    overloadActive,
    minBatteryPct: Math.min(state.minBatteryPct, roundTo(finalBatteryPct, 1)),
    energyScoreAccumulator: state.energyScoreAccumulator + conservedDelta * deltaSeconds,
    usedGenerator: state.usedGenerator || gen.generatorKw > 0,
  };
}
