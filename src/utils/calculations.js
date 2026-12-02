/**
 * Deterministic calculations and formatting helpers.
 */

export const SIM_HOURS_PER_SECOND = 0.2; // 1 real second = 12 simulation minutes

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function roundTo(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Net Energy Calculation:
 * Net Power (kW) = Energy Generated Rate (kW) - Energy Consumed Rate (kW)
 * Net Energy Change (kWh) = Net Power (kW) * deltaHours (h)
 * New Battery (kWh) = clamp(Previous Battery + Net Energy Change, 0, Capacity)
 */
export function calculateNetPowerKw(generatedKw, consumedKw) {
  return roundTo(generatedKw - consumedKw, 2);
}

export function calculateBatteryDeltaKwh(netPowerKw, deltaSeconds, simHoursPerSec = SIM_HOURS_PER_SECOND) {
  const deltaHours = deltaSeconds * simHoursPerSec;
  return netPowerKw * deltaHours;
}

export function calculateBatteryPercent(batteryKwh, capacityKwh) {
  if (!capacityKwh || capacityKwh <= 0) return 0;
  return clamp((batteryKwh / capacityKwh) * 100, 0, 100);
}

export function formatTimeMMSS(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getStatusSeverity(value, { warning = 45, critical = 25 } = {}) {
  if (value <= critical) return 'critical';
  if (value <= warning) return 'warning';
  return 'normal';
}

export function getTempSeverity(tempC) {
  if (tempC < 12 || tempC > 32) return 'critical';
  if (tempC < 17 || tempC > 27) return 'warning';
  return 'normal';
}
