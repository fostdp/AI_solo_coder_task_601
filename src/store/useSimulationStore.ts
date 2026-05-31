import { create } from 'zustand';
import { SimulationParams, SimulationState } from '../types';
import { ChemicalReactionModel, ReactionPerformanceMetrics } from '../utils/reactionModel';

export interface TimeSeriesDataPoint {
  time: number;
  conversion: number;
  co2Purity: number;
  activity: number;
  carbonDeposition: number;
  efficiency: number;
}

interface ExtendedSimulationState {
  catalystActivity: number;
  carbonDeposition: number;
  cycleCount: number;
}

interface SimulationStore {
  params: SimulationParams;
  state: SimulationState;
  extendedState: ExtendedSimulationState;
  reactionModel: ChemicalReactionModel;
  timeSeriesData: TimeSeriesDataPoint[];
  setParams: (params: Partial<SimulationParams>) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  update: (dt: number) => void;
  saveRecord: () => Promise<boolean>;
  getPerformanceMetrics: () => ReactionPerformanceMetrics;
}

const initialParams: SimulationParams = {
  cycleRate: 50,
  fuelConcentration: 50,
};

const saveToLocalStorage = (data: object) => {
  try {
    const existing = localStorage.getItem('simulationRecords');
    const records = existing ? JSON.parse(existing) : [];
    records.unshift(data);
    localStorage.setItem('simulationRecords', JSON.stringify(records.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
};

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  params: initialParams,
  state: {
    oxygenCarrierConversion: 1.0,
    reactionRate: 0,
    co2Concentration: 0,
    o2Concentration: 0.21,
    co2CaptureEfficiency: 0,
    score: 0,
    isRunning: false,
    elapsedTime: 0,
  },
  extendedState: {
    catalystActivity: 1.0,
    carbonDeposition: 0,
    cycleCount: 0,
  },
  reactionModel: new ChemicalReactionModel(initialParams),
  timeSeriesData: [],

  setParams: (newParams) => {
    const { params, reactionModel } = get();
    const updatedParams = { ...params, ...newParams };
    reactionModel.setParams(updatedParams);
    set({ params: updatedParams });
  },

  start: () => {
    const { reactionModel } = get();
    reactionModel.start();
    set({
      state: { ...reactionModel.getState(), isRunning: true },
      extendedState: {
        catalystActivity: reactionModel.getCatalystActivity(),
        carbonDeposition: reactionModel.getCarbonDeposition(),
        cycleCount: reactionModel.getCycleCount(),
      },
      timeSeriesData: [],
    });
  },

  pause: () => {
    const { reactionModel } = get();
    reactionModel.pause();
    set({
      state: { ...reactionModel.getState(), isRunning: false },
      extendedState: {
        catalystActivity: reactionModel.getCatalystActivity(),
        carbonDeposition: reactionModel.getCarbonDeposition(),
        cycleCount: reactionModel.getCycleCount(),
      },
    });
  },

  reset: () => {
    const { reactionModel } = get();
    reactionModel.reset();
    set({
      params: initialParams,
      state: reactionModel.getState(),
      extendedState: {
        catalystActivity: 1.0,
        carbonDeposition: 0,
        cycleCount: 0,
      },
      timeSeriesData: [],
    });
    reactionModel.setParams(initialParams);
  },

  update: (dt) => {
    const { reactionModel, timeSeriesData } = get();
    const newState = reactionModel.update(dt);
    const catalystActivity = reactionModel.getCatalystActivity();
    const carbonDeposition = reactionModel.getCarbonDeposition();
    const cycleCount = reactionModel.getCycleCount();

    if (newState.isRunning && timeSeriesData.length % 3 === 0) {
      const newPoint: TimeSeriesDataPoint = {
        time: newState.elapsedTime,
        conversion: newState.oxygenCarrierConversion,
        co2Purity: newState.co2Concentration,
        activity: catalystActivity,
        carbonDeposition: carbonDeposition,
        efficiency: newState.co2CaptureEfficiency,
      };

      const maxPoints = 1000;
      const newTimeSeries = [...timeSeriesData, newPoint].slice(-maxPoints);

      set({
        state: newState,
        extendedState: {
          catalystActivity,
          carbonDeposition,
          cycleCount,
        },
        timeSeriesData: newTimeSeries,
      });
    } else {
      set({
        state: newState,
        extendedState: {
          catalystActivity,
          carbonDeposition,
          cycleCount,
        },
      });
    }
  },

  getPerformanceMetrics: () => {
    return get().reactionModel.getPerformanceMetrics();
  },

  saveRecord: async () => {
    const { params, state, reactionModel, timeSeriesData } = get();
    
    if (state.elapsedTime < 5) {
      return false;
    }

    const metrics = reactionModel.getPerformanceMetrics();
    const recordData = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      params: { ...params },
      finalState: {
        avgConversion: metrics.avgConversion,
        avgEfficiency: metrics.avgEfficiency,
        avgCo2Purity: metrics.avgCo2Purity,
        avgCarbonDeposition: metrics.avgCarbonDeposition,
        avgActivity: metrics.avgActivity,
        totalScore: metrics.totalScore,
        duration: metrics.duration,
      },
      timeSeries: timeSeriesData,
    };

    try {
      const response = await fetch('http://localhost:3001/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recordData),
      });
      
      if (response.ok) {
        return true;
      }
    } catch (error) {
      console.error('Failed to save to server, using localStorage:', error);
    }

    saveToLocalStorage(recordData);
    return true;
  },
}));
