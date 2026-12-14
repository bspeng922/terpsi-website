/**
 * StagePreview — Renders the Hero beat-reactive spectrum canvas and the Music Stage
 * BPM pulse bars without external dependencies.
 *
 * CALLING SPEC:
 *   window.TerpsiStagePreview.init(canvasEl, meterContainerEl) -> {
 *     setBpm(bpm: number, accentColor: string): void,
 *     setStageMode(mode: 'concert' | 'lineup' | 'handbook'): void,
 *     triggerPulse(): void,
 *   }
 *   Side effects: Runs a requestAnimationFrame loop updating canvas & DOM bar heights.
 */
(function () {
  'use strict';

  function init(canvasEl, meterContainerEl) {
    const ctx = canvasEl ? canvasEl.getContext('2d') : null;
    const bars = [];
    const barCount = 28;
    let bpm = 118;
    let accent = '#f2cd82';
    let energyBoost = 0.25;
    let stageMode = 'concert';

    if (meterContainerEl) {
      meterContainerEl.innerHTML = '';
      for (let i = 0; i < barCount; i += 1) {
        const bar = document.createElement('div');
        bar.className = 'beat-bar';
        bar.style.height = '18%';
        meterContainerEl.appendChild(bar);
        bars.push(bar);
      }
    }

    function resizeCanvas() {
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(240, Math.round(rect.width * dpr));
      const nextH = Math.max(48, Math.round(rect.height * dpr));
      if (canvasEl.width !== nextW || canvasEl.height !== nextH) {
        canvasEl.width = nextW;
        canvasEl.height = nextH;
      }
    }

    function drawFrame(nowMs) {
      const beatHz = bpm / 60;
      const phase = (nowMs / 1000) * beatHz * Math.PI * 2;
      const kick = Math.pow(Math.max(0, Math.sin(phase)), 4);
      energyBoost = Math.max(0, energyBoost - 0.015);

      if (ctx && canvasEl) {
        resizeCanvas();
        const w = canvasEl.width;
        const h = canvasEl.height;
        ctx.clearRect(0, 0, w, h);
        const count = 36;
        const step = w / count;
        const barW = Math.max(3, step * 0.55);
        for (let i = 0; i < count; i += 1) {
          const norm = i / (count - 1);
          const wave = 0.35 + 0.35 * Math.sin(phase * 0.5 + norm * 7.2) + 0.3 * Math.cos(phase + norm * 11);
          const amp = Math.min(1, Math.max(0.12, wave * (0.55 + kick * 0.55 + energyBoost * 0.4)));
          const barH = Math.round(amp * (h * 0.82));
          const x = i * step + (step - barW) * 0.5;
          const y = h - barH;
          ctx.fillStyle = stageMode === 'concert'
            ? (i % 3 === 0 ? 'rgba(124, 210, 245, 0.85)' : 'rgba(242, 205, 130, 0.86)')
            : 'rgba(242, 205, 130, 0.42)';
          ctx.beginPath();
          ctx.roundRect(x, y, barW, barH, 3);
          ctx.fill();
        }
      }

      if (bars.length) {
        for (let i = 0; i < bars.length; i += 1) {
          const norm = i / (bars.length - 1);
          const envelope = 0.28 + 0.48 * Math.abs(Math.sin(phase * 0.5 + norm * 5.8)) + kick * 0.32;
          const pct = Math.min(98, Math.max(14, Math.round(envelope * 92)));
          bars[i].style.height = `${pct}%`;
          bars[i].style.background = `linear-gradient(to top, ${accent}aa, #fff0c9)`;
        }
      }

      window.requestAnimationFrame(drawFrame);
    }

    window.requestAnimationFrame(drawFrame);

    return {
      setBpm(nextBpm, nextAccent) {
        bpm = Number(nextBpm) || 118;
        if (nextAccent) accent = nextAccent;
        energyBoost = 0.7;
      },
      setStageMode(mode) {
        stageMode = mode;
        energyBoost = 0.6;
      },
      triggerPulse() {
        energyBoost = 1;
      },
    };
  }

  window.TerpsiStagePreview = Object.freeze({ init });
})();
