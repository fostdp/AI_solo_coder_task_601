const PARTICLE_RADIUS = 1.0;
const CORE_DIFFUSIVITY = 1.0;
const SHELL_DIFFUSIVITY_BASE = 0.1;
const MIN_SHELL_THICKNESS = 0.01;

export interface CoreShellState {
  coreRadius: number;
  shellThickness: number;
  effectiveDiffusionCoefficient: number;
  coreOxygenCapacity: number;
  shellOxygenCapacity: number;
  totalOxygenCapacity: number;
}

export class CoreShellParticle {
  private coreRadius: number = PARTICLE_RADIUS;
  private shellThickness: number = MIN_SHELL_THICKNESS;
  private surfaceAreaRatio: number = 1.0;
  private carbonDeposition: number = 0;

  constructor() {
    this.updateDerivedProperties();
  }

  getState(): CoreShellState {
    return {
      coreRadius: this.coreRadius,
      shellThickness: this.shellThickness,
      effectiveDiffusionCoefficient: this.calculateEffectiveDiffusionCoefficient(),
      coreOxygenCapacity: this.calculateCoreOxygenCapacity(),
      shellOxygenCapacity: this.calculateShellOxygenCapacity(),
      totalOxygenCapacity: this.calculateTotalOxygenCapacity(),
    };
  }

  getCoreRadius(): number {
    return this.coreRadius;
  }

  getShellThickness(): number {
    return this.shellThickness;
  }

  getEffectiveDiffusionCoefficient(): number {
    return this.calculateEffectiveDiffusionCoefficient();
  }

  setSurfaceAreaRatio(ratio: number): void {
    this.surfaceAreaRatio = Math.max(0.3, Math.min(1.0, ratio));
  }

  setCarbonDeposition(deposition: number): void {
    this.carbonDeposition = Math.max(0, Math.min(1.0, deposition));
  }

  update(globalConversion: number): CoreShellState {
    const targetCoreRadius = PARTICLE_RADIUS * Math.pow(globalConversion, 1 / 3);
    this.coreRadius = this.coreRadius + (targetCoreRadius - this.coreRadius) * 0.1;

    const calculatedShellThickness = PARTICLE_RADIUS - this.coreRadius;
    this.shellThickness = Math.max(MIN_SHELL_THICKNESS, calculatedShellThickness);

    this.updateDerivedProperties();

    return this.getState();
  }

  private updateDerivedProperties(): void {
    this.calculateEffectiveDiffusionCoefficient();
    this.calculateTotalOxygenCapacity();
  }

  private calculateEffectiveDiffusionCoefficient(): number {
    const coreVolume = (4 / 3) * Math.PI * Math.pow(this.coreRadius, 3);
    const shellVolume = (4 / 3) * Math.PI * (Math.pow(PARTICLE_RADIUS, 3) - Math.pow(this.coreRadius, 3));
    const totalVolume = coreVolume + shellVolume;

    const shellDiffusivity = SHELL_DIFFUSIVITY_BASE * (1 + (1 - this.surfaceAreaRatio) * 2);
    const carbonPoreBlockage = 1 - this.carbonDeposition * 0.5;
    const adjustedShellDiffusivity = shellDiffusivity * carbonPoreBlockage;

    const weightedCoreDiffusivity = (coreVolume / totalVolume) * CORE_DIFFUSIVITY;
    const weightedShellDiffusivity = (shellVolume / totalVolume) * adjustedShellDiffusivity;

    const volumeAveraged = weightedCoreDiffusivity + weightedShellDiffusivity;

    const tortuosityFactor = 1 + (this.shellThickness / PARTICLE_RADIUS) * 1.5;

    const effectiveCoefficient = volumeAveraged / tortuosityFactor;

    return Math.max(0.1, effectiveCoefficient);
  }

  private calculateCoreOxygenCapacity(): number {
    return (4 / 3) * Math.PI * Math.pow(this.coreRadius, 3);
  }

  private calculateShellOxygenCapacity(): number {
    return (4 / 3) * Math.PI * (Math.pow(PARTICLE_RADIUS, 3) - Math.pow(this.coreRadius, 3)) * 0.3;
  }

  private calculateTotalOxygenCapacity(): number {
    return this.calculateCoreOxygenCapacity() + this.calculateShellOxygenCapacity();
  }

  getLocalConversionAtRadius(normalizedRadius: number): number {
    if (normalizedRadius <= this.coreRadius / PARTICLE_RADIUS) {
      return 1.0;
    } else {
      const shellPosition = (normalizedRadius - this.coreRadius / PARTICLE_RADIUS) / (this.shellThickness / PARTICLE_RADIUS);
      return 1.0 - shellPosition * 0.7;
    }
  }

  getReactionFrontVelocity(): number {
    const shellGrowthRate = this.shellThickness / (PARTICLE_RADIUS * 0.5);
    return shellGrowthRate * this.getEffectiveDiffusionCoefficient();
  }

  getShellResistanceFactor(): number {
    const thicknessRatio = this.shellThickness / PARTICLE_RADIUS;
    return 1 / (1 + thicknessRatio * 3);
  }

  reset(): void {
    this.coreRadius = PARTICLE_RADIUS;
    this.shellThickness = MIN_SHELL_THICKNESS;
    this.surfaceAreaRatio = 1.0;
    this.carbonDeposition = 0;
    this.updateDerivedProperties();
  }
}
