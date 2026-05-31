import { SimulationParams, SimulationState } from '../types';
import { LatticeOxygenKinetics, LatticeOxygenState } from './kinetics/LatticeOxygenKinetics';
import { CarbonDepositionKinetics, CarbonDepositionState } from './kinetics/CarbonDepositionKinetics';
import { SinteringKinetics, SinteringState } from './kinetics/SinteringKinetics';
import { CoreShellParticle, CoreShellState } from './kinetics/CoreShellParticle';

export interface ReactionPerformanceMetrics {
  avgConversion: number;
  avgEfficiency: number;
  avgCo2Purity: number;
  avgCarbonDeposition: number;
  avgActivity: number;
  totalScore: number;
  duration: number;
}

export interface KineticsState {
  latticeOxygen: LatticeOxygenState;
  carbonDeposition: CarbonDepositionState;
  sintering: SinteringState;
  coreShell: CoreShellState;
}

export class ChemicalReactionModel {
  private params: SimulationParams;
  private state: SimulationState;
  private conversionHistory: number[] = [];
  private efficiencyHistory: number[] = [];
  private co2PurityHistory: number[] = [];
  private activityHistory: number[] = [];
  private carbonDepositionHistory: number[] = [];

  private latticeOxygenKinetics: LatticeOxygenKinetics;
  private carbonDepositionKinetics: CarbonDepositionKinetics;
  private sinteringKinetics: SinteringKinetics;
  private coreShellParticle: CoreShellParticle;

  constructor(initialParams: SimulationParams) {
    this.params = initialParams;
    this.state = {
      oxygenCarrierConversion: 1.0,
      reactionRate: 0,
      co2Concentration: 0,
      o2Concentration: 0.21,
      co2CaptureEfficiency: 0,
      score: 0,
      isRunning: false,
      elapsedTime: 0,
    };

    this.latticeOxygenKinetics = new LatticeOxygenKinetics(1.0);
    this.carbonDepositionKinetics = new CarbonDepositionKinetics(0);
    this.sinteringKinetics = new SinteringKinetics(1.0);
    this.coreShellParticle = new CoreShellParticle();
  }

  setParams(params: SimulationParams) {
    this.params = { ...params };
  }

  getState(): SimulationState {
    return { ...this.state };
  }

  getCatalystActivity(): number {
    return this.sinteringKinetics.getCatalystActivity();
  }

  getCarbonDeposition(): number {
    return this.carbonDepositionKinetics.getCarbonDeposition();
  }

  getCycleCount(): number {
    return this.sinteringKinetics.getCycleCount();
  }

  getKineticsState(): KineticsState {
    return {
      latticeOxygen: this.latticeOxygenKinetics.getState(),
      carbonDeposition: this.carbonDepositionKinetics.getState(),
      sintering: this.sinteringKinetics.getState(),
      coreShell: this.coreShellParticle.getState(),
    };
  }

  getPerformanceMetrics(): ReactionPerformanceMetrics {
    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    return {
      avgConversion: avg(this.conversionHistory),
      avgEfficiency: avg(this.efficiencyHistory),
      avgCo2Purity: avg(this.co2PurityHistory),
      avgCarbonDeposition: avg(this.carbonDepositionHistory),
      avgActivity: avg(this.activityHistory),
      totalScore: this.state.score,
      duration: this.state.elapsedTime,
    };
  }

  getAverageConversion(): number {
    if (this.conversionHistory.length === 0) return this.state.oxygenCarrierConversion;
    return this.conversionHistory.reduce((a, b) => a + b, 0) / this.conversionHistory.length;
  }

  getAverageEfficiency(): number {
    if (this.efficiencyHistory.length === 0) return this.state.co2CaptureEfficiency;
    return this.efficiencyHistory.reduce((a, b) => a + b, 0) / this.efficiencyHistory.length;
  }

  start() {
    this.state.isRunning = true;
    this.conversionHistory = [];
    this.efficiencyHistory = [];
    this.co2PurityHistory = [];
    this.activityHistory = [];
    this.carbonDepositionHistory = [];
  }

  pause() {
    this.state.isRunning = false;
  }

  reset() {
    this.state = {
      oxygenCarrierConversion: 1.0,
      reactionRate: 0,
      co2Concentration: 0,
      o2Concentration: 0.21,
      co2CaptureEfficiency: 0,
      score: 0,
      isRunning: false,
      elapsedTime: 0,
    };
    this.conversionHistory = [];
    this.efficiencyHistory = [];
    this.co2PurityHistory = [];
    this.activityHistory = [];
    this.carbonDepositionHistory = [];

    this.latticeOxygenKinetics.reset();
    this.carbonDepositionKinetics.reset();
    this.sinteringKinetics.reset();
    this.coreShellParticle.reset();
  }

  update(dt: number): SimulationState {
    if (!this.state.isRunning) return this.state;

    const { cycleRate, fuelConcentration } = this.params;

    const normalizedCycleRate = cycleRate / 100;
    const normalizedFuel = fuelConcentration / 100;

    const coreShellState = this.coreShellParticle.getState();
    const effectiveDiffusionFactor = coreShellState.effectiveDiffusionCoefficient;
    const shellResistanceFactor = this.coreShellParticle.getShellResistanceFactor();

    const catalystActivity = this.sinteringKinetics.getCatalystActivity();
    const activityInhibition = this.carbonDepositionKinetics.getActivityInhibitionFactor();
    const activityFactor = catalystActivity * activityInhibition;

    const oxygenState = this.latticeOxygenKinetics.update(
      dt,
      normalizedFuel,
      normalizedCycleRate,
      activityFactor,
      effectiveDiffusionFactor
    );

    this.sinteringKinetics.update(
      dt,
      normalizedFuel,
      normalizedCycleRate,
      oxygenState.reactionRate,
      catalystActivity
    );

    this.coreShellParticle.setSurfaceAreaRatio(catalystActivity);

    this.carbonDepositionKinetics.update(
      dt,
      normalizedFuel,
      normalizedCycleRate,
      shellResistanceFactor
    );

    this.coreShellParticle.setCarbonDeposition(this.carbonDepositionKinetics.getCarbonDeposition());
    this.coreShellParticle.update(oxygenState.conversion);

    const optimalFuel = 0.55;
    let fuelProductionFactor: number;
    if (normalizedFuel < optimalFuel) {
      const ratio = normalizedFuel / optimalFuel;
      fuelProductionFactor = 0.4 + ratio * 0.6;
    } else {
      const excessRatio = (normalizedFuel - optimalFuel) / (1 - optimalFuel);
      fuelProductionFactor = 1.0 - Math.pow(excessRatio, 0.8) * 0.45;
    }

    const co2Production = oxygenState.reductionRate * normalizedFuel * 100 * fuelProductionFactor;
    const targetCo2 = 0.4 + fuelProductionFactor * 0.5;
    const co2Concentration = Math.min(0.95, this.state.co2Concentration + (targetCo2 - this.state.co2Concentration) * 0.15 * dt);

    let fuelPurityPenalty = 0;
    if (normalizedFuel > optimalFuel + 0.1) {
      const excess = (normalizedFuel - optimalFuel - 0.1) / (1 - optimalFuel - 0.1);
      fuelPurityPenalty = Math.pow(excess, 1.5) * 0.35;
    }

    const carbonEffect = this.carbonDepositionKinetics.getPurityPenalty();
    const co2Purity = Math.max(0.3, co2Concentration - carbonEffect - fuelPurityPenalty);

    const o2Consumption = oxygenState.oxidationRate * normalizedCycleRate * 10;
    const o2Concentration = Math.max(0.02, 0.21 - o2Consumption * dt * 0.5);

    const conversionFactor = Math.pow(oxygenState.conversion, 0.8);
    const fuelOptimal = 1 - Math.abs(normalizedFuel - 0.5) * 1.2;
    const cycleOptimal = 1 - Math.abs(normalizedCycleRate - 0.4) * 1.0;
    const purityFactor = Math.pow(co2Purity, 0.5);

    const co2CaptureEfficiency = Math.max(0, Math.min(1,
      0.5 * conversionFactor +
      0.15 * fuelOptimal +
      0.15 * cycleOptimal +
      0.2 * purityFactor
    ));

    const activityPenalty = this.sinteringKinetics.getActivityPenalty();
    const carbonPenalty = this.carbonDepositionKinetics.getCarbonDeposition() * 0.2;
    const adjustedEfficiency = Math.max(0, co2CaptureEfficiency - activityPenalty - carbonPenalty);

    const difficulty = 1 + Math.abs(normalizedFuel - 0.5) + Math.abs(normalizedCycleRate - 0.4);
    const scoreDelta = adjustedEfficiency * 10 * difficulty * dt * activityFactor;
    const score = this.state.score + scoreDelta;

    const elapsedTime = this.state.elapsedTime + dt;

    this.conversionHistory.push(oxygenState.conversion);
    this.efficiencyHistory.push(adjustedEfficiency);
    this.co2PurityHistory.push(co2Purity);
    this.activityHistory.push(catalystActivity);
    this.carbonDepositionHistory.push(this.carbonDepositionKinetics.getCarbonDeposition());

    const maxHistory = 1000;
    if (this.conversionHistory.length > maxHistory) {
      this.conversionHistory.shift();
      this.efficiencyHistory.shift();
      this.co2PurityHistory.shift();
      this.activityHistory.shift();
      this.carbonDepositionHistory.shift();
    }

    this.state = {
      ...this.state,
      oxygenCarrierConversion: oxygenState.conversion,
      reactionRate: oxygenState.reactionRate,
      co2Concentration: co2Purity,
      o2Concentration,
      co2CaptureEfficiency: adjustedEfficiency,
      score,
      elapsedTime,
    };

    return this.state;
  }

  getParticleOxidationLevel(particleProgress: number, isInFuelReactor: boolean): number {
    const baseConversion = this.state.oxygenCarrierConversion * this.sinteringKinetics.getCatalystActivity();

    const coreShellState = this.coreShellParticle.getState();
    const shellFactor = 1 - (coreShellState.shellThickness / 1.0) * 0.5;

    if (isInFuelReactor) {
      return baseConversion * (1 - particleProgress * 0.3) * shellFactor;
    } else {
      return Math.min(1.0, baseConversion + particleProgress * 0.2);
    }
  }

  getCoreShellParticle(): CoreShellParticle {
    return this.coreShellParticle;
  }
}
