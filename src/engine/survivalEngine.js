import { clamp, roundTo } from '../utils/calculations';

/**
 * Updates all 6 survival metrics + mission progression channels (comms, waterProduced, restorationCore).
 */
export function stepSurvival(level, state, energySnapshot, deltaSeconds) {
  const { systems } = state;
  const env = level.env;
  const hasPower = energySnapshot.batteryKwh > 0.05;

  const isOn = (id) => hasPower && Boolean(systems[id]);

  // 1. Oxygen (%)
  const o2Drain = (env.oxygenDrainRate ?? 0.85) * deltaSeconds;
  const o2Gain = isOn('oxygen') ? (env.oxygenGainRate ?? 1.75) * deltaSeconds : 0;
  const oxygen = clamp(state.survival.oxygen - o2Drain + o2Gain, 0, 100);

  // 2. Water (%)
  const waterDrain = (env.waterDrainRate ?? 0.72) * deltaSeconds;
  const waterGain = isOn('water') ? (env.waterGainRate ?? 1.68) * deltaSeconds : 0;
  const water = clamp(state.survival.water - waterDrain + waterGain, 0, 100);
  const waterProduced = state.waterProduced + waterGain;

  // 3. Food (%)
  const baseFoodDrain = (env.foodDrainRate ?? 0.22) * deltaSeconds;
  const spoilageDrain = isOn('fridge') ? 0 : (env.foodSpoilageRate ?? 0.92) * deltaSeconds;
  const food = clamp(state.survival.food - baseFoodDrain - spoilageDrain, 0, 100);

  // 4. Temperature (°C)
  let ambientTemp = env.ambientTempC ?? 21;
  if (env.tempShiftPerSec) {
    ambientTemp = clamp(ambientTemp + env.tempShiftPerSec * state.elapsedTime, -15, 45);
  }
  const thermalDrift = (ambientTemp - state.survival.temperature) * 0.028 * deltaSeconds;
  const heatingDelta = isOn('heating') ? 1.15 * deltaSeconds : 0;
  const coolingDelta = isOn('cooling') ? -1.15 * deltaSeconds : 0;
  const overloadHeat = energySnapshot.overloadActive ? 0.45 * deltaSeconds : 0;
  const temperature = clamp(
    state.survival.temperature + thermalDrift + heatingDelta + coolingDelta + overloadHeat,
    -15,
    50
  );

  // 5. Security (%)
  const baseThreat = (env.securityThreatRate ?? 0) * deltaSeconds;
  const darknessPenalty = !isOn('lighting') && env.darknessPenalty ? 0.35 * deltaSeconds : 0;
  const secRecovery = isOn('security') ? 1.55 * deltaSeconds : 0;
  const security = clamp(
    state.survival.security - baseThreat - darknessPenalty + secRecovery,
    0,
    100
  );

  // 6. Health (%)
  let healthDelta = 0;
  if (oxygen < 35) healthDelta -= 1.35 * deltaSeconds;
  else if (oxygen < 50) healthDelta -= 0.45 * deltaSeconds;

  if (water < 25) healthDelta -= 1.1 * deltaSeconds;
  if (food < 20) healthDelta -= 0.85 * deltaSeconds;
  if (temperature < 12 || temperature > 32) healthDelta -= 1.05 * deltaSeconds;
  if (!isOn('lighting') && env.darknessPenalty) healthDelta -= 0.2 * deltaSeconds;
  if (env.medicalDrainRate) healthDelta -= env.medicalDrainRate * deltaSeconds;

  if (isOn('medical') && oxygen >= 30 && water >= 15) {
    healthDelta += 1.45 * deltaSeconds;
  } else if (
    oxygen >= 65 &&
    water >= 55 &&
    food >= 50 &&
    temperature >= 18 &&
    temperature <= 26 &&
    !env.medicalDrainRate
  ) {
    healthDelta += 0.18 * deltaSeconds;
  }

  const health = clamp(state.survival.health + healthDelta, 0, 100);

  // 7. Communication Signal Progress (%)
  let commsProgress = state.commsProgress;
  if (isOn('comms') && level.hasCommsObjective) {
    const rate = env.commsRatePerSec ?? 2.8;
    commsProgress = clamp(commsProgress + rate * deltaSeconds, 0, 100);
  }

  // 8. Level 20 Restoration Core Progress (%)
  let restorationProgress = state.restorationProgress;
  if (level.hasRestorationCore) {
    const coreSystemsReady =
      isOn('oxygen') &&
      isOn('water') &&
      isOn('fridge') &&
      isOn('medical') &&
      isOn('comms') &&
      isOn('lighting') &&
      energySnapshot.batteryPct >= 20 &&
      health >= 45;
    if (coreSystemsReady) {
      restorationProgress = clamp(
        restorationProgress + (env.restorationRatePerSec ?? 2.35) * deltaSeconds,
        0,
        100
      );
    }
  }

  return {
    survival: {
      oxygen: roundTo(oxygen, 1),
      water: roundTo(water, 1),
      food: roundTo(food, 1),
      health: roundTo(health, 1),
      temperature: roundTo(temperature, 1),
      security: roundTo(security, 1),
    },
    waterProduced: roundTo(waterProduced, 1),
    commsProgress: roundTo(commsProgress, 1),
    restorationProgress: roundTo(restorationProgress, 1),
    ambientTemp: roundTo(ambientTemp, 1),
  };
}
