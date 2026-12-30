import { Calculator, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { SolveResult, SolverMethod } from '../types';

interface Props {
  method: SolverMethod;
  setMethod: (m: SolverMethod) => void;
  tolerance: number;
  setTolerance: (t: number) => void;
  maxIterations: number;
  setMaxIterations: (m: number) => void;
  onSolve: () => void;
  loading: boolean;
  error: string;
  solveResult: SolveResult | null;
  variables: string[];
}

export default function SolverPage({
  method,
  setMethod,
  tolerance,
  setTolerance,
  maxIterations,
  setMaxIterations,
  onSolve,
  loading,
  error,
  solveResult,
  variables,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-sky-600" /> Numerical Methods Solver
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Numerical Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as SolverMethod)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="gaussian">Gaussian Elimination (Partial Pivoting)</option>
              <option value="gauss_seidel">Gauss-Seidel Iterative Method</option>
              <option value="jacobi">Jacobi Iterative Method</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tolerance (ε)</label>
            <input
              type="number"
              step="any"
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Max Iterations</label>
            <input
              type="number"
              value={maxIterations}
              onChange={(e) => setMaxIterations(Number(e.target.value))}
              disabled={method === 'gaussian'}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />
          </div>
        </div>

        <button
          onClick={onSolve}
          disabled={loading}
          className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Solving...' : 'Run Numerical Solver'}
        </button>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <div className="mt-5 p-4 rounded-xl bg-sky-50/70 border border-sky-200">
          <div className="text-xs font-bold uppercase text-sky-800 mb-2">Concepts & Formulas Used (Presentation Reference)</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
            <div><strong>Linear System:</strong> <code>Ax = b</code> (Flow conservation at junctions)</div>
            <div><strong>Gaussian Elimination:</strong> Partial pivoting + forward elimination + back substitution</div>
            <div><strong>Gauss-Seidel:</strong> <code>xᵢ⁽ᵏ⁺¹⁾ = (bᵢ - Σⱼ&lt;ᵢ aᵢⱼxⱼ⁽ᵏ⁺¹⁾ - Σⱼ&gt;ᵢ aᵢⱼxⱼ⁽ᵏ⁾) / aᵢᵢ</code></div>
            <div><strong>Jacobi Method:</strong> <code>xᵢ⁽ᵏ⁺¹⁾ = (bᵢ - Σⱼ≠ᵢ aᵢⱼxⱼ⁽ᵏ⁾) / aᵢᵢ</code></div>
            <div><strong>Rank & Consistency:</strong> <code>rank(A) = rank([A|b]) = n</code> (Unique solution)</div>
            <div><strong>Residual Verification:</strong> <code>r = Ax - b</code>, <code>||r||∞ = max |rᵢ| ≤ ε</code></div>
          </div>
        </div>
      </div>

      {solveResult && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-[#0a192f] flex items-center gap-2">
              {solveResult.success ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
              {solveResult.method_name}
            </h4>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${solveResult.success ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
              {solveResult.analysis.solution_type.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <p className="text-sm text-slate-700">{solveResult.message}</p>

          <div className="flex flex-wrap gap-4 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
            <span><strong>Rank(A):</strong> {solveResult.analysis.rank_A}</span>
            <span><strong>Rank([A|b]):</strong> {solveResult.analysis.rank_augmented}</span>
            <span><strong>Det(A):</strong> {solveResult.analysis.determinant.toFixed(4)}</span>
            <span><strong>Duration:</strong> {solveResult.duration_ms ?? 0} ms</span>
            {solveResult.verification && (
              <span><strong>||Ax - b||∞:</strong> {solveResult.verification.infinity_norm.toExponential(3)}</span>
            )}
          </div>

          {solveResult.solution && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {solveResult.solution.map((val, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 bg-sky-50/50 p-3 text-center">
                  <div className="text-xs font-bold text-slate-500">{variables[idx] || `x${idx + 1}`}</div>
                  <div className="text-lg font-bold text-[#0a192f] font-mono">{val.toFixed(4)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
