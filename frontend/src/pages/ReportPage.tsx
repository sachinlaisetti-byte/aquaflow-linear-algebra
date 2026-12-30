import { Printer } from 'lucide-react';
import type { SolveResult, SolverMethod, ZoneItem } from '../types';

interface Props {
  A: number[][];
  b: number[];
  variables: string[];
  method: SolverMethod;
  solveResult: SolveResult | null;
  zones: ZoneItem[];
}

export default function ReportPage({ A, b, variables, method, solveResult, zones }: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-[#0a192f]">AquaFlow Engineering Report</h2>
          <p className="text-sm text-slate-500">
            Intelligent Water Distribution and Mathematical Optimization Using Numerical Methods • {new Date().toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print / Export PDF
        </button>
      </div>

      <div>
        <h4 className="font-bold text-sm text-[#0a192f] mb-1">1. Linear System (Ax = b)</h4>
        <div className="font-mono text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
          {A.map((r, i) => (
            <div key={i}>[{r.join(', ')}] · {variables[i] || `x${i + 1}`} = {b[i]}</div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-bold text-sm text-[#0a192f] mb-1">2. Numerical Method & Verification</h4>
        <p className="text-sm text-slate-700">
          Method: <strong>{method}</strong>
          {solveResult?.solution && (
            <> | Solution: [{solveResult.solution.map((v) => v.toFixed(4)).join(', ')}]</>
          )}
          {solveResult?.verification && (
            <> | ||Ax - b||∞ = {solveResult.verification.infinity_norm.toExponential(3)}</>
          )}
        </p>
      </div>

      <div>
        <h4 className="font-bold text-sm text-[#0a192f] mb-1">3. Residential Zone Summary</h4>
        <div className="text-xs text-slate-600">
          {zones.map((z) => `${z.name}: Supply ${z.supply} vs Demand ${z.demand} (Diff: ${z.supply - z.demand})`).join(' | ')}
        </div>
      </div>

      <div>
        <h4 className="font-bold text-sm text-[#0a192f] mb-1">4. Conclusion</h4>
        <p className="text-sm text-slate-600">
          This report verifies the simplified linear flow-conservation model using numerical linear algebra. All values
          are illustrative model units per minute.
        </p>
      </div>
    </div>
  );
}
