import { useState, useCallback, useRef, useEffect } from 'react';
import { getLevelById } from '../data/levels';
import {
  createInitialGameState,
  stepGameState,
  toggleSystemState,
  toggleGeneratorState,
  activateEmergencyReserve,
} from '../engine/gameEngine';
import { useGameTimer } from './useGameTimer';
import { audioController } from '../utils/audio';

export function useGameState(levelId, settings, onMissionComplete) {
  const level = getLevelById(levelId);
  const [gameState, setGameState] = useState(() =>
    createInitialGameState(level, { difficultyAssist: settings.difficultyAssist })
  );
  const prevStatusRef = useRef(gameState.status);
  const prevAlertCountRef = useRef(gameState.alerts.length);
  const completionHandledRef = useRef(false);

  const startLevel = useCallback(
    (targetLevelId = levelId) => {
      const targetLevel = getLevelById(targetLevelId);
      completionHandledRef.current = false;
      prevStatusRef.current = 'playing';
      const fresh = createInitialGameState(targetLevel, {
        difficultyAssist: settings.difficultyAssist,
      });
      prevAlertCountRef.current = fresh.alerts.length;
      setGameState(fresh);
    },
    [levelId, settings.difficultyAssist]
  );

  // Re-initialize when levelId changes
  useEffect(() => {
    startLevel(levelId);
  }, [levelId, startLevel]);

  const handleTick = useCallback(
    (deltaSeconds) => {
      setGameState((prev) => stepGameState(level, prev, deltaSeconds));
    },
    [level]
  );

  useGameTimer(gameState.status === 'playing', handleTick, 200);

  // Audio & completion triggers
  useEffect(() => {
    if (gameState.alerts.length > prevAlertCountRef.current) {
      const latest = gameState.alerts[0];
      if (latest?.severity === 'critical') {
        audioController.playSfx('emergencyAlert');
      } else if (latest?.severity === 'warning') {
        audioController.playSfx('batteryWarn');
      }
      prevAlertCountRef.current = gameState.alerts.length;
    }

    if (prevStatusRef.current !== gameState.status) {
      if (gameState.status === 'completed' && !completionHandledRef.current) {
        completionHandledRef.current = true;
        audioController.playSfx('victory');
        if (onMissionComplete) {
          onMissionComplete(level, gameState, gameState.scoreResult);
        }
      } else if (gameState.status === 'failed') {
        audioController.playSfx('gameOver');
      }
      prevStatusRef.current = gameState.status;
    }
  }, [gameState, level, onMissionComplete]);

  const toggleSystem = useCallback(
    (systemId) => {
      setGameState((prev) => {
        const next = toggleSystemState(level, prev, systemId);
        if (next !== prev) {
          audioController.playSfx(next.systems[systemId] ? 'powerOn' : 'powerOff');
        }
        return next;
      });
    },
    [level]
  );

  const toggleGenerator = useCallback(() => {
    setGameState((prev) => {
      const next = toggleGeneratorState(level, prev);
      if (next !== prev) {
        audioController.playSfx(next.generatorOn ? 'generatorPulse' : 'powerOff');
      }
      return next;
    });
  }, [level]);

  const useEmergencyReserve = useCallback(() => {
    setGameState((prev) => {
      const next = activateEmergencyReserve(level, prev);
      if (next !== prev) {
        audioController.playSfx('emergencyReserve');
      }
      return next;
    });
  }, [level]);

  const togglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev.status === 'playing') {
        audioController.playSfx('click');
        return { ...prev, status: 'paused' };
      }
      if (prev.status === 'paused') {
        audioController.playSfx('click');
        return { ...prev, status: 'playing' };
      }
      return prev;
    });
  }, []);

  return {
    level,
    gameState,
    startLevel,
    toggleSystem,
    toggleGenerator,
    useEmergencyReserve,
    togglePause,
  };
}
