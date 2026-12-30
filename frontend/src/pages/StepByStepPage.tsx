import { ListOrdered } from 'lucide-react';
import type { SolveResult } from '../types';

interface Props {
  A: number[][];
  b: number[];
  variables: string[];
  solveResult: SolveResult | null;
  onNavigate: (p: string) => void;
}

export default function StepByStepPage({ A, b, variables, solveResult, onNavigate }: Props) {
  if (!solveResult) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-[#0a192f] mb-2">Step-by-Step Mathematical Explanation</h3>
        <p className="text-sm text-slate-600 mb-4">Run the Numerical Solver first to generate full step-by-step row operations or iteration tables.</p>
        <button onClick={() => onNavigate('solver')} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          Go to Solver
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="font-bold text-[#0a192f] flex items-center gap-2">
          <ListOrdered className="w-5 h-5 text-sky-600" /> Step-by-Step Mathematical Explanation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h4 className="font-bold text-sm text-[#0a192f] mb-2">1. Original Equations</h4>
            <div className="font-mono text-xs space-y-1">
              {A.map((row, i) => (
                <div key={i}>
                  {row.map((c, j) => `${j > 0 ? (c >= 0 ? ' + ' : ' - ') : ''}${j > 0 ? Math.abs(c) : c}${variables[j] || `x${j + 1}`}`).join('')} = {b[i]}
                </div>
              ))}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h4 className="font-bold text-sm text-[#0a192f] mb-2">2. Verification (r = Ax - b)</h4>
            {solveResult.verification ? (
              <div className="font-mono text-xs space-y-1">
                <div>r = [{solveResult.verification.residual_vector.map((v) => v.toExponential(2)).join(', ')}]</div>
                <div>||r||∞ = {solveResult.verification.infinity_norm.toExponential(3)}</div>
                <div>Status: {solveResult.verification.within_tolerance ? 'Within Tolerance' : 'Exceeds Tolerance'}</div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">Not available (no unique solution).</div>
            )}
          </div>
        </div>

        {solveResult.steps && solveResult.steps.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-[#0a192f]">3. Row Operations & Intermediate Matrices</h4>
            {solveResult.steps.map((st, idx) => (
              <div key={idx} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <div className="text-xs font-bold text-sky-800 mb-1">Step {idx + 1}: {st.description}</div>
                <div className="font-mono text-xs space-y-0.5">
                  {st.matrix.map((r, rIdx) => (
                    <div key={rIdx}>[ {r.map((v) => v.toFixed(3)).join('  ')} ]</div>
                  ))}
                </div>
                {st.back_substitution_steps && (
                  <ul className="mt-2 font-mono text-xs text-emerald-800 list-disc pl-5">
                    {st.back_substitution_steps.map((bs, bIdx) => <li key={bIdx}>{bs}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {solveResult.iterations && solveResult.iterations.length > 0 && (
          <div>
            <h4 className="font-bold text-sm text-[#0a192f] mb-2">3. Iteration Table</h4>
            <div className="overflow-x-auto max-h-80 border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-2">Iter</th>
                    <th className="p-2">Approximation x</th>
                    <th className="p-2">Step Error</th>
                    <th className="p-2">Residual ||Ax-b||∞</th>
                  </tr>
                </thead>
                <tbody>
                  {solveResult.iterations.slice(0, 50).map((it) => (
                    <tr key={it.iteration} className="border-t border-slate-100">
                      <td className="p-2">{it.iteration}</td>
                      <td className="p-2 font-mono">[{it.x.map((v) => v.toFixed(4)).join(', ')}]</td>
                      <td className="p-2 font-mono">{it.step_error.toExponential(2)}</td>
                      <td className="p-2 font-mono">{it.residual_norm.toExponential(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
