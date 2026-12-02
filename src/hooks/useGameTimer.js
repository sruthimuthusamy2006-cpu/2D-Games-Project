import { useEffect, useRef } from 'react';

/**
 * Deterministic fixed-cadence game loop hook.
 */
export function useGameTimer(isRunning, onTick, intervalMs = 200) {
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  useEffect(() => {
    if (!isRunning) return undefined;

    let lastTime = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const deltaSeconds = Math.min(0.4, (now - lastTime) / 1000);
      lastTime = now;
      onTickRef.current(deltaSeconds);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isRunning, intervalMs]);
}
