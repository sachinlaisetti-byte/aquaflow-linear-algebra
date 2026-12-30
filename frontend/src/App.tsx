import { useEffect, useState } from 'react';
import {
  Home, Database, Calculator, Droplets, BarChart3, BookOpen, Menu,
} from 'lucide-react';
import {
  deleteScenario, fetchSamples, fetchScenarios, saveScenario, solveLinearSystem,
} from './api';
import type { SamplePreset, SavedScenario, SolveResult, SolverMethod, ZoneItem } from './types';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import NetworkMapPage from './pages/NetworkMapPage';
import WaterInputPage from './pages/WaterInputPage';
import EquationBuilderPage from './pages/EquationBuilderPage';
import SolverPage from './pages/SolverPage';
import StepByStepPage from './pages/StepByStepPage';
import SupplyDemandPage from './pages/SupplyDemandPage';
import AnalyticsPage from './pages/AnalyticsPage';
import WhatIfPage from './pages/WhatIfPage';
import ReportPage from './pages/ReportPage';
import ProjectInfoPage from './pages/ProjectInfoPage';

const DEFAULT_A = [
  [1, 1, 0],
  [0, 1, 1],
  [1, 0, 1],
];
const DEFAULT_B = [100, 80, 90];
const DEFAULT_VARS = ['x', 'y', 'z'];
const DEFAULT_ZONES: ZoneItem[] = [
  { name: 'Zone A', supply: 55, demand: 50 },
  { name: 'Zone B', supply: 45, demand: 48 },
  { name: 'Zone C', supply: 35, demand: 30 },
  { name: 'Zone D', supply: 30, demand: 25 },
];

const NAV_ITEMS = [
  { id: 'overview', label: '1. Home & City Overview', icon: Home, presenter: 'Member 1' },
  { id: 'input-eq', label: '2. Input & Equation Builder', icon: Database, presenter: 'Member 2' },
  { id: 'solver-steps', label: '3. Numerical Solver & Steps', icon: Calculator, presenter: 'Member 3' },
  { id: 'supply-whatif', label: '4. Supply-Demand & What-If', icon: Droplets, presenter: 'Member 4' },
  { id: 'analytics-report', label: '5. Analytics & PDF Report', icon: BarChart3, presenter: 'Member 5' },
  { id: 'math-guide', label: '6. Conclusion & Team', icon: BookOpen, presenter: 'Member 6' },
];

export default function App() {
  const [page, setPage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [reservoirCapacity, setReservoirCapacity] = useState(250);
  const [zones, setZones] = useState<ZoneItem[]>(DEFAULT_ZONES);
  const [A, setA] = useState<number[][]>(DEFAULT_A);
  const [b, setB] = useState<number[]>(DEFAULT_B);
  const [variables, setVariables] = useState<string[]>(DEFAULT_VARS);
  const [presets, setPresets] = useState<SamplePreset[]>([]);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);

  const [method, setMethod] = useState<SolverMethod>('gaussian');
  const [tolerance, setTolerance] = useState(1e-6);
  const [maxIterations, setMaxIterations] = useState(100);
  const [solveResult, setSolveResult] = useState<SolveResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshScenarios = () => {
    fetchScenarios().then(setScenarios).catch(() => {});
  };

  useEffect(() => {
    fetchSamples().then((d) => d?.presets && setPresets(d.presets)).catch(() => {});
    refreshScenarios();
    // Pre-solve default 3x3 system so present values are immediately ready
    solveLinearSystem({ A: DEFAULT_A, b: DEFAULT_B, method: 'gaussian', tolerance: 1e-6, max_iterations: 100 })
      .then(setSolveResult)
      .catch(() => {});
  }, []);

  const handleChangeDimension = (newDim: number) => {
    setA(Array.from({ length: newDim }, (_, i) => Array.from({ length: newDim }, (_, j) => (i === j ? 1 : 0))));
    setB(Array.from({ length: newDim }, () => 10));
    setVariables(Array.from({ length: newDim }, (_, i) => `x${i + 1}`));
    setSolveResult(null);
  };

  const handleUpdateA = (i: number, j: number, val: string) => {
    setA(A.map((row, r) => (r === i ? row.map((c, col) => (col === j ? Number(val) : c)) : row)));
  };

  const handleUpdateB = (i: number, val: string) => {
    setB(b.map((v, idx) => (idx === i ? Number(val) : v)));
  };

  const handleLoadPreset = (id: string) => {
    const found = presets.find((p) => p.id === id);
    if (!found) return;
    setA(found.A);
    setB(found.b);
    setVariables(found.variables || found.A.map((_, i) => `x${i + 1}`));
    setSolveResult(null);
  };

  const handleReset = () => {
    setA(DEFAULT_A);
    setB(DEFAULT_B);
    setVariables(DEFAULT_VARS);
    setZones(DEFAULT_ZONES);
    setReservoirCapacity(250);
    setSolveResult(null);
    setError('');
  };

  const handleSolve = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await solveLinearSystem({ A, b, method, tolerance, max_iterations: maxIterations });
      setSolveResult(res);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveScenario = async () => {
    await saveScenario({
      name: `Simulation ${new Date().toLocaleTimeString()}`,
      A,
      b,
      variables,
      method,
      solution: solveResult?.solution ?? null,
      residual_norm: solveResult?.verification?.infinity_norm ?? null,
      reservoir_capacity: reservoirCapacity,
      zones,
    });
    refreshScenarios();
  };

  const handleLoadScenario = (s: SavedScenario) => {
    setA(s.A);
    setB(s.b);
    setVariables(s.variables);
    setMethod(s.method);
    setReservoirCapacity(s.reservoir_capacity);
    if (s.zones?.length) setZones(s.zones);
  };

  const handleDeleteScenario = async (id: number) => {
    await deleteScenario(id);
    refreshScenarios();
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === page);

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside className={`no-print fixed lg:sticky top-0 left-0 z-30 h-screen w-72 bg-gradient-to-b from-[#0a192f] to-[#0f294a] text-slate-200 flex flex-col transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-sky-600 flex items-center justify-center text-white shadow">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-white text-lg leading-tight">AquaFlow</div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider">6-Section Presentation</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 text-white border-l-4 border-cyan-400'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-200 shrink-0">
                  {item.presenter}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-slate-400">
          Linear Algebra (LG4) • Ax = b
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-1.5 rounded-lg border border-slate-200">
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-bold text-[#0a192f] text-base">{currentNav?.label}</h2>
          </div>
          <span className="text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
            {currentNav?.presenter} • Present Values Loaded
          </span>
        </header>

        <main className="p-6 max-w-7xl w-full mx-auto space-y-8">
          {page === 'overview' && (
            <>
              <HomePage />
              <NetworkMapPage variables={variables} solveResult={solveResult} zones={zones} />
            </>
          )}

          {page === 'input-eq' && (
            <>
              <WaterInputPage
                reservoirCapacity={reservoirCapacity}
                setReservoirCapacity={setReservoirCapacity}
                zones={zones}
                setZones={setZones}
                onLoadSample={handleReset}
                onReset={handleReset}
              />
              <EquationBuilderPage
                A={A}
                b={b}
                variables={variables}
                presets={presets}
                onChangeDimension={handleChangeDimension}
                onUpdateA={handleUpdateA}
                onUpdateB={handleUpdateB}
                onLoadPreset={handleLoadPreset}
                onReset={handleReset}
                onSolveNow={() => { setPage('solver-steps'); handleSolve(); }}
              />
            </>
          )}

          {page === 'solver-steps' && (
            <>
              <SolverPage
                method={method}
                setMethod={setMethod}
                tolerance={tolerance}
                setTolerance={setTolerance}
                maxIterations={maxIterations}
                setMaxIterations={setMaxIterations}
                onSolve={handleSolve}
                loading={loading}
                error={error}
                solveResult={solveResult}
                variables={variables}
              />
              <StepByStepPage A={A} b={b} variables={variables} solveResult={solveResult} onNavigate={() => setPage('solver-steps')} />
            </>
          )}

          {page === 'supply-whatif' && (
            <>
              <SupplyDemandPage zones={zones} />
              <WhatIfPage A={A} b={b} variables={variables} method={method} />
            </>
          )}

          {page === 'analytics-report' && (
            <>
              <DashboardPage
                reservoirCapacity={reservoirCapacity}
                zones={zones}
                A={A}
                variables={variables}
                method={method}
                solveResult={solveResult}
                scenarios={scenarios}
                onSaveScenario={handleSaveScenario}
                onLoadScenario={handleLoadScenario}
                onDeleteScenario={handleDeleteScenario}
                onNavigate={() => setPage('solver-steps')}
              />
              <AnalyticsPage solveResult={solveResult} variables={variables} zones={zones} />
              <ReportPage A={A} b={b} variables={variables} method={method} solveResult={solveResult} zones={zones} />
            </>
          )}

          {page === 'math-guide' && <ProjectInfoPage />}
        </main>
      </div>
    </div>
  );
}
