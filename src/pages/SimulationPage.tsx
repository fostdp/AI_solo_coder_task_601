import { useState } from 'react';
import { Beaker, History, Info } from 'lucide-react';
import { SimulationCanvas } from '../components/SimulationCanvas';
import { ControlPanel } from '../components/ControlPanel';
import { DataPanel } from '../components/DataPanel';
import { HistoryPanel } from '../components/HistoryPanel';

export function SimulationPage() {
  const [showHistory, setShowHistory] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      <header className="border-b border-dark-700 bg-dark-800/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg">
                <Beaker className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                  化学链燃烧氧载体氧化还原模拟
                </h1>
                <p className="text-xs text-gray-500">Chemical Looping Combustion Simulator</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowInfo(true)}
                className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors"
                title="关于"
              >
                <Info className="w-5 h-5 text-gray-400" />
              </button>
              <button
                onClick={() => setShowHistory(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors"
              >
                <History className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-300">历史记录</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 order-2 lg:order-1">
            <ControlPanel />
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <SimulationCanvas />
          </div>

          <div className="lg:col-span-3 order-3">
            <DataPanel />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-dark-800/50 rounded-xl p-4 border border-dark-600">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-accent-500" />
              <span className="text-sm font-medium text-gray-300">燃料反应器</span>
            </div>
            <p className="text-xs text-gray-500">
              氧载体释放晶格氧，还原燃料并产生高浓度CO₂，便于捕集和封存。
            </p>
          </div>
          <div className="bg-dark-800/50 rounded-xl p-4 border border-dark-600">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-primary-500" />
              <span className="text-sm font-medium text-gray-300">空气反应器</span>
            </div>
            <p className="text-xs text-gray-500">
              还原态的氧载体与空气中的氧气反应，完成氧化再生，准备下一个循环。
            </p>
          </div>
          <div className="bg-dark-800/50 rounded-xl p-4 border border-dark-600">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm font-medium text-gray-300">CO₂捕集</span>
            </div>
            <p className="text-xs text-gray-500">
              化学链燃烧技术实现了CO₂的内部分离，显著降低捕集成本，助力碳中和目标。
            </p>
          </div>
        </div>
      </main>

      {showHistory && (
        <HistoryPanel onClose={() => setShowHistory(false)} />
      )}

      {showInfo && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowInfo(false)}>
          <div className="bg-dark-800 rounded-xl p-6 max-w-lg w-full border border-dark-600" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4 text-white">关于本模拟</h2>
            <div className="space-y-4 text-sm text-gray-300">
              <p>
                <strong className="text-primary-400">化学链燃烧 (Chemical Looping Combustion)</strong> 是一种新型的燃烧技术，通过氧载体在两个反应器之间循环，实现燃料的氧化和氧载体的再生。
              </p>
              <p>
                <strong className="text-accent-400">核心优势：</strong>由于燃料与空气不直接接触，燃烧产物中的CO₂浓度极高，无需额外的分离设备即可实现CO₂捕集。
              </p>
              <div>
                <p className="font-medium text-white mb-2">参数说明：</p>
                <ul className="list-disc list-inside space-y-1 text-xs text-gray-400">
                  <li><span className="text-primary-400">循环速率</span>：控制氧载体在两个反应器之间的流动速度</li>
                  <li><span className="text-accent-400">燃料浓度</span>：影响还原反应速率和CO₂生成量</li>
                </ul>
              </div>
              <p className="text-xs text-gray-500">
                本模拟使用简化的晶格氧释放/补充模型，旨在直观展示化学链燃烧的基本原理。
              </p>
            </div>
            <button
              onClick={() => setShowInfo(false)}
              className="mt-6 w-full py-2 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
