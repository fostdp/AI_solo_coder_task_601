import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '../data');
const dbPath = path.join(dataDir, 'simulations.json');

export interface TimeSeriesPoint {
  time: number;
  conversion: number;
  co2_purity: number;
  activity: number;
  carbon_deposition: number;
  efficiency: number;
}

export interface SimulationRecordDB {
  id: string;
  timestamp: string;
  cycle_rate: number;
  fuel_concentration: number;
  avg_conversion: number;
  avg_efficiency: number;
  avg_co2_purity: number;
  avg_carbon_deposition: number;
  avg_activity: number;
  total_score: number;
  duration: number;
  time_series: TimeSeriesPoint[];
}

let recordsCache: SimulationRecordDB[] | null = null;

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function loadRecords(): SimulationRecordDB[] {
  if (recordsCache) {
    return recordsCache;
  }
  
  ensureDataDir();
  
  if (!fs.existsSync(dbPath)) {
    recordsCache = [];
    return recordsCache;
  }
  
  try {
    const data = fs.readFileSync(dbPath, 'utf-8');
    recordsCache = JSON.parse(data);
    return recordsCache || [];
  } catch (error) {
    console.error('Error loading records:', error);
    recordsCache = [];
    return recordsCache;
  }
}

function saveRecords(records: SimulationRecordDB[]) {
  ensureDataDir();
  recordsCache = records;
  fs.writeFileSync(dbPath, JSON.stringify(records, null, 2), 'utf-8');
}

export function getAllRecords(): SimulationRecordDB[] {
  return loadRecords().sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export function getRecordById(id: string): SimulationRecordDB | undefined {
  return loadRecords().find(r => r.id === id);
}

export function insertRecord(record: Omit<SimulationRecordDB, 'timestamp'>): void {
  const records = loadRecords();
  const newRecord: SimulationRecordDB = {
    ...record,
    timestamp: new Date().toISOString(),
  };
  records.unshift(newRecord);
  saveRecords(records);
}

export function deleteRecord(id: string): boolean {
  const records = loadRecords();
  const initialLength = records.length;
  const filtered = records.filter(r => r.id !== id);
  if (filtered.length === initialLength) {
    return false;
  }
  saveRecords(filtered);
  return true;
}

export function getTopScores(limit: number = 10): SimulationRecordDB[] {
  return loadRecords()
    .sort((a, b) => b.total_score - a.total_score)
    .slice(0, limit);
}

export default {
  getAllRecords,
  getRecordById,
  insertRecord,
  deleteRecord,
  getTopScores,
};
