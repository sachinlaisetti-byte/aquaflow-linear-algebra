import { useState } from 'react';
import { Sliders, ArrowRight } from 'lucide-react';
import { solveLinearSystem } from '../api';
import type { SolverMethod } from '../types';

interface Props {
  A: number[][];
  b: number[];
  variables: string[];
  method: SolverMethod;
}

export default function WhatIfPage({ A, b, variables, method }: Props) {
  const [deltaB0, setDeltaB0] = useState(20);
  const [beforeSol, setBeforeSol] = useState<number[] | null>(null);
  const [afterSol, setAfterSol] = useState<number[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const resBefore = await solveLinearSystem({ A, b, method, tolerance: 1e-6, max_iterations: 100 });
      const newB = b.map((v, i) => (i === 0 ? v + deltaB0 : v));
      const resAfter = await solveLinearSystem({ A, b: newB, method, tolerance: 1e-6, max_iterations: 100 });
      setBeforeSol(resBefore.solution);
      setAfterSol(resAfter.solution);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-3">
          <Sliders className="w-5 h-5 text-sky-600" /> Smart Scenario Simulator (What-If Analysis)
        </h3>
        <p className="text-sm text-slate-600 mb-4">
          Adjust the first constraint <code>b[0]</code> (e.g., simulating higher or lower reservoir/junction demand) and
          compare Before vs. After flow solutions. These are simulated scenarios.
        </p>

        <div className="flex flex-wrap items-center gap-4 mb-4">
          <label className="text-sm font-semibold">
            Change in b[0] (u/min):
            <input
              type="number"
              value={deltaB0}
              onChange={(e) => setDeltaB0(Number(e.target.value))}
              className="ml-2 w-24 rounded-lg border border-slate-300 px-2.5 py-1.5"
            />
          </label>
          <button onClick={handleSimulate} disabled={loading} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer">
            {loading ? 'Simulating...' : 'Compare Before & After'}
          </button>
        </div>

        {beforeSol && afterSol && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-2.5">Variable</th>
                  <th className="p-2.5">Before</th>
                  <th className="p-2.5">After</th>
                  <th className="p-2.5">Change (Δ)</th>
                </tr>
              </thead>
              <tbody>
                {beforeSol.map((v, i) => {
                  const diff = afterSol[i] - v;
                  return (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="p-2.5 font-mono font-bold">{variables[i] || `x${i + 1}`}</td>
                      <td className="p-2.5 font-mono">{v.toFixed(3)}</td>
                      <td className="p-2.5 font-mono">{afterSol[i].toFixed(3)}</td>
                      <td className="p-2.5 font-mono flex items-center gap-1">
                        <ArrowRight className="w-3.5 h-3.5 text-sky-600" />
                        {diff >= 0 ? `+${diff.toFixed(3)}` : diff.toFixed(3)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
