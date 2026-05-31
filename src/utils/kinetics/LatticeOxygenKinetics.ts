const K1_REDUCTION = 0.003;
const K2_OXIDATION = 0.004;

export interface LatticeOxygenState {
  conversion: number;
  reductionRate: number;
  oxidationRate: number;
  reactionRate: number;
}

export class LatticeOxygenKinetics {
  private state: LatticeOxygenState = {
    conversion: 1.0,
    reductionRate: 0,
    oxidationRate: 0,
    reactionRate: 0,
  };

  constructor(initialConversion: number = 1.0) {
    this.state.conversion = initialConversion;
  }

  getState(): LatticeOxygenState {
    return { ...this.state };
  }

  getConversion(): number {
    return this.state.conversion;
  }

  setConversion(conversion: number): void {
    this.state.conversion = Math.max(0.1, Math.min(1.0, conversion));
  }

  update(
    dt: number,
    normalizedFuel: number,
    normalizedCycleRate: number,
    activityFactor: number,
    effectiveDiffusionFactor: number = 1.0
  ): LatticeOxygenState {
    let { conversion } = this.state;

    const diffusionAdjustedActivity = activityFactor * effectiveDiffusionFactor;

    const reductionRate = K1_REDUCTION * normalizedFuel * (1 - conversion) * 10 * diffusionAdjustedActivity;
    conversion -= reductionRate * dt;

    const oxidationRate = K2_OXIDATION * normalizedCycleRate * (1 - conversion) * 8 * diffusionAdjustedActivity;
    conversion += oxidationRate * dt;

    conversion = Math.max(0.1, Math.min(1.0, conversion));
    const reactionRate = (reductionRate + oxidationRate) * 50;

    this.state = {
      conversion,
      reductionRate,
      oxidationRate,
      reactionRate,
    };

    return this.state;
  }

  reset(): void {
    this.state = {
      conversion: 1.0,
      reductionRate: 0,
      oxidationRate: 0,
      reactionRate: 0,
    };
  }
}
