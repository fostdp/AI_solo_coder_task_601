import { Play, Pause, RotateCcw, Activity, Flame, Settings, Save } from 'lucide-react';
import { useState } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';

export function ControlPanel() {
  const { params, state, setParams, start, pause, reset, saveRecord } = useSimulationStore();
  const [saved, setSaved] = useState(false);

  return (
    <div className="bg-dark-800/80 backdrop-blur-sm rounded-xl p-5 border border-dark-600 h-full">
      <div className="flex items-center gap-2 mb-6">
        <Settings className="w-5 h-5 text-primary-400" />
        <h2 className="text-lg font-semibold text-white">控制面板</h2>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-400" />
            <span className="text-sm text-gray-300">循环速率</span>
          </div>
          <span className="text-sm font-mono text-primary-400">{params.cycleRate}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={params.cycleRate}
          onChange={(e) => setParams({ cycleRate: Number(e.target.value) })}
          className="w-full h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer slider-primary"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>慢速</span>
          <span>快速</span>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-accent-400" />
            <span className="text-sm text-gray-300">燃料浓度</span>
          </div>
          <span className="text-sm font-mono text-accent-400">{params.fuelConcentration}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={params.fuelConcentration}
          onChange={(e) => setParams({ fuelConcentration: Number(e.target.value) })}
          className="w-full h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer slider-accent"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>稀薄</span>
          <span>浓厚</span>
        </div>
      </div>

      <div className="flex gap-3 mb-3">
        {state.isRunning ? (
          <button
            onClick={pause}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-accent-500 hover:bg-accent-600 text-white rounded-lg font-medium transition-all duration-200 shadow-glow-orange"
          >
            <Pause className="w-4 h-4" />
            暂停
          </button>
        ) : (
          <button
            onClick={start}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-all duration-200 shadow-glow-blue"
          >
            <Play className="w-4 h-4" />
            开始
          </button>
        )}
        <button
          onClick={reset}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-dark-600 hover:bg-dark-500 text-white rounded-lg font-medium transition-all duration-200"
        >
          <RotateCcw className="w-4 h-4" />
          重置
        </button>
      </div>

      <button
        onClick={async () => {
          const success = await saveRecord();
          if (success) {
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }
        }}
        disabled={state.elapsedTime < 5}
        className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
          saved
            ? 'bg-green-500 text-white'
            : state.elapsedTime < 5
            ? 'bg-dark-700 text-gray-500 cursor-not-allowed'
            : 'bg-dark-600 hover:bg-dark-500 text-white'
        }`}
      >
        <Save className="w-4 h-4" />
        {saved ? '已保存!' : '保存记录'}
      </button>

      <div className="mt-6 p-4 bg-dark-700/50 rounded-lg">
        <h3 className="text-sm font-medium text-gray-300 mb-2">💡 操作提示</h3>
        <ul className="text-xs text-gray-400 space-y-1">
          <li>• 调节循环速率控制氧载体流动速度</li>
          <li>• 燃料浓度影响CO2生成量</li>
          <li>• 平衡参数以获得最高捕集效率</li>
        </ul>
      </div>
    </div>
  );
}
