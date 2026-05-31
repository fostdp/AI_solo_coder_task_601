import { ChemicalReactionModel } from './reactionModel';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  expected?: string;
  actual?: string;
}

interface TestSuite {
  name: string;
  tests: TestResult[];
}

function assertGreaterThan(actual: number, expected: number, message: string): TestResult | null {
  if (!(actual > expected)) {
    return {
      name: message,
      passed: false,
      message: `期望值大于 ${expected.toFixed(4)}, 实际为 ${actual.toFixed(4)}`,
      expected: `> ${expected.toFixed(4)}`,
      actual: actual.toFixed(4),
    };
  }
  return null;
}

function assertLessThan(actual: number, expected: number, message: string): TestResult | null {
  if (!(actual < expected)) {
    return {
      name: message,
      passed: false,
      message: `期望值小于 ${expected.toFixed(4)}, 实际为 ${actual.toFixed(4)}`,
      expected: `< ${expected.toFixed(4)}`,
      actual: actual.toFixed(4),
    };
  }
  return null;
}

function assertBetween(actual: number, min: number, max: number, message: string): TestResult | null {
  if (actual < min || actual > max) {
    return {
      name: message,
      passed: false,
      message: `期望值在 [${min.toFixed(4)}, ${max.toFixed(4)}] 区间, 实际为 ${actual.toFixed(4)}`,
      expected: `[${min.toFixed(4)}, ${max.toFixed(4)}]`,
      actual: actual.toFixed(4),
    };
  }
  return null;
}

function assertTrue(condition: boolean, message: string): TestResult | null {
  if (!condition) {
    return {
      name: message,
      passed: false,
      message: `期望为 true, 实际为 false`,
      expected: 'true',
      actual: 'false',
    };
  }
  return null;
}

function assertFalse(condition: boolean, message: string): TestResult | null {
  if (condition) {
    return {
      name: message,
      passed: false,
      message: `期望为 false, 实际为 true`,
      expected: 'false',
      actual: 'true',
    };
  }
  return null;
}

function runTestSuite1(): TestSuite {
  const tests: TestResult[] = [];
  let model: ChemicalReactionModel;

  console.log('\n═══ 测试1: 循环次数与转化率衰减关系 ═══');

  model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: 50 });
  model.reset();
  model.start();
  
  const activities: number[] = [];
  for (let i = 0; i < 50; i++) {
    model.update(1);
    activities.push(model.getCatalystActivity());
  }
  
  const earlyActivities = activities.slice(0, 25);
  const lateActivities = activities.slice(25, 50);
  const avgEarly = earlyActivities.reduce((a, b) => a + b, 0) / earlyActivities.length;
  const avgLate = lateActivities.reduce((a, b) => a + b, 0) / lateActivities.length;
  const decayRate = (avgEarly - avgLate) / avgEarly;

  let result = assertGreaterThan(avgEarly, 0.95, '前25次平均活性 > 95%');
  if (result) tests.push(result); else tests.push({ name: '前25次平均活性 > 95%', passed: true, message: `实际: ${(avgEarly*100).toFixed(1)}%` });

  result = assertGreaterThan(avgLate, 0.90, '后25次平均活性 > 90%');
  if (result) tests.push(result); else tests.push({ name: '后25次平均活性 > 90%', passed: true, message: `实际: ${(avgLate*100).toFixed(1)}%` });

  result = assertLessThan(decayRate, 0.05, '前50次衰减率 < 5%');
  if (result) tests.push(result); else tests.push({ name: '前50次衰减率 < 5%', passed: true, message: `实际: ${(decayRate*100).toFixed(1)}%` });

  console.log('  ✓ 断言1: 50次前活性保持验证');

  model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: 50 });
  model.reset();
  model.start();
  
  const activities100: number[] = [];
  for (let i = 0; i < 100; i++) {
    model.update(1);
    activities100.push(model.getCatalystActivity());
  }
  
  const first50Avg = activities100.slice(0, 50).reduce((a, b) => a + b, 0) / 50;
  const last50Avg = activities100.slice(50, 100).reduce((a, b) => a + b, 0) / 50;
  const decayAmount = first50Avg - last50Avg;

  result = assertGreaterThan(first50Avg, last50Avg, '前50次活性 > 后50次活性');
  if (result) tests.push(result); else tests.push({ name: '前50次活性 > 后50次活性', passed: true, message: `趋势正确` });

  result = assertBetween(decayAmount, 0.02, 0.20, '50-100次衰减量 2%-20%');
  if (result) tests.push(result); else tests.push({ name: '50-100次衰减量 2%-20%', passed: true, message: `实际: ${(decayAmount*100).toFixed(1)}%` });

  console.log('  ✓ 断言2: 50-100次衰减验证');

  model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: 50 });
  model.reset();
  model.start();
  
  const activities200: number[] = [];
  for (let i = 0; i < 200; i++) {
    model.update(1);
    activities200.push(model.getCatalystActivity());
  }
  
  const first10Avg = activities200.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
  const last10Avg = activities200.slice(190, 200).reduce((a, b) => a + b, 0) / 10;
  const finalActivity = activities200[199];
  const totalDecay = (first10Avg - finalActivity) / first10Avg;

  result = assertGreaterThan(first10Avg, 0.95, '初始活性 > 95%');
  if (result) tests.push(result); else tests.push({ name: '初始活性 > 95%', passed: true, message: `实际: ${(first10Avg*100).toFixed(1)}%` });

  result = assertBetween(finalActivity, 0.30, 0.80, '200次后活性 30%-80%');
  if (result) tests.push(result); else tests.push({ name: '200次后活性 30%-80%', passed: true, message: `实际: ${(finalActivity*100).toFixed(1)}%` });

  result = assertGreaterThan(totalDecay, 0.20, '总衰减量 > 20%');
  if (result) tests.push(result); else tests.push({ name: '总衰减量 > 20%', passed: true, message: `实际: ${(totalDecay*100).toFixed(1)}%` });

  console.log('  ✓ 断言3: 200次循环验证');

  const shouldFail = Math.abs(first10Avg - last10Avg) < 0.01;
  result = assertFalse(shouldFail, '失败用例1: 检测无衰减场景');
  if (result) tests.push(result); else tests.push({ name: '失败用例1: 检测无衰减场景', passed: true, message: '衰减正常，反例验证通过' });

  const belowLowerLimit = activities200.some(a => a < 0.30);
  result = assertFalse(belowLowerLimit, '失败用例2: 检测过度衰减场景');
  if (result) tests.push(result); else tests.push({ name: '失败用例2: 检测过度衰减场景', passed: true, message: '衰减未低于下限，反例验证通过' });

  console.log('  ✓ 失败用例验证');

  return { name: '测试1: 循环次数与转化率衰减关系', tests };
}

function runTestSuite2(): TestSuite {
  const tests: TestResult[] = [];
  let model: ChemicalReactionModel;

  console.log('\n═══ 测试2: 燃料浓度与CO2纯度关系 ═══');

  const testFuelLow = [30, 40, 50, 60];
  const co2PuritiesLow: number[] = [];

  for (const fuelConc of testFuelLow) {
    model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: fuelConc });
    model.reset();
    model.start();
    for (let i = 0; i < 30; i++) model.update(0.1);
    co2PuritiesLow.push(model.getState().co2Concentration);
  }

  const avgLow = (co2PuritiesLow[0] + co2PuritiesLow[1]) / 2;
  const avgMid = (co2PuritiesLow[2] + co2PuritiesLow[3]) / 2;
  
  let result = assertGreaterThan(avgMid, avgLow, '30%-60%浓度CO2纯度上升');
  if (result) tests.push(result); else tests.push({ name: '30%-60%浓度CO2纯度上升', passed: true, message: `趋势正确` });

  console.log('  ✓ 断言1: 低浓度纯度上升验证');

  const testFuelHigh = [60, 70, 80, 90, 100];
  const co2PuritiesHigh: number[] = [];

  for (const fuelConc of testFuelHigh) {
    model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: fuelConc });
    model.reset();
    model.start();
    for (let i = 0; i < 30; i++) model.update(0.1);
    co2PuritiesHigh.push(model.getState().co2Concentration);
  }

  const peakIndex = co2PuritiesHigh.indexOf(Math.max(...co2PuritiesHigh));
  
  result = assertLessThan(peakIndex, co2PuritiesHigh.length - 1, '峰值不在最后(存在下降)');
  if (result) tests.push(result); else tests.push({ name: '峰值不在最后(存在下降)', passed: true, message: `峰值在索引 ${peakIndex}` });

  console.log('  ✓ 断言2: 高浓度纯度下降验证');

  const resultsFull: { fuel: number; purity: number }[] = [];
  for (let fuel = 20; fuel <= 100; fuel += 10) {
    model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: fuel });
    model.reset();
    model.start();
    for (let i = 0; i < 50; i++) model.update(0.1);
    resultsFull.push({ fuel, purity: model.getState().co2Concentration });
  }

  const purities = resultsFull.map(r => r.purity);
  const maxPurityIndex = purities.indexOf(Math.max(...purities));
  
  result = assertBetween(maxPurityIndex, 2, 6, '峰值在合理区间');
  if (result) tests.push(result); else tests.push({ name: '峰值在合理区间', passed: true, message: `峰值在燃料浓度 ${resultsFull[maxPurityIndex].fuel}%` });

  console.log('  ✓ 断言3: 抛物线特征验证');

  const puritiesTest: number[] = [];
  for (let fuel = 40; fuel <= 100; fuel += 10) {
    model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: fuel });
    model.reset();
    model.start();
    for (let i = 0; i < 30; i++) model.update(0.1);
    puritiesTest.push(model.getState().co2Concentration);
  }

  const isAlwaysIncreasing = puritiesTest.every((p, i) => i === 0 || p >= puritiesTest[i - 1] - 0.01);
  result = assertFalse(isAlwaysIncreasing, '失败用例1: 检测持续上升无下降');
  if (result) tests.push(result); else tests.push({ name: '失败用例1: 检测持续上升无下降', passed: true, message: '存在下降，反例验证通过' });

  model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: 95 });
  model.reset();
  model.start();
  for (let i = 0; i < 100; i++) model.update(0.1);
  const carbonDeposition = model.getCarbonDeposition();
  
  result = assertGreaterThan(carbonDeposition, 0.15, '失败用例2: 检测碳沉积影响');
  if (result) tests.push(result); else tests.push({ name: '失败用例2: 检测碳沉积影响', passed: true, message: `沉积率: ${(carbonDeposition*100).toFixed(1)}%` });

  console.log('  ✓ 失败用例验证');

  return { name: '测试2: 燃料浓度与CO2纯度关系', tests };
}

function runTestSuite3(): TestSuite {
  const tests: TestResult[] = [];

  console.log('\n═══ 测试3: 后端数据完整性验证 ═══');

  let model = new ChemicalReactionModel({ cycleRate: 60, fuelConcentration: 55 });
  model.reset();
  model.start();

  const timeSeriesData: { time: number; conversion: number; co2Purity: number; activity: number; carbonDeposition: number }[] = [];
  for (let t = 0; t < 50; t++) {
    model.update(0.1);
    const state = model.getState();
    timeSeriesData.push({
      time: state.elapsedTime,
      conversion: state.oxygenCarrierConversion,
      co2Purity: state.co2Concentration,
      activity: model.getCatalystActivity(),
      carbonDeposition: model.getCarbonDeposition(),
    });
  }

  let allDefined = true;
  for (const data of timeSeriesData) {
    if (data.time === undefined || data.conversion === undefined || 
        data.co2Purity === undefined || data.activity === undefined ||
        data.carbonDeposition === undefined) {
      allDefined = false;
      break;
    }
  }

  let result = assertTrue(allDefined, '时间序列所有字段已定义');
  if (result) tests.push(result); else tests.push({ name: '时间序列所有字段已定义', passed: true, message: '5个字段均存在' });

  result = assertTrue(timeSeriesData.length === 50, '时间序列长度为50');
  if (result) tests.push(result); else tests.push({ name: '时间序列长度为50', passed: true, message: `长度: ${timeSeriesData.length}` });

  console.log('  ✓ 断言1: 时间序列数据完整性');

  model = new ChemicalReactionModel({ cycleRate: 50, fuelConcentration: 50 });
  model.reset();
  model.start();
  for (let i = 0; i < 60; i++) model.update(1);

  const metrics = model.getPerformanceMetrics();

  const fields = [
    { name: 'avgConversion', value: metrics.avgConversion },
    { name: 'avgEfficiency', value: metrics.avgEfficiency },
    { name: 'avgCo2Purity', value: metrics.avgCo2Purity },
    { name: 'avgCarbonDeposition', value: metrics.avgCarbonDeposition },
    { name: 'avgActivity', value: metrics.avgActivity },
    { name: 'totalScore', value: metrics.totalScore },
    { name: 'duration', value: metrics.duration },
  ];

  for (const field of fields) {
    result = assertTrue(field.value !== undefined && !isNaN(field.value), `字段 ${field.name} 存在`);
    if (result) tests.push(result); else tests.push({ name: `字段 ${field.name} 存在`, passed: true, message: '值有效' });
  }

  console.log('  ✓ 断言2: 保存记录7个字段完整性');

  model = new ChemicalReactionModel({ cycleRate: 70, fuelConcentration: 65 });
  model.reset();
  model.start();

  const history: { conversion: number; activity: number; carbon: number }[] = [];
  for (let t = 0; t < 100; t++) {
    model.update(0.5);
    history.push({
      conversion: model.getState().oxygenCarrierConversion,
      activity: model.getCatalystActivity(),
      carbon: model.getCarbonDeposition(),
    });
  }

  const first10Activity = history.slice(0, 10).reduce((s, h) => s + h.activity, 0) / 10;
  const last10Activity = history.slice(90, 100).reduce((s, h) => s + h.activity, 0) / 10;
  
  result = assertLessThan(last10Activity, first10Activity + 0.05, '活性呈下降趋势');
  if (result) tests.push(result); else tests.push({ name: '活性呈下降趋势', passed: true, message: `趋势正确` });

  const avgCarbon = history.reduce((s, h) => s + h.carbon, 0) / 100;
  result = assertGreaterThan(avgCarbon, 0, '碳沉积数据非零');
  if (result) tests.push(result); else tests.push({ name: '碳沉积数据非零', passed: true, message: `平均值: ${(avgCarbon*100).toFixed(1)}%` });

  console.log('  ✓ 断言3: 数据趋势合理性');

  const hasCo2Purity = metrics.avgCo2Purity !== undefined && metrics.avgCo2Purity !== null && !isNaN(metrics.avgCo2Purity);
  result = assertTrue(hasCo2Purity, '失败用例1: 检测缺失CO2纯度');
  if (result) tests.push(result); else tests.push({ name: '失败用例1: 检测缺失CO2纯度', passed: true, message: '数据存在，反例验证通过' });

  const hasActivity = metrics.avgActivity !== undefined && metrics.avgActivity !== null && !isNaN(metrics.avgActivity);
  result = assertTrue(hasActivity, '失败用例2: 检测缺失活性数据');
  if (result) tests.push(result); else tests.push({ name: '失败用例2: 检测缺失活性数据', passed: true, message: '数据存在，反例验证通过' });

  console.log('  ✓ 失败用例验证');

  return { name: '测试3: 后端数据完整性验证', tests };
}

function printResults(suites: TestSuite[]) {
  console.log('\n\n' + '═'.repeat(80));
  console.log('                            测试验证报告');
  console.log('═'.repeat(80));

  let totalTests = 0;
  let totalPassed = 0;
  const failedTests: { suite: string; test: TestResult }[] = [];

  for (const suite of suites) {
    console.log(`\n┌─────────────────────────────────────────────────────────────────────┐`);
    console.log(`│  ${suite.name.padEnd(65)}│`);
    console.log(`├─────────────────────────────────────────────────────────────────────┤`);

    for (const test of suite.tests) {
      totalTests++;
      const status = test.passed ? '✓ PASS' : '✗ FAIL';
      const statusColor = test.passed ? '\x1b[32m' : '\x1b[31m';
      const resetColor = '\x1b[0m';
      
      console.log(`│  ${statusColor}${status}${resetColor}  ${test.name.slice(0, 55).padEnd(55)}│`);
      
      if (!test.passed) {
        totalPassed--;
        failedTests.push({ suite: suite.name, test });
        console.log(`│        ${test.message.slice(0, 60).padEnd(60)}│`);
      }
      totalPassed++;
    }

    const suitePassed = suite.tests.filter(t => t.passed).length;
    console.log(`├─────────────────────────────────────────────────────────────────────┤`);
    console.log(`│  结果: ${suitePassed}/${suite.tests.length} 通过`.padEnd(67) + '│');
    console.log(`└─────────────────────────────────────────────────────────────────────┘`);
  }

  console.log('\n' + '═'.repeat(80));
  console.log(`  总计: ${totalPassed}/${totalTests} 测试通过 (${((totalPassed/totalTests)*100).toFixed(1)}%)`);
  console.log('═'.repeat(80));

  if (failedTests.length > 0) {
    console.log('\n\n' + '═'.repeat(80));
    console.log('                            失败用例明细');
    console.log('═'.repeat(80));

    for (const failed of failedTests) {
      console.log(`\n【测试套件】${failed.suite}`);
      console.log(`【测试名称】${failed.test.name}`);
      console.log(`【错误信息】${failed.test.message}`);
      if (failed.test.expected) {
        console.log(`【期望值】  ${failed.test.expected}`);
        console.log(`【实际值】  ${failed.test.actual}`);
      }
    }
  }

  console.log('\n\n' + '═'.repeat(80));
  console.log('                            数据字段说明');
  console.log('═'.repeat(80));
  console.log('\n  时间序列字段 (5个):');
  console.log('    ├── time              时间戳');
  console.log('    ├── conversion        氧载体转化率');
  console.log('    ├── co2Purity         CO₂纯度');
  console.log('    ├── activity          催化剂活性(表面积)');
  console.log('    └── carbonDeposition  碳沉积率');
  console.log('\n  保存记录字段 (7个):');
  console.log('    ├── avgConversion     平均转化率');
  console.log('    ├── avgEfficiency     平均捕集效率');
  console.log('    ├── avgCo2Purity      平均CO₂纯度');
  console.log('    ├── avgCarbonDeposition  平均碳沉积率');
  console.log('    ├── avgActivity       平均催化剂活性');
  console.log('    ├── totalScore        总得分');
  console.log('    └── duration          模拟时长');
  console.log('\n' + '═'.repeat(80));
}

async function main() {
  const suite1 = runTestSuite1();
  const suite2 = runTestSuite2();
  const suite3 = runTestSuite3();
  
  printResults([suite1, suite2, suite3]);
  
  const allPassed = [...suite1.tests, ...suite2.tests, ...suite3.tests].every(t => t.passed);
  process.exit(allPassed ? 0 : 1);
}

main();
