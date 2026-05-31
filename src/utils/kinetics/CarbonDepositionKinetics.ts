const CARBON_DEPOSITION_THRESHOLD = 0.45;
const CARBON_DEPOSITION_RATE = 0.035;
const CARBON_GASIFICATION_RATE = 0.004;

export interface CarbonDepositionState {
  carbonDeposition: number;
  depositionRate: number;
}

export class CarbonDepositionKinetics {
  private carbonDeposition: number = 0;

  constructor(initialDeposition: number = 0) {
    this.carbonDeposition = Math.max(0, Math.min(1.0, initialDeposition));
  }

  getCarbonDeposition(): number {
    return this.carbonDeposition;
  }

  setCarbonDeposition(deposition: number): void {
    this.carbonDeposition = Math.max(0, Math.min(1.0, deposition));
  }

  getState(): CarbonDepositionState {
    return {
      carbonDeposition: this.carbonDeposition,
      depositionRate: 0,
    };
  }

  update(
    dt: number,
    normalizedFuel: number,
    normalizedCycleRate: number,
    shellThicknessFactor: number = 1.0
  ): CarbonDepositionState {
    let depositionRate = 0;

    if (normalizedFuel > CARBON_DEPOSITION_THRESHOLD) {
      const excessFuel = Math.pow(
        (normalizedFuel - CARBON_DEPOSITION_THRESHOLD) / (1 - CARBON_DEPOSITION_THRESHOLD),
        1.5
      );
      const cycleInhibitor = 1 - Math.min(0.7, normalizedCycleRate * 0.8);
      
      const shellEffect = Math.max(0.3, shellThicknessFactor);
      depositionRate = CARBON_DEPOSITION_RATE * excessFuel * cycleInhibitor * shellEffect * dt;
      
      this.carbonDeposition = Math.min(1.0, this.carbonDeposition + depositionRate);
    }

    const gasification = CARBON_GASIFICATION_RATE * normalizedCycleRate * (1 - normalizedFuel * 0.2) * dt;
    this.carbonDeposition = Math.max(0, this.carbonDeposition - gasification);

    return {
      carbonDeposition: this.carbonDeposition,
      depositionRate,
    };
  }

  reset(): void {
    this.carbonDeposition = 0;
  }

  getActivityInhibitionFactor(): number {
    return 1 - this.carbonDeposition * 0.7;
  }

  getPurityPenalty(): number {
    return this.carbonDeposition * 0.6;
  }
}
