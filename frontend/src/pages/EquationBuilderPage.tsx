import { Play, RotateCcw, Sigma } from 'lucide-react';
import type { SamplePreset } from '../types';

interface Props {
  A: number[][];
  b: number[];
  variables: string[];
  presets: SamplePreset[];
  onChangeDimension: (n: number) => void;
  onUpdateA: (i: number, j: number, val: string) => void;
  onUpdateB: (i: number, val: string) => void;
  onLoadPreset: (id: string) => void;
  onReset: () => void;
  onSolveNow: () => void;
}

export default function EquationBuilderPage({
  A,
  b,
  variables,
  presets,
  onChangeDimension,
  onUpdateA,
  onUpdateB,
  onLoadPreset,
  onReset,
  onSolveNow,
}: Props) {
  const n = A.length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2">
            <Sigma className="w-5 h-5 text-sky-600" /> Linear Equation Builder (Ax = b)
          </h3>
          <div className="flex flex-wrap gap-2">
            <select
              value={n}
              onChange={(e) => onChangeDimension(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium"
            >
              {[2, 3, 4, 5, 6].map((dim) => (
                <option key={dim} value={dim}>{dim} × {dim} System</option>
              ))}
            </select>

            <select
              defaultValue=""
              onChange={(e) => e.target.value && onLoadPreset(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="" disabled>Load Preset...</option>
              {presets.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <button onClick={onReset} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold hover:bg-slate-50 cursor-pointer">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            <button onClick={onSolveNow} className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-sky-600 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer">
              <Play className="w-4 h-4" /> Solve Equations
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          Default sample: <code>x + y = 100</code>, <code>y + z = 80</code>, <code>x + z = 90</code> (expected: <code>x = 55, y = 45, z = 35</code>).
        </p>

        <div className="flex flex-wrap gap-6 items-start">
          <div>
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Coefficient Matrix A ({n}×{n})</div>
            <div className="inline-grid gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl" style={{ gridTemplateColumns: `repeat(${n}, auto)` }}>
              {A.map((row, i) =>
                row.map((val, j) => (
                  <input
                    key={`${i}-${j}`}
                    type="number"
                    step="any"
                    value={val}
                    onChange={(e) => onUpdateA(i, j, e.target.value)}
                    className="w-16 text-center rounded-md border border-slate-300 py-1.5 text-sm font-mono bg-white"
                  />
                ))
              )}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Unknown Vector x</div>
            <div className="inline-grid gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
              {variables.slice(0, n).map((v) => (
                <div key={v} className="w-12 text-center py-1.5 text-sm font-mono font-bold text-sky-700 bg-white rounded-md border border-slate-200">
                  {v}
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Constants Vector b</div>
            <div className="inline-grid gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
              {b.map((val, i) => (
                <input
                  key={i}
                  type="number"
                  step="any"
                  value={val}
                  onChange={(e) => onUpdateB(i, e.target.value)}
                  className="w-16 text-center rounded-md border border-slate-300 py-1.5 text-sm font-mono bg-white"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div className="text-xs font-bold uppercase text-slate-500 mb-2">Augmented Matrix [A | b]</div>
          <div className="font-mono text-sm space-y-1">
            {A.map((row, i) => (
              <div key={i}>[ {row.join('   ')}  |  {b[i]} ]</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
