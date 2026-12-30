import { useEffect, useState } from 'react';
import { Sparkles, ChevronLeft, ChevronRight, RotateCcw, Play, Pause, CheckCircle2 } from 'lucide-react';
import type { SolveResult } from '../types';

interface Props {
  onAutoFillAndSolve: () => Promise<void>;
  onNavigate: (page: string) => void;
  solveResult: SolveResult | null;
}

const DEMO_STEPS = [
  {
    title: 'Step 1: Introduce the Water Distribution Problem',
    desc: 'Cities distribute water from reservoirs through treatment plants and junctions to residential zones. We model simplified flow conservation.',
    page: 'home',
    synthetic: 'Reservoir: 250 u/min | Connected Zones: A, B, C, D',
  },
  {
    title: 'Step 2: Load a Sample City Network',
    desc: 'AI loads the conceptual city network with Reservoir -> Treatment Plant -> Junction J1 -> Residential Zones A–D.',
    page: 'network',
    synthetic: 'Nodes: 7 | Primary & Secondary Pipelines: 6',
  },
  {
    title: 'Step 3: Enter Water Availability & Demand',
    desc: 'AI fills synthetic present values: Reservoir = 250 u/min, Zone A = 50, Zone B = 48, Zone C = 30, Zone D = 25 u/min.',
    page: 'water-input',
    synthetic: 'Total Demand: 153 u/min | Total Supply: 165 u/min',
  },
  {
    title: 'Step 4: Generate Linear Equations',
    desc: 'AI formulates the 3×3 flow-conservation equations: x + y = 100, y + z = 80, x + z = 90.',
    page: 'equations',
    synthetic: 'x + y = 100 | y + z = 80 | x + z = 90',
  },
  {
    title: 'Step 5: Display the Coefficient Matrix',
    desc: 'AI converts equations into Ax = b with A = [[1,1,0],[0,1,1],[1,0,1]] and b = [100, 80, 90].',
    page: 'equations',
    synthetic: 'Rank(A) = 3 | Rank([A|b]) = 3 | Unique Solution',
  },
  {
    title: 'Step 6: Solve Using Gaussian Elimination',
    desc: 'AI executes Gaussian Elimination with partial pivoting and back substitution on the Flask + NumPy backend.',
    page: 'solver',
    synthetic: 'Solved: x = 55.00, y = 45.00, z = 35.00 u/min',
  },
  {
    title: 'Step 7: Compare with Iterative Methods',
    desc: 'AI demonstrates step-by-step row operations and how Gauss-Seidel / Jacobi iterate toward the solution.',
    page: 'steps',
    synthetic: 'Direct Method: 0 iterations | Exact Echelon Form',
  },
  {
    title: 'Step 8: Verify the Results',
    desc: 'AI computes residual vector r = Ax - b = [0, 0, 0] and infinity norm ||r||∞ = 0.00e+0.',
    page: 'analytics',
    synthetic: '55+45=100 ✓ | 45+35=80 ✓ | 55+35=90 ✓',
  },
  {
    title: 'Step 9: Display Supply-Demand Analysis',
    desc: 'AI compares calculated supply against residential demand: Zone A (+5), Zone B (-3 shortage), Zone C (+5), Zone D (+5).',
    page: 'supply-demand',
    synthetic: 'Overall Surplus: +12.0 u/min (107.8% satisfied)',
  },
  {
    title: 'Step 10: Generate the Final Report',
    desc: 'AI prepares the complete, printable PDF engineering report with equations, matrix, solution, and conclusion.',
    page: 'report',
    synthetic: 'Report Ready for Print / PDF Export',
  },
];

export default function DemoModePage({ onAutoFillAndSolve, onNavigate, solveResult }: Props) {
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [running, setRunning] = useState(false);

  const current = DEMO_STEPS[stepIdx];

  const startAutonomousDemo = async () => {
    setRunning(true);
    setStepIdx(0);
    try {
      await onAutoFillAndSolve();
      setAutoPlay(true);
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= DEMO_STEPS.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [autoPlay]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-[#0a192f] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-600" /> AI Autonomous Demonstration Mode
        </h3>
        <div className="flex gap-2">
          <button
            onClick={startAutonomousDemo}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 cursor-pointer"
          >
            <Play className="w-4 h-4" /> {running ? 'Starting...' : 'Start Autonomous AI Demo'}
          </button>
          {autoPlay && (
            <button
              onClick={() => setAutoPlay(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-600 cursor-pointer"
            >
              <Pause className="w-4 h-4" /> Pause
            </button>
          )}
        </div>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2.5">
        <div
          className="bg-gradient-to-r from-sky-600 to-teal-500 h-2.5 rounded-full transition-all duration-300"
          style={{ width: `${((stepIdx + 1) / DEMO_STEPS.length) * 100}%` }}
        />
      </div>

      <div className="p-5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-sky-700">
            Step {stepIdx + 1} of {DEMO_STEPS.length} {autoPlay && '• AI Auto-Playing...'}
          </span>
          {solveResult?.success && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Backend Solved (x=55, y=45, z=35)
            </span>
          )}
        </div>
        <h4 className="text-lg font-bold text-[#0a192f]">{current.title}</h4>
        <p className="text-sm text-slate-700">{current.desc}</p>
        <div className="font-mono text-xs bg-white border border-sky-200 rounded-lg px-3 py-2 text-[#0a192f]">
          <strong>Synthetic Present Values:</strong> {current.synthetic}
        </div>
        <button
          onClick={() => onNavigate(current.page)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-sky-300 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
        >
          Open Corresponding Page
        </button>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => { setAutoPlay(false); setStepIdx((i) => Math.max(0, i - 1)); }}
          disabled={stepIdx === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>
        <button
          onClick={() => { setAutoPlay(false); setStepIdx(0); }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Restart
        </button>
        <button
          onClick={() => { setAutoPlay(false); setStepIdx((i) => Math.min(DEMO_STEPS.length - 1, i + 1)); }}
          disabled={stepIdx === DEMO_STEPS.length - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
