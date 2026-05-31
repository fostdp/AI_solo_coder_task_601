export interface SimulationParams {
  cycleRate: number;
  fuelConcentration: number;
}

export interface SimulationState {
  oxygenCarrierConversion: number;
  reactionRate: number;
  co2Concentration: number;
  o2Concentration: number;
  co2CaptureEfficiency: number;
  score: number;
  isRunning: boolean;
  elapsedTime: number;
}

export interface SimulationRecord {
  id: string;
  timestamp: string;
  params: SimulationParams;
  finalState: {
    avgConversion: number;
    avgEfficiency: number;
    totalScore: number;
    duration: number;
  };
}

export interface OxygenCarrierParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  oxidationLevel: number;
  currentReactor: 'fuel' | 'air' | 'pipeline';
  color: string;
  glowIntensity: number;
}

export interface GasBubble {
  id: number;
  x: number;
  y: number;
  radius: number;
  type: 'co2' | 'o2' | 'fuel';
  alpha: number;
  speed: number;
}
