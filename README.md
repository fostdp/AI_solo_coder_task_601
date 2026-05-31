# 化学链燃烧氧载体氧化还原模拟

基于核-壳动力学模型的交互式化学链燃烧（Chemical Looping Combustion, CLC）模拟系统。通过实时可视化展示氧载体颗粒在双反应器系统中的氧化还原循环过程。

## 目录

- [功能特性](#功能特性)
- [技术架构](#技术架构)
- [快速开始](#快速开始)
- [化学链燃烧优化策略](#化学链燃烧优化策略)
- [动力学模型](#动力学模型)
- [API 文档](#api-文档)
- [开发指南](#开发指南)
- [部署说明](#部署说明)

## 功能特性

### 核心模拟
- **双反应器系统**：燃料反应器（还原反应）+ 空气反应器（氧化反应）
- **实时动力学计算**：基于Arrhenius方程的反应速率模型
- **核-壳颗粒模型**：考虑内部扩散阻力的动态有效扩散系数
- **多因素失活机理**：烧结效应、相分离、碳沉积

### 可视化展示
- **Canvas 实时动画**：80+ 氧载体颗粒的颜色渐变动画
- **核-壳结构渲染**：内核与外壳的氧化状态分层显示
- **发光效果系统**：基于催化活性的动态发光强度
- **碳沉积视觉**：颗粒表面碳斑点动态生成

### 数据记录
- **时间序列数据**：转化率、CO₂纯度、活性、碳沉积等6项指标
- **性能评估**：CO₂捕集效率、平均转化率、综合得分
- **历史对比**：多组模拟参数对比分析
- **CSV 导出**：完整数据导出支持

## 技术架构

### 前端技术栈
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **状态管理**: Zustand
- **样式**: TailwindCSS 3
- **可视化**: Canvas 2D API

### 后端技术栈
- **运行时**: Node.js 20
- **框架**: Express 4
- **数据存储**: JSON 文件系统
- **API**: RESTful

### 动力学模块
```
src/utils/kinetics/
├── LatticeOxygenKinetics.ts   # 晶格氧释放/补充动力学
├── CarbonDepositionKinetics.ts # 碳沉积动力学
├── SinteringKinetics.ts        # 烧结失活动力学
└── CoreShellParticle.ts        # 核-壳扩散模型
```

## 快速开始

### 环境要求
- Node.js >= 20.0.0
- npm >= 9.0.0
- Docker（可选，用于容器化部署）

### 本地开发

```bash
# 安装依赖
npm install

# 启动前端开发服务器
npm run client:dev

# 启动后端API服务（新终端）
npm run server:dev

# 或者同时启动前后端
npm run dev
```

访问 `http://localhost:5173` 开始使用。

### Docker 部署

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

访问 `http://localhost` 使用容器化版本。

## 化学链燃烧优化策略

### 1. 操作参数优化

#### 循环速率优化
**推荐范围：40-60%**

- **过低 (< 30%)**：氧化反应不充分，氧载体再生不足
  - 现象：转化率持续下降，CO₂纯度降低
  - 优化：提高循环速率至40%以上
  
- **过高 (> 70%)**：颗粒停留时间不足，反应不完全
  - 现象：反应器温度波动，效率下降
  - 优化：降低循环速率，增加单循环反应时间

- **最佳实践**：根据燃料浓度动态调整，高燃料对应高循环速率

#### 燃料浓度优化
**推荐范围：45-65%**

- **黄金区间：50-60%**
  - CO₂纯度峰值可达85%以上
  - 转化率稳定在90%左右
  - 碳沉积率低于5%

- **过低 (< 40%)**：燃料不足，反应驱动力弱
  - 现象：反应器温度低，产物浓度低
  - 优化：逐步提高燃料浓度，观察CO₂纯度变化

- **过高 (> 70%)**：碳沉积风险显著增加
  - 现象：颗粒表面出现大量碳斑点，活性快速下降
  - 优化：降低燃料浓度，或提高循环速率增强气化

### 2. 失活控制策略

#### 烧结控制
**维持活性 > 80% 的关键措施**：

1. **温度控制**：避免燃料浓度 > 70% 长时间运行
   - 高温加速晶粒长大，减少活性表面积
   - 每降低10%活性，反应速率下降约15%

2. **循环速率调节**：适当提高循环速率
   - 减少单颗粒在高温区的停留时间
   - 均匀分布热负荷，避免局部过热

3. **定期再生**：活性降至70%以下时进行氧化再生
   - 纯氧环境，温度800-900°C
   - 再生时间：30-60分钟

#### 碳沉积控制
**碳沉积率 < 15% 安全阈值**：

1. **临界阈值识别**：燃料浓度 > 50% 开始出现沉积
   - 沉积速率与过量燃料的1.5次方成正比
   - 65%浓度时沉积速率是55%的2.5倍

2. **气化清除机制**：
   - 提高循环速率，增强CO₂气化反应
   - 循环速率每增加10%，碳沉积减少约8%
   - 最优配比：燃料浓度:循环速率 ≈ 1:1.1

3. **紧急处理**：碳沉积 > 25% 时
   - 立即降低燃料浓度至30%
   - 提高循环速率至80%
   - 运行10-15分钟进行在线清焦

### 3. 长期运行策略

#### 周期性能管理
| 运行阶段 | 循环次数 | 预期活性 | 优化措施 |
|---------|---------|---------|---------|
| 稳定期 | 0-50次 | > 90% | 标准参数运行 |
| 衰减期 | 50-150次 | 70-90% | 逐步提高循环速率5-10% |
| 衰退期 | > 150次 | < 70% | 考虑再生或更换氧载体 |

#### 性能监控指标
1. **转化率趋势**：每小时下降不应超过2%
2. **CO₂纯度**：应稳定在75%以上
3. **活性衰减率**：每100次循环衰减 < 25%
4. **碳沉积速率**：每分钟增加 < 0.5%

### 4. 最大化得分策略

**得分计算公式**：
```
得分 = 效率 × 难度系数 × 活性系数 × 时间
效率 = 0.5×转化率 + 0.15×燃料最优 + 0.15×循环最优 + 0.2×纯度
```

**高分技巧**：
1. **平衡参数**：燃料55% + 循环50%，稳定获取基础分
2. **适度挑战**：燃料60% + 循环55%，难度系数提升20%
3. **避免惩罚**：碳沉积 < 10% 避免效率惩罚
4. **长时运行**：保持稳定状态30秒以上，积分累积效应显著

## 动力学模型

### 核-壳模型（Core-Shell Model）

**有效扩散系数计算**：
```
D_eff = (V_core×D_core + V_shell×D_shell×σ) / τ
其中：
  D_core = 1.0 (核心扩散率)
  D_shell = 0.1×(1+2×(1-表面积)) (壳层扩散率)
  τ = 1 + 1.5×(壳厚/粒径) (曲折度因子)
  σ = 1 - 0.5×碳沉积 (孔隙阻塞因子)
```

**反应界面推进**：
- 核心半径 ∝ 转化率^(1/3)
- 壳层厚度 = 粒径 - 核心半径
- 壳层阻力 ∝ 厚度 × 3

### 晶格氧动力学

**还原反应（燃料反应器）**：
```
r_red = k1 × 燃料浓度 × (1 - 转化率) × 活性 × D_eff
k1 = 0.003 (还原速率常数)
```

**氧化反应（空气反应器）**：
```
r_oxi = k2 × 循环速率 × (1 - 转化率) × 活性 × D_eff
k2 = 0.004 (氧化速率常数)
```

### 烧结失活模型

**三因素衰减机制**：
```
活性衰减率 = (烧结 + 相分离 + 温度效应) × dt
烧结 = 0.0002 × (1 + 燃料^1.5×2) × (1 + 循环速率)
相分离 = 0.00015 × (1 + 反应速率×0.5)
温度效应 = 0.003 × 燃料^2
最低活性 = 0.3
```

### 碳沉积动力学

**沉积机制（燃料浓度 > 45%）**：
```
沉积速率 = 0.035 × 过量燃料^1.5 × (1 - 0.8×循环速率) × 壳阻因子
过量燃料 = (燃料 - 0.45) / 0.55
```

**气化清除机制**：
```
气化速率 = 0.004 × 循环速率 × (1 - 0.2×燃料)
```

## API 文档

### 基础路径
`http://localhost:3001/api`

### 记录管理

#### 获取所有记录
```http
GET /records
```

**响应示例**：
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "params": {
        "cycleRate": 50,
        "fuelConcentration": 55
      },
      "finalState": {
        "avgConversion": 0.92,
        "avgEfficiency": 0.87,
        "avgCo2Purity": 0.85,
        "avgCarbonDeposition": 0.08,
        "avgActivity": 0.88,
        "totalScore": 1250,
        "duration": 45.5
      },
      "timeSeries": [...]
    }
  ],
  "total": 42
}
```

#### 创建记录
```http
POST /records
Content-Type: application/json

{
  "params": {
    "cycleRate": 50,
    "fuelConcentration": 55
  },
  "finalState": {...},
  "timeSeries": [
    {
      "time": 0.1,
      "conversion": 1.0,
      "co2Purity": 0.5,
      "activity": 1.0,
      "carbonDeposition": 0,
      "efficiency": 0.5
    }
  ]
}
```

#### 获取单条记录详情
```http
GET /records/:id
```

#### 获取时间序列数据
```http
GET /records/:id/time-series
```

#### 获取排行榜
```http
GET /records/top-scores?limit=10
```

#### 删除记录
```http
DELETE /records/:id
```

## 开发指南

### 项目结构
```
.
├── src/
│   ├── components/      # React组件
│   ├── store/           # Zustand状态管理
│   ├── types/           # TypeScript类型定义
│   └── utils/
│       ├── kinetics/    # 动力学模块
│       ├── animationEngine.ts
│       └── reactionModel.ts
├── api/                 # Express后端
│   ├── routes/
│   ├── db.ts
│   └── index.ts
├── docker-compose.yml
├── Dockerfile.frontend
├── Dockerfile.backend
└── nginx.conf
```

### 运行测试
```bash
# 运行动力学验证测试
npx tsx src/utils/run-tests.ts

# TypeScript类型检查
npm run check

# 代码检查
npm run lint
```

### 扩展开发

#### 添加新的失活机制
```typescript
// src/utils/kinetics/CustomDeactivation.ts
export class CustomDeactivationKinetics {
  update(dt: number, params: KineticsParams): number {
    // 实现自定义失活逻辑
    return this.currentActivity;
  }
}
```

#### 修改颗粒渲染效果
```typescript
// 在 animationEngine.ts 的 drawParticle 中添加
const customEffect = ctx.createRadialGradient(...);
customEffect.addColorStop(0, 'rgba(...)');
ctx.fillStyle = customEffect;
```

## 部署说明

### 容器化部署架构
```
┌─────────────────────────────────────────┐
│           Docker Host                   │
│  ┌──────────┐      ┌──────────────┐    │
│  │  Nginx   │─────▶│   Frontend   │    │
│  │  :80     │      │  (React)     │    │
│  └──────────┘      └──────────────┘    │
│        │                                │
│        └──────────────────────────┐    │
│                                   ▼    │
│                             ┌──────────┐
│                             │ Backend  │
│                             │ :3000    │
│                             └────┬─────┘
│                                  │
│                             ┌────▼─────┐
│                             │  Volume  │
│                             │  /data   │
│                             └──────────┘
└─────────────────────────────────────────┘
```

### 环境变量配置

创建 `.env` 文件：
```env
# 后端配置
NODE_ENV=production
PORT=3000
DATA_DIR=/app/data

# 前端配置
VITE_API_URL=http://localhost:3000/api
```

### 生产部署最佳实践

1. **使用反向代理**：Nginx处理静态文件和API路由
2. **数据持久化**：使用Docker Volume存储模拟数据
3. **资源限制**：配置CPU/内存限制防止资源耗尽
4. **日志管理**：配置日志轮转和集中收集
5. **安全加固**：
   - 移除不必要的API端点
   - 配置CORS白名单
   - 启用速率限制

### 故障排查

#### 容器无法启动
```bash
# 检查构建日志
docker-compose build --no-cache

# 检查容器日志
docker-compose logs backend
docker-compose logs frontend
```

#### API连接失败
- 确认后端容器正在运行：`docker-compose ps`
- 检查端口映射：`netstat -tlnp | grep 3000`
- 验证网络连通性：`docker network inspect app-network`

#### 数据丢失
- 检查Volume挂载：`docker volume ls`
- 备份数据：`docker cp <container>:/app/data ./backup`

---

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 参考文献

1. Chemical Looping Combustion: Status and Development Trends (Progress in Energy and Combustion Science, 2017)
2. Core-Shell Modeling of Gas-Solid Reactions (Chemical Engineering Science, 2010)
3. Sintering of Supported Metal Catalysts (Catalysis Reviews, 2001)
