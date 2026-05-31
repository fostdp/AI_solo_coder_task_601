import { Gauge, Zap, Wind, Leaf, Trophy, Timer, Activity, AlertTriangle, Recycle } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function DataPanel() {
  const { state, extendedState } = useSimulationStore();

  const dataItems = [
    {
      icon: Gauge,
      label: '氧载体转化率',
      value: (state.oxygenCarrierConversion * 100).toFixed(1),
      unit: '%',
      color: 'text-primary-400',
      bgColor: 'bg-primary-500/20',
      progress: state.oxygenCarrierConversion,
    },
    {
      icon: Zap,
      label: '反应速率',
      value: state.reactionRate.toFixed(2),
      unit: 'mol/s',
      color: 'text-accent-400',
      bgColor: 'bg-accent-500/20',
      progress: Math.min(1, state.reactionRate / 5),
    },
    {
      icon: Wind,
      label: 'CO₂纯度',
      value: (state.co2Concentration * 100).toFixed(1),
      unit: '%',
      color: 'text-gray-300',
      bgColor: 'bg-gray-500/20',
      progress: state.co2Concentration,
    },
    {
      icon: Leaf,
      label: 'O₂浓度',
      value: (state.o2Concentration * 100).toFixed(1),
      unit: '%',
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
      progress: state.o2Concentration / 0.21,
    },
  ];

  const degradationItems = [
    {
      icon: Activity,
      label: '催化剂活性',
      value: (extendedState.catalystActivity * 100).toFixed(1),
      unit: '%',
      color: extendedState.catalystActivity > 0.7 ? 'text-green-400' : extendedState.catalystActivity > 0.5 ? 'text-yellow-400' : 'text-red-400',
      bgColor: extendedState.catalystActivity > 0.7 ? 'bg-green-500/20' : extendedState.catalystActivity > 0.5 ? 'bg-yellow-500/20' : 'bg-red-500/20',
      progress: extendedState.catalystActivity,
      description: '烧结+相分离',
    },
    {
      icon: AlertTriangle,
      label: '碳沉积率',
      value: (extendedState.carbonDeposition * 100).toFixed(1),
      unit: '%',
      color: extendedState.carbonDeposition < 0.3 ? 'text-green-400' : extendedState.carbonDeposition < 0.6 ? 'text-yellow-400' : 'text-red-400',
      bgColor: extendedState.carbonDeposition < 0.3 ? 'bg-green-500/20' : extendedState.carbonDeposition < 0.6 ? 'bg-yellow-500/20' : 'bg-red-500/20',
      progress: extendedState.carbonDeposition,
      description: '积炭堵塞孔道',
    },
    {
      icon: Recycle,
      label: '循环次数',
      value: Math.floor(extendedState.cycleCount).toString(),
      unit: '次',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
      progress: Math.min(1, extendedState.cycleCount / 100),
      description: '累计循环',
    },
  ];

  return (
    <div className="bg-dark-800/80 backdrop-blur-sm rounded-xl p-5 border border-dark-600 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary-400" />
          <h2 className="text-lg font-semibold text-white">实时数据</h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Timer className="w-4 h-4" />
          <span className="font-mono">{formatTime(state.elapsedTime)}</span>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        {dataItems.map((item) => (
          <div key={item.label} className="bg-dark-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded ${item.bgColor}`}>
                  <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                </div>
                <span className="text-sm text-gray-300">{item.label}</span>
              </div>
              <div className="text-right">
                <span className={`text-lg font-mono font-bold ${item.color}`}>
                  {item.value}
                </span>
                <span className="text-xs text-gray-500 ml-1">{item.unit}</span>
              </div>
            </div>
            <div className="w-full h-1.5 bg-dark-600 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${item.color.replace('text-', 'bg-')}`}
                style={{ width: `${Math.max(0, Math.min(100, item.progress * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-dark-600 pt-4 mb-4">
        <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          氧载体失活监测
        </h3>
        <div className="space-y-3">
          {degradationItems.map((item) => (
            <div key={item.label} className="bg-dark-700/30 rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${item.bgColor}`}>
                    <item.icon className={`w-3 h-3 ${item.color}`} />
                  </div>
                  <div>
                    <span className="text-xs text-gray-300">{item.label}</span>
                    <span className="text-xs text-gray-500 ml-1">({item.description})</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-mono font-bold ${item.color}`}>
                    {item.value}
                  </span>
                  <span className="text-xs text-gray-500 ml-1">{item.unit}</span>
                </div>
              </div>
              <div className="w-full h-1 bg-dark-600 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.color.replace('text-', 'bg-')}`}
                  style={{ width: `${Math.max(0, Math.min(100, item.progress * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-lg p-4 border border-primary-500/30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-green-400" />
            <span className="text-sm font-medium text-white">CO₂捕集效率</span>
          </div>
          <span className="text-2xl font-mono font-bold text-green-400">
            {(state.co2CaptureEfficiency * 100).toFixed(1)}%
          </span>
        </div>
        <div className="w-full h-2 bg-dark-600 rounded-full overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all duration-500"
            style={{ width: `${state.co2CaptureEfficiency * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-dark-600">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-gray-300">当前得分</span>
          </div>
          <span className="text-3xl font-mono font-bold text-yellow-400">
            {Math.floor(state.score)}
          </span>
        </div>
      </div>

      <div className="mt-4 p-3 bg-dark-700/30 rounded-lg">
        <div className="text-xs text-gray-400 text-center">
          {state.isRunning ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              模拟运行中...
            </span>
          ) : (
            <span className="text-gray-500">点击开始按钮启动模拟</span>
          )}
        </div>
      </div>
    </div>
  );
}
