const SINTERING_RATE = 0.0002;
const PHASE_SEPARATION_RATE = 0.00015;
const TEMPERATURE_EFFECT = 0.003;

const MIN_ACTIVITY = 0.3;

export interface SinteringState {
  catalystActivity: number;
  cycleCount: number;
  sinteringRate: number;
  phaseSeparationRate: number;
  temperatureEffect: number;
}

export class SinteringKinetics {
  private catalystActivity: number = 1.0;
  private cycleCount: number = 0;

  constructor(initialActivity: number = 1.0) {
    this.catalystActivity = Math.max(MIN_ACTIVITY, Math.min(1.0, initialActivity));
  }

  getCatalystActivity(): number {
    return this.catalystActivity;
  }

  getCycleCount(): number {
    return this.cycleCount;
  }

  getState(): SinteringState {
    return {
      catalystActivity: this.catalystActivity,
      cycleCount: this.cycleCount,
      sinteringRate: 0,
      phaseSeparationRate: 0,
      temperatureEffect: 0,
    };
  }

  setActivity(activity: number): void {
    this.catalystActivity = Math.max(MIN_ACTIVITY, Math.min(1.0, activity));
  }

  update(
    dt: number,
    normalizedFuel: number,
    normalizedCycleRate: number,
    reactionRate: number,
    surfaceAreaFactor: number = 1.0
  ): SinteringState {
    const fuelAccelerator = 1 + Math.pow(normalizedFuel, 1.5) * 2;
    const cycleAccelerator = 1 + normalizedCycleRate;
    const reactionAccelerator = 1 + reactionRate * 0.5;

    const surfaceAreaEffect = Math.max(0.5, surfaceAreaFactor);

    const sinteringEffect = SINTERING_RATE * fuelAccelerator * cycleAccelerator * surfaceAreaEffect;
    const phaseSeparationEffect = PHASE_SEPARATION_RATE * reactionAccelerator;
    const temperatureEffect = TEMPERATURE_EFFECT * Math.pow(normalizedFuel, 2);

    const activityDecay = (sinteringEffect + phaseSeparationEffect + temperatureEffect) * dt;
    this.catalystActivity = Math.max(MIN_ACTIVITY, this.catalystActivity - activityDecay);

    this.cycleCount += normalizedCycleRate * dt * 0.15;

    return {
      catalystActivity: this.catalystActivity,
      cycleCount: this.cycleCount,
      sinteringRate: sinteringEffect,
      phaseSeparationRate: phaseSeparationEffect,
      temperatureEffect,
    };
  }

  reset(): void {
    this.catalystActivity = 1.0;
    this.cycleCount = 0;
  }

  getSurfaceAreaRatio(): number {
    return this.catalystActivity;
  }

  getActivityPenalty(): number {
    return (1 - this.catalystActivity) * 0.3;
  }
}
