import { clamp } from '../utils/calculations';

/**
 * Calculates final mission score, breakdown, and 1–3 star rating.
 */
export function calculateMissionScore(level, state, evaluatedObjectives) {
  const baseCompletion = 450 + level.id * 50;
  const batteryScore = Math.round(clamp(state.batteryPct, 0, 100) * 6);
  const healthScore = Math.round(clamp(state.survival.health, 0, 100) * 5);

  const avgEfficiency = state.elapsedTime > 0 ? state.energyScoreAccumulator / state.elapsedTime : 0;
  const energyConservedScore = Math.round(clamp(200 + avgEfficiency * 200, 0, 450));

  const timeRatio = level.durationSeconds > 0 ? clamp(state.remainingTime / level.durationSeconds, 0, 1) : 0;
  const timeEfficiencyScore = Math.round(timeRatio * 350) + state.emergencyChargesLeft * 75;

  const completedCount = evaluatedObjectives.filter((o) => o.completed).length;
  const objectivesBonus = completedCount * 80;

  const totalScore =
    baseCompletion +
    batteryScore +
    healthScore +
    energyConservedScore +
    timeEfficiencyScore +
    objectivesBonus;

  let stars = 1;
  if (state.batteryPct >= 35 && state.survival.health >= 65 && totalScore >= 1350) {
    stars = 2;
  }
  if (state.batteryPct >= 55 && state.survival.health >= 80 && totalScore >= 1650) {
    stars = 3;
  }

  return {
    totalScore,
    stars,
    breakdown: {
      baseCompletion,
      batteryScore,
      healthScore,
      energyConservedScore,
      timeEfficiencyScore,
      objectivesBonus,
    },
  };
}
