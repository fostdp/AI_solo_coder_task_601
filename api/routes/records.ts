import express, { type Request, type Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getAllRecords, getRecordById, insertRecord, deleteRecord, getTopScores } from '../db.js';

const router = express.Router();

interface TimeSeriesPoint {
  time: number;
  conversion: number;
  co2Purity: number;
  activity: number;
  carbonDeposition: number;
  efficiency: number;
}

interface SimulationRecordRequest {
  params: {
    cycleRate: number;
    fuelConcentration: number;
  };
  finalState: {
    avgConversion: number;
    avgEfficiency: number;
    avgCo2Purity: number;
    avgCarbonDeposition: number;
    avgActivity: number;
    totalScore: number;
    duration: number;
  };
  timeSeries: TimeSeriesPoint[];
}

router.get('/', (req: Request, res: Response) => {
  try {
    const records = getAllRecords();
    const formattedRecords = records.map(r => ({
      id: r.id,
      timestamp: r.timestamp,
      params: {
        cycleRate: r.cycle_rate,
        fuelConcentration: r.fuel_concentration,
      },
      finalState: {
        avgConversion: r.avg_conversion,
        avgEfficiency: r.avg_efficiency,
        avgCo2Purity: r.avg_co2_purity,
        avgCarbonDeposition: r.avg_carbon_deposition,
        avgActivity: r.avg_activity,
        totalScore: r.total_score,
        duration: r.duration,
      },
    }));

    res.json({
      success: true,
      data: formattedRecords,
      total: formattedRecords.length,
    });
  } catch (error) {
    console.error('Error fetching records:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch records',
    });
  }
});

router.get('/top-scores', (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const records = getTopScores(Math.min(limit, 100));
    const formattedRecords = records.map(r => ({
      id: r.id,
      timestamp: r.timestamp,
      params: {
        cycleRate: r.cycle_rate,
        fuelConcentration: r.fuel_concentration,
      },
      finalState: {
        avgConversion: r.avg_conversion,
        avgEfficiency: r.avg_efficiency,
        avgCo2Purity: r.avg_co2_purity,
        avgCarbonDeposition: r.avg_carbon_deposition,
        avgActivity: r.avg_activity,
        totalScore: r.total_score,
        duration: r.duration,
      },
    }));

    res.json({
      success: true,
      data: formattedRecords,
    });
  } catch (error) {
    console.error('Error fetching top scores:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch top scores',
    });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const record = getRecordById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: record.id,
        timestamp: record.timestamp,
        params: {
          cycleRate: record.cycle_rate,
          fuelConcentration: record.fuel_concentration,
        },
        finalState: {
          avgConversion: record.avg_conversion,
          avgEfficiency: record.avg_efficiency,
          avgCo2Purity: record.avg_co2_purity,
          avgCarbonDeposition: record.avg_carbon_deposition,
          avgActivity: record.avg_activity,
          totalScore: record.total_score,
          duration: record.duration,
        },
        timeSeries: record.time_series?.map(ts => ({
          time: ts.time,
          conversion: ts.conversion,
          co2Purity: ts.co2_purity,
          activity: ts.activity,
          carbonDeposition: ts.carbon_deposition,
          efficiency: ts.efficiency,
        })) || [],
      },
    });
  } catch (error) {
    console.error('Error fetching record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch record',
    });
  }
});

router.get('/:id/time-series', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const record = getRecordById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: record.id,
        timeSeries: record.time_series?.map(ts => ({
          time: ts.time,
          conversion: ts.conversion,
          co2Purity: ts.co2_purity,
          activity: ts.activity,
          carbonDeposition: ts.carbon_deposition,
          efficiency: ts.efficiency,
        })) || [],
      },
    });
  } catch (error) {
    console.error('Error fetching time series:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch time series',
    });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const body = req.body as SimulationRecordRequest;
    
    if (!body.params || !body.finalState) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request body',
      });
    }

    const id = uuidv4();
    insertRecord({
      id,
      cycle_rate: body.params.cycleRate,
      fuel_concentration: body.params.fuelConcentration,
      avg_conversion: body.finalState.avgConversion,
      avg_efficiency: body.finalState.avgEfficiency,
      avg_co2_purity: body.finalState.avgCo2Purity,
      avg_carbon_deposition: body.finalState.avgCarbonDeposition,
      avg_activity: body.finalState.avgActivity,
      total_score: body.finalState.totalScore,
      duration: body.finalState.duration,
      time_series: body.timeSeries?.map(ts => ({
        time: ts.time,
        conversion: ts.conversion,
        co2_purity: ts.co2Purity,
        activity: ts.activity,
        carbon_deposition: ts.carbonDeposition,
        efficiency: ts.efficiency,
      })) || [],
    });

    const record = getRecordById(id);
    
    res.status(201).json({
      success: true,
      data: {
        id: record!.id,
        timestamp: record!.timestamp,
        params: {
          cycleRate: record!.cycle_rate,
          fuelConcentration: record!.fuel_concentration,
        },
        finalState: {
          avgConversion: record!.avg_conversion,
          avgEfficiency: record!.avg_efficiency,
          avgCo2Purity: record!.avg_co2_purity,
          avgCarbonDeposition: record!.avg_carbon_deposition,
          avgActivity: record!.avg_activity,
          totalScore: record!.total_score,
          duration: record!.duration,
        },
      },
    });
  } catch (error) {
    console.error('Error creating record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create record',
    });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = deleteRecord(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    res.json({
      success: true,
      message: 'Record deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete record',
    });
  }
});

export default router;
