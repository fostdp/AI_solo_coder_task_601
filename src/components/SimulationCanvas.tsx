import { useEffect, useRef } from 'react';
import { AnimationEngine } from '../utils/animationEngine';
import { useSimulationStore } from '../store/useSimulationStore';

export function SimulationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<AnimationEngine | null>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const { params, state, extendedState, update } = useSimulationStore();

  useEffect(() => {
    if (!canvasRef.current) return;

    engineRef.current = new AnimationEngine(canvasRef.current);

    const animate = (time: number) => {
      if (!engineRef.current) return;

      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = time;

      if (state.isRunning) {
        update(dt);
      }

      engineRef.current.setParams(params.cycleRate, params.fuelConcentration);
      engineRef.current.setConversion(state.oxygenCarrierConversion);
      engineRef.current.setCatalystActivity(extendedState.catalystActivity);
      engineRef.current.setCarbonDeposition(extendedState.carbonDeposition);
      engineRef.current.render(dt);

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setParams(params.cycleRate, params.fuelConcentration);
      engineRef.current.setCatalystActivity(extendedState.catalystActivity);
      engineRef.current.setCarbonDeposition(extendedState.carbonDeposition);
    }
  }, [params, extendedState]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-xl border border-dark-600"
      style={{ minHeight: '500px' }}
    />
  );
}
