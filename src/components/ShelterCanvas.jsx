import React, { useEffect, useRef } from 'react';

/**
 * Live 2D HTML5 Canvas cutaway of the 2085 Surface Energy Array & Underground Shelter.
 * Renders sky/weather conditions, spinning wind turbines, solar panels, backup generator,
 * energy conduits with animated current pulses, 4 shelter bays, survivor silhouettes, and Level 20 core.
 */
export default function ShelterCanvas({ level, gameState, reducedMotion }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ level, gameState, reducedMotion });
  stateRef.current = { level, gameState, reducedMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let phase = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(300, Math.floor(w * dpr));
      canvas.height = Math.max(160, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = () => {
      const { level: lvl, gameState: gs, reducedMotion: rm } = stateRef.current;
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 220;

      if (gs.status === 'playing' && !rm) {
        phase += 0.045;
      }

      const groundY = Math.round(h * 0.34);

      // 1. Surface Sky
      const solarFactor = gs.solarFactor ?? 0.6;
      const isNight = lvl.env.dayCycle === 'night' || solarFactor < 0.12;
      const isStorm = lvl.env.dayCycle === 'storm';

      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      if (isStorm) {
        skyGrad.addColorStop(0, '#090f18');
        skyGrad.addColorStop(1, '#1a2736');
      } else if (isNight) {
        skyGrad.addColorStop(0, '#04070e');
        skyGrad.addColorStop(1, '#0d192a');
      } else {
        skyGrad.addColorStop(0, '#0a1e33');
        skyGrad.addColorStop(1, '#15324a');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, groundY);

      // Sun or Moon
      const celestialX = w * 0.14;
      const celestialY = groundY * 0.38;
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, 13, 0, Math.PI * 2);
      if (isNight) {
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
      } else {
        ctx.fillStyle = isStorm ? '#94a3b8' : '#facc15';
        ctx.shadowColor = isStorm ? 'transparent' : 'rgba(250, 204, 21, 0.7)';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Clouds for cloudy / storm
      if (lvl.env.dayCycle === 'cloudy' || isStorm) {
        ctx.fillStyle = isStorm ? 'rgba(51, 65, 85, 0.78)' : 'rgba(148, 163, 184, 0.45)';
        for (let i = 0; i < 4; i++) {
          const cx = ((w * 0.25 * i + phase * 8) % (w + 80)) - 40;
          const cy = 16 + (i % 2) * 14;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 34, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Solar Panels (Left surface)
      const panelBaseX = w * 0.27;
      for (let i = 0; i < 3; i++) {
        const px = panelBaseX + i * 32;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 10, groundY);
        ctx.lineTo(px + 10, groundY - 12);
        ctx.stroke();

        ctx.fillStyle = gs.solarKw > 0.5 ? '#0284c7' : '#1e293b';
        ctx.strokeStyle = gs.solarKw > 0.5 ? '#38bdf8' : '#475569';
        ctx.beginPath();
        ctx.moveTo(px, groundY - 10);
        ctx.lineTo(px + 22, groundY - 22);
        ctx.lineTo(px + 26, groundY - 16);
        ctx.lineTo(px + 4, groundY - 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 3. Wind Turbines (Center-right surface)
      const turbineCount = 2;
      for (let t = 0; t < turbineCount; t++) {
        const tx = w * (0.64 + t * 0.1);
        const hubY = groundY - 38;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(tx, groundY);
        ctx.lineTo(tx, hubY);
        ctx.stroke();

        const spinSpeed = gs.windKw > 0.2 ? 0.5 + gs.windKw * 0.28 : 0.05;
        const baseAngle = phase * spinSpeed + t * 1.1;
        ctx.strokeStyle = lvl.env.windDamaged ? '#f59e0b' : '#e2e8f0';
        ctx.lineWidth = 2;
        for (let b = 0; b < 3; b++) {
          const ang = baseAngle + (b * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(tx, hubY);
          ctx.lineTo(tx + Math.cos(ang) * 18, hubY + Math.sin(ang) * 18);
          ctx.stroke();
        }
      }

      // 4. Surface Backup Generator & Comms Mast
      const genX = w * 0.85;
      ctx.fillStyle = gs.generatorOn ? '#b45309' : '#334155';
      ctx.fillRect(genX, groundY - 20, 26, 20);
      ctx.strokeStyle = gs.generatorOn ? '#fbbf24' : '#64748b';
      ctx.strokeRect(genX, groundY - 20, 26, 20);
      if (gs.generatorOn && !rm) {
        const puffY = groundY - 26 - ((phase * 14) % 18);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.beginPath();
        ctx.arc(genX + 20, puffY, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Comms mast
      const mastX = w * 0.5;
      ctx.strokeStyle = gs.systems.comms ? '#00e5ff' : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mastX, groundY);
      ctx.lineTo(mastX, groundY - 34);
      ctx.stroke();
      if (gs.systems.comms) {
        const waveR = 6 + ((phase * 10) % 16);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(mastX, groundY - 34, waveR, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
      }

      // Ground soil divider
      ctx.fillStyle = '#0f1722';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // 5. Underground Shelter Bunker
      const padX = 16;
      const bunkerY = groundY + 12;
      const bunkerW = w - padX * 2;
      const bunkerH = h - bunkerY - 12;

      ctx.fillStyle = '#091018';
      ctx.strokeStyle = gs.overloadActive ? '#ef4444' : '#1e3a4c';
      ctx.lineWidth = 2;
      ctx.fillRect(padX, bunkerY, bunkerW, bunkerH);
      ctx.strokeRect(padX, bunkerY, bunkerW, bunkerH);

      // Lighting tint inside shelter
      if (!gs.systems.lighting) {
        ctx.fillStyle = 'rgba(2, 4, 8, 0.42)';
        ctx.fillRect(padX + 1, bunkerY + 1, bunkerW - 2, bunkerH - 2);
      }

      // Power bus bar across top of bunker
      const busY = bunkerY + 12;
      const netColor = gs.overloadActive
        ? '#ef4444'
        : gs.netPowerKw >= 0
          ? '#22c55e'
          : '#00e5ff';

      ctx.strokeStyle = netColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(padX + 14, busY);
      ctx.lineTo(padX + bunkerW - 14, busY);
      ctx.stroke();

      // Animated current dots on power bus
      if (gs.batteryKwh > 0 && !rm) {
        const dotCount = 8;
        ctx.fillStyle = '#ffffff';
        for (let d = 0; d < dotCount; d++) {
          const t = ((d / dotCount + phase * 0.22) % 1);
          const dx = padX + 14 + t * (bunkerW - 28);
          ctx.beginPath();
          ctx.arc(dx, busY, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4 Shelter Chambers
      const isNarrow = w < 460;
      const rooms = [
        {
          title: isNarrow ? 'LIFE SUP' : 'LIFE SUPPORT',
          active: gs.systems.oxygen || gs.systems.water,
          color: gs.systems.oxygen ? '#00e5ff' : '#38bdf8',
          sub: `O₂ ${Math.round(gs.survival.oxygen)}%`,
        },
        {
          title: isNarrow ? 'RATIONS' : 'COLD & RATIONS',
          active: gs.systems.fridge || gs.systems.heating || gs.systems.cooling,
          color: gs.systems.heating ? '#f59e0b' : gs.systems.cooling ? '#38bdf8' : '#22c55e',
          sub: `${gs.survival.temperature.toFixed(0)}°C`,
        },
        {
          title: lvl.hasRestorationCore
            ? isNarrow
              ? 'CORE'
              : 'RESTORE CORE'
            : isNarrow
              ? 'MED/COM'
              : 'MED & COMMS',
          active: gs.systems.medical || gs.systems.comms,
          color: lvl.hasRestorationCore ? '#22c55e' : '#34d399',
          sub: lvl.hasRestorationCore
            ? `CORE ${Math.round(gs.restorationProgress)}%`
            : `HP ${Math.round(gs.survival.health)}%`,
        },
        {
          title: isNarrow ? 'SECURITY' : 'CREW & SEC',
          active: gs.systems.security || gs.systems.entertainment,
          color: gs.systems.entertainment ? '#a855f7' : '#f59e0b',
          sub: `SEC ${Math.round(gs.survival.security)}%`,
        },
      ];

      const gap = 8;
      const roomW = (bunkerW - 24 - gap * 3) / 4;
      const roomY = busY + 10;
      const roomH = bunkerH - 28;

      rooms.forEach((rmInfo, idx) => {
        const rx = padX + 12 + idx * (roomW + gap);

        ctx.fillStyle = rmInfo.active ? 'rgba(0, 229, 255, 0.08)' : 'rgba(15, 23, 34, 0.85)';
        ctx.strokeStyle = rmInfo.active ? rmInfo.color : '#233244';
        ctx.lineWidth = 1.5;
        ctx.fillRect(rx, roomY, roomW, roomH);
        ctx.strokeRect(rx, roomY, roomW, roomH);

        // Drop conduit from bus to room
        ctx.strokeStyle = rmInfo.active ? rmInfo.color : '#1e293b';
        ctx.beginPath();
        ctx.moveTo(rx + roomW / 2, busY);
        ctx.lineTo(rx + roomW / 2, roomY);
        ctx.stroke();

        // Room title & live reading
        ctx.fillStyle = '#cbd5e1';
        ctx.font = isNarrow ? 'bold 8px sans-serif' : 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(rmInfo.title, rx + roomW / 2, roomY + 14);

        ctx.fillStyle = rmInfo.active ? rmInfo.color : '#64748b';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(rmInfo.sub, rx + roomW / 2, roomY + roomH - 8);

        // Animated survivor or core inside room
        if (idx === 2 && lvl.hasRestorationCore) {
          const coreR = 11 + (gs.restorationProgress / 100) * 5;
          ctx.beginPath();
          ctx.arc(rx + roomW / 2, roomY + roomH * 0.52, coreR, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 197, 94, ${0.25 + (gs.restorationProgress / 100) * 0.65})`;
          ctx.fill();
          ctx.strokeStyle = '#4ade80';
          ctx.stroke();
        } else {
          // Simple stylized survivor silhouette
          const sx = rx + roomW / 2 + (rm ? 0 : Math.sin(phase * 1.4 + idx) * 6);
          const sy = roomY + roomH * 0.52;
          ctx.fillStyle = gs.survival.health > 50 ? '#93c5fd' : '#fca5a5';
          ctx.beginPath();
          ctx.arc(sx, sy - 6, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(sx - 3.5, sy - 1, 7, 11);
        }
      });

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
    };
  }, []);

  return (
    <div className="panel-card shelter-canvas-card">
      <div className="panel-heading">
        <span>SHELTER SUB-LEVEL 4 // LIVE 2D MONITOR</span>
        <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          {level.env.dayCycle.toUpperCase()} • {gameState.ambientTemp.toFixed(0)}°C EXT
        </span>
      </div>
      <div className="shelter-canvas-wrap">
        <canvas ref={canvasRef} aria-label="2D Underground Shelter Simulation Canvas" />
      </div>
    </div>
  );
}
