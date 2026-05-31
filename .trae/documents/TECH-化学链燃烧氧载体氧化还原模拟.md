## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (React + Vite)"
        A["主页面 App.tsx"]
        B["Canvas组件 SimulationCanvas.tsx"]
        C["控制面板 ControlPanel.tsx"]
        D["数据面板 DataPanel.tsx"]
        E["化学反应模型 reactionModel.ts"]
        F["动画引擎 animationEngine.ts"]
    end
    
    subgraph "后端 (Express + Node.js)"
        G["API路由 routes/api.ts"]
        H["控制器 controllers/recordController.ts"]
        I["数据模型 models/SimulationRecord.ts"]
    end
    
    subgraph "数据持久化"
        J["SQLite 数据库"]
    end
    
    A --> B
    A --> C
    A --> D
    B --> F
    C --> E
    D --> E
    G --> H
    H --> I
    I --> J
    A --> G
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3 + CSS自定义属性
- **Canvas渲染**: 原生Canvas API + requestAnimationFrame
- **状态管理**: React useState/useReducer (轻量级，无需Redux)
- **后端**: Express@4 + Node.js
- **数据库**: SQLite (轻量级，便于部署)
- **CORS处理**: cors中间件
- **代码规范**: ESLint + Prettier

## 3. 路由定义

### 前端路由
| 路由 | 页面组件 | 功能 |
|-------|---------|------|
| / | SimulationPage | 主模拟页面，包含Canvas、控制面板、数据面板 |
| /history | HistoryPage | 历史记录页面，展示模拟数据记录 |

### API路由
| 路由 | HTTP方法 | 功能 |
|-------|---------|------|
| /api/records | GET | 获取所有模拟记录 |
| /api/records | POST | 保存新的模拟记录 |
| /api/records/:id | GET | 获取单条模拟记录 |
| /api/records/:id | DELETE | 删除指定模拟记录 |
| /api/records/top-scores | GET | 获取最高分排行榜 |

## 4. API定义

### 类型定义
```typescript
// 模拟参数
interface SimulationParams {
  cycleRate: number;      // 循环速率 (0-100)
  fuelConcentration: number; // 燃料浓度 (0-100)
}

// 实时模拟状态
interface SimulationState {
  oxygenCarrierConversion: number;  // 氧载体转化率 (0-1)
  reactionRate: number;             // 反应速率
  co2Concentration: number;         // CO2浓度
  o2Concentration: number;          // O2浓度
  co2CaptureEfficiency: number;     // CO2捕集效率
  score: number;                    // 当前得分
  isRunning: boolean;               // 是否运行中
  elapsedTime: number;              // 运行时间(秒)
}

// 模拟记录
interface SimulationRecord {
  id: string;
  timestamp: string;
  params: SimulationParams;
  finalState: {
    avgConversion: number;
    avgEfficiency: number;
    totalScore: number;
    duration: number;
  };
}
```

### 请求/响应格式

**POST /api/records**
```typescript
// Request Body
{
  params: SimulationParams,
  finalState: {
    avgConversion: number,
    avgEfficiency: number,
    totalScore: number,
    duration: number
  }
}

// Response
{
  success: boolean,
  data: SimulationRecord
}
```

**GET /api/records**
```typescript
// Response
{
  success: boolean,
  data: SimulationRecord[],
  total: number
}
```

## 5. 服务器架构图

```mermaid
flowchart LR
    A["客户端请求"] --> B["Express Server"]
    B --> C["CORS 中间件"]
    C --> D["JSON 解析中间件"]
    D --> E["路由分发器"]
    E --> F["RecordController"]
    F --> G["RecordService"]
    G --> H["SQLite Repository"]
    H --> I[(SQLite DB)]
```

## 6. 数据模型

### 6.1 数据模型ER图

```mermaid
erDiagram
    SIMULATION_RECORD {
        string id PK
        datetime timestamp
        float cycle_rate
        float fuel_concentration
        float avg_conversion
        float avg_efficiency
        float total_score
        float duration
    }
```

### 6.2 DDL语句

```sql
-- 模拟记录表
CREATE TABLE IF NOT EXISTS simulation_records (
  id TEXT PRIMARY KEY,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  cycle_rate REAL NOT NULL,
  fuel_concentration REAL NOT NULL,
  avg_conversion REAL NOT NULL,
  avg_efficiency REAL NOT NULL,
  total_score REAL NOT NULL,
  duration REAL NOT NULL
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_timestamp ON simulation_records(timestamp);
CREATE INDEX IF NOT EXISTS idx_total_score ON simulation_records(total_score DESC);
```

## 7. 核心算法模型

### 7.1 晶格氧释放模型

氧载体转化率随时间变化的简化模型：

```typescript
// 在燃料反应器中 - 还原反应
const reductionRate = k1 * fuelConcentration * (1 - conversion);
conversion -= reductionRate * dt;

// 在空气反应器中 - 氧化反应  
const oxidationRate = k2 * cycleRate * conversion;
conversion += oxidationRate * dt;

// k1, k2: 反应速率常数
// conversion: 氧载体转化率 (0-1)
// dt: 时间步长
```

### 7.2 CO2捕集效率计算

```typescript
const co2CaptureEfficiency = 
  0.85 * conversion +          // 高转化率利于捕集
  0.15 * (1 - fuelConcentration/150);  // 适当燃料浓度
  
// 得分 = 效率 * 运行时间 * 难度系数
const score = co2CaptureEfficiency * 1000 * elapsedTime * difficulty;
```
