import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line,
} from 'recharts';
import { Activity, Droplets, Gauge, Layers, Save, Trash2 } from 'lucide-react';
import type { SavedScenario, SolveResult, SolverMethod, ZoneItem } from '../types';

interface Props {
  reservoirCapacity: number;
  zones: ZoneItem[];
  A: number[][];
  variables: string[];
  method: SolverMethod;
  solveResult: SolveResult | null;
  scenarios: SavedScenario[];
  onSaveScenario: () => void;
  onLoadScenario: (s: SavedScenario) => void;
  onDeleteScenario: (id: number) => void;
  onNavigate: (page: string) => void;
}

export default function DashboardPage({
  reservoirCapacity,
  zones,
  A,
  variables,
  method,
  solveResult,
  scenarios,
  onSaveScenario,
  onLoadScenario,
  onDeleteScenario,
  onNavigate,
}: Props) {
  const totalDemand = zones.reduce((acc, z) => acc + Number(z.demand || 0), 0);
  const totalSupply = zones.reduce((acc, z) => acc + Number(z.supply || 0), 0);
  const netBalance = totalSupply - totalDemand;
  const n = A.length;
  const hasSolved = Boolean(solveResult?.success && solveResult?.solution);
  const flowValues = hasSolved ? solveResult!.solution! : [55, 45, 35].slice(0, n);

  const flowChartData = variables.slice(0, n).map((v, idx) => ({
    name: v,
    flow: Number((flowValues[idx] ?? 0).toFixed(2)),
  }));

  const iterData =
    solveResult?.iterations?.map((it) => ({
      iteration: it.iteration,
      residual: it.residual_norm,
    })) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-900">
        <div>
          <strong>Simulated Data Notice:</strong> Dashboard metrics reflect{' '}
          {hasSolved ? 'your latest solved simulation' : 'illustrative 3×3 demo values (x=55, y=45, z=35)'}.
        </div>
        <div className="flex gap-2">
          <button
            onClick={onSaveScenario}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Scenario to SQLite
          </button>
          <button
            onClick={() => onNavigate('solver')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            Open Solver
          </button>
        </div>
      </div>

      {/* 6 Big KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-sky-600 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Reservoir Water</div>
          <div className="text-2xl font-bold text-[#0a192f] mt-1">{reservoirCapacity.toFixed(1)} u/min</div>
          <div className="text-xs text-slate-500 mt-1">Simulated source capacity</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-cyan-600 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Residential Demand</div>
          <div className="text-2xl font-bold text-[#0a192f] mt-1">{totalDemand.toFixed(1)} u/min</div>
          <div className="text-xs text-slate-500 mt-1">Across {zones.length} connected zones</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-teal-600 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Calculated Supply</div>
          <div className="text-2xl font-bold text-[#0a192f] mt-1">{totalSupply.toFixed(1)} u/min</div>
          <div className="text-xs text-slate-500 mt-1">
            {netBalance >= 0 ? `Surplus: +${netBalance.toFixed(1)}` : `Shortage: ${netBalance.toFixed(1)}`} u/min
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-indigo-600 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Connected Zones</div>
          <div className="text-2xl font-bold text-[#0a192f] mt-1">{zones.length} Zones</div>
          <div className="text-xs text-slate-500 mt-1">{zones.map((z) => z.name).join(', ')}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-emerald-600 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pipeline Network Status</div>
          <div className="text-2xl font-bold text-[#0a192f] mt-1">
            {netBalance >= 0 ? 'Balanced' : 'Deficit Alert'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Method: {method === 'gaussian' ? 'Gaussian Elim.' : method === 'gauss_seidel' ? 'Gauss-Seidel' : 'Jacobi'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-amber-500 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Residual ||Ax - b||∞</div>
          <div className="text-2xl font-bold text-[#0a192f] mt-1">
            {solveResult?.verification ? solveResult.verification.infinity_norm.toExponential(2) : '0.00e+0'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {solveResult?.duration_ms ? `Solved in ${solveResult.duration_ms} ms` : 'Illustrative demo'}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-sky-600" /> Pipeline Flow Variables (u/min)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="flow" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-4">
            <Droplets className="w-5 h-5 text-teal-600" /> Supply vs. Demand by Zone
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zones}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="supply" fill="#0284c7" name="Supply" radius={[4, 4, 0, 0]} />
                <Bar dataKey="demand" fill="#0d9488" name="Demand" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {iterData.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-4">
            <Gauge className="w-5 h-5 text-cyan-600" /> Iterative Convergence Curve
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={iterData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="iteration" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="residual" stroke="#0284c7" strokeWidth={2} name="Residual ||Ax-b||∞" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* SQLite Simulation History */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-3">
          <Layers className="w-5 h-5 text-sky-600" /> Recent Simulation History (SQLite)
        </h3>
        {scenarios.length === 0 ? (
          <p className="text-sm text-slate-500">No saved scenarios yet. Click "Save Scenario to SQLite" above to store one.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-2.5">Scenario Name</th>
                  <th className="p-2.5">Method</th>
                  <th className="p-2.5">Solution</th>
                  <th className="p-2.5">Residual</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="p-2.5 font-semibold text-[#0a192f]">{s.name}</td>
                    <td className="p-2.5">{s.method}</td>
                    <td className="p-2.5 font-mono text-xs">
                      {s.solution ? `[${s.solution.map((v) => v.toFixed(2)).join(', ')}]` : 'N/A'}
                    </td>
                    <td className="p-2.5 font-mono text-xs">
                      {s.residual_norm !== null ? s.residual_norm.toExponential(2) : '—'}
                    </td>
                    <td className="p-2.5 flex gap-2">
                      <button
                        onClick={() => onLoadScenario(s)}
                        className="px-2.5 py-1 rounded bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => onDeleteScenario(s.id)}
                        className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
