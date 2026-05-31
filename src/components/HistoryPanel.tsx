import { useState, useEffect } from 'react';
import { X, Trophy, Clock, Activity, Flame, Trash2, Download, Gauge, Leaf, AlertTriangle } from 'lucide-react';

interface SimulationRecord {
  id: string;
  timestamp: string;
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
}

interface HistoryPanelProps {
  onClose: () => void;
}

export function HistoryPanel({ onClose }: HistoryPanelProps) {
  const [records, setRecords] = useState<SimulationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/records');
      const data = await response.json();
      if (data.success) {
        setRecords(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch records:', error);
      const localData = localStorage.getItem('simulationRecords');
      if (localData) {
        setRecords(JSON.parse(localData));
      }
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await fetch(`http://localhost:3001/api/records/${id}`, { method: 'DELETE' });
      setRecords(records.filter(r => r.id !== id));
    } catch (error) {
      console.error('Failed to delete record:', error);
      setRecords(records.filter(r => r.id !== id));
    }
  };

  const exportRecords = () => {
    const csv = [
      ['时间', '循环速率', '燃料浓度', '平均转化率', 'CO2纯度', '捕集效率', '催化剂活性', '碳沉积率', '得分', '时长'],
      ...records.map(r => [
        r.timestamp,
        r.params.cycleRate + '%',
        r.params.fuelConcentration + '%',
        (r.finalState.avgConversion * 100).toFixed(1) + '%',
        (r.finalState.avgCo2Purity * 100).toFixed(1) + '%',
        (r.finalState.avgEfficiency * 100).toFixed(1) + '%',
        (r.finalState.avgActivity * 100).toFixed(1) + '%',
        (r.finalState.avgCarbonDeposition * 100).toFixed(1) + '%',
        Math.floor(r.finalState.totalScore),
        Math.floor(r.finalState.duration) + 's'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'simulation_records.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-dark-800 rounded-xl w-full max-w-5xl max-h-[85vh] border border-dark-600 flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-dark-600">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            模拟历史记录
            <span className="text-sm font-normal text-gray-500">({records.length}条记录)</span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={exportRecords}
              className="flex items-center gap-1 px-3 py-1.5 bg-dark-700 hover:bg-dark-600 rounded-lg text-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              导出CSV
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-dark-700 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>暂无模拟记录</p>
              <p className="text-sm mt-1">完成一次模拟后记录将保存在这里</p>
            </div>
          ) : (
            <div className="space-y-4">
              {records.sort((a, b) => b.finalState.totalScore - a.finalState.totalScore).map((record, index) => (
                <div
                  key={record.id}
                  className="bg-dark-700/50 rounded-lg p-4 hover:bg-dark-700 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                        index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        index === 1 ? 'bg-gray-400/20 text-gray-300' :
                        index === 2 ? 'bg-orange-500/20 text-orange-400' :
                        'bg-dark-600 text-gray-500'
                      }`}>
                        #{index + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-xl font-bold text-yellow-400">
                            {Math.floor(record.finalState.totalScore)} 分
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(record.timestamp)}
                          </span>
                          <span className="text-xs text-gray-500">
                            时长: {Math.floor(record.finalState.duration)}s
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3 text-primary-400" />
                            循环速率: {record.params.cycleRate}%
                          </span>
                          <span className="flex items-center gap-1">
                            <Flame className="w-3 h-3 text-accent-400" />
                            燃料浓度: {record.params.fuelConcentration}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteRecord(record.id)}
                      className="p-2 hover:bg-dark-600 rounded-lg transition-colors text-gray-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="bg-dark-600/50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <Gauge className="w-3 h-3 text-primary-400" />
                        平均转化率
                      </div>
                      <div className="text-sm font-mono font-bold text-primary-400">
                        {(record.finalState.avgConversion * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-600/50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <Leaf className="w-3 h-3 text-green-400" />
                        CO₂纯度
                      </div>
                      <div className="text-sm font-mono font-bold text-green-400">
                        {(record.finalState.avgCo2Purity * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-600/50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <Leaf className="w-3 h-3 text-cyan-400" />
                        捕集效率
                      </div>
                      <div className="text-sm font-mono font-bold text-cyan-400">
                        {(record.finalState.avgEfficiency * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-600/50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <Activity className="w-3 h-3 text-emerald-400" />
                        催化剂活性
                      </div>
                      <div className={`text-sm font-mono font-bold ${
                        record.finalState.avgActivity > 0.7 ? 'text-emerald-400' :
                        record.finalState.avgActivity > 0.5 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {(record.finalState.avgActivity * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-600/50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <AlertTriangle className="w-3 h-3 text-orange-400" />
                        碳沉积率
                      </div>
                      <div className={`text-sm font-mono font-bold ${
                        record.finalState.avgCarbonDeposition < 0.3 ? 'text-emerald-400' :
                        record.finalState.avgCarbonDeposition < 0.6 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {(record.finalState.avgCarbonDeposition * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
