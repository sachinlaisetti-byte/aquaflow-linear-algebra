import { Cpu, Droplets, Network, ShieldCheck, BarChart3 } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-[#0a192f] via-[#0f294a] to-sky-700 p-8 text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/20 border border-cyan-400/30 px-3.5 py-1 text-xs font-semibold text-cyan-200">
            <Droplets className="w-4 h-4" />
            AquaFlow • Linear Algebra (LG4) Smart-City Platform
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Intelligent Water Distribution Management
          </h1>
          <p className="text-slate-200 text-base leading-relaxed">
            <strong>Official Title:</strong> Intelligent Water Distribution and Mathematical Optimization Using Numerical Methods.
            Model city pipeline flow-conservation relationships as <code className="bg-white/10 px-1.5 py-0.5 rounded">Ax = b</code>,
            solve with Gaussian Elimination, Gauss-Seidel, and Jacobi methods, and analyze residential zone supply vs. demand.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4">
          <svg viewBox="0 0 380 240" className="w-full h-auto" aria-label="City Pipeline Network Illustration">
            <rect x="12" y="20" width="84" height="46" rx="8" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
            <text x="54" y="41" textAnchor="middle" fill="white" fontSize="11" fontWeight="700">Reservoir</text>
            <text x="54" y="55" textAnchor="middle" fill="#bae6fd" fontSize="9">250 u/min</text>

            <rect x="12" y="102" width="84" height="44" rx="8" fill="#0369a1" stroke="#38bdf8" strokeWidth="2" />
            <text x="54" y="122" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">Treatment</text>
            <text x="54" y="135" textAnchor="middle" fill="#bae6fd" fontSize="9">Plant</text>

            <line x1="54" y1="66" x2="54" y2="102" stroke="#38bdf8" strokeWidth="4" />
            <line x1="96" y1="124" x2="178" y2="124" stroke="#22d3ee" strokeWidth="5" />
            <line x1="178" y1="124" x2="275" y2="52" stroke="#22d3ee" strokeWidth="3.5" />
            <line x1="178" y1="124" x2="275" y2="124" stroke="#2dd4bf" strokeWidth="3.5" />
            <line x1="178" y1="124" x2="275" y2="194" stroke="#2dd4bf" strokeWidth="3.5" />

            <circle cx="178" cy="124" r="15" fill="#0a192f" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="178" y="128" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">J1</text>

            <rect x="275" y="32" width="90" height="40" rx="8" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
            <text x="320" y="50" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">Zone A</text>
            <text x="320" y="63" textAnchor="middle" fill="#ccfbf1" fontSize="9">x = 55 u/min</text>

            <rect x="275" y="104" width="90" height="40" rx="8" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
            <text x="320" y="122" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">Zone B</text>
            <text x="320" y="135" textAnchor="middle" fill="#ccfbf1" fontSize="9">y = 45 u/min</text>

            <rect x="275" y="174" width="90" height="40" rx="8" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
            <text x="320" y="192" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">Zone C</text>
            <text x="320" y="205" textAnchor="middle" fill="#ccfbf1" fontSize="9">z = 35 u/min</text>
          </svg>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#0a192f] font-bold mb-2">
            <Cpu className="w-5 h-5 text-sky-600" /> Why Linear Algebra?
          </div>
          <p className="text-sm text-slate-600">
            Flow conservation at pipeline junctions forms linear equations <code className="text-sky-700 font-semibold">Ax = b</code>.
            Solving them reveals unknown pipe flow rates and detects inconsistent or singular network designs.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#0a192f] font-bold mb-2">
            <Network className="w-5 h-5 text-teal-600" /> Interactive Network & What-If
          </div>
          <p className="text-sm text-slate-600">
            Visualize reservoirs, treatment plants, junctions, and residential zones A–D, and test What-If scenarios
            when demand or reservoir capacity changes.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#0a192f] font-bold mb-2">
            <BarChart3 className="w-5 h-5 text-cyan-600" /> Full Verification & Reports
          </div>
          <p className="text-sm text-slate-600">
            Verify every answer using <code className="text-sky-700 font-semibold">r = Ax - b</code> and{' '}
            <code className="text-sky-700 font-semibold">||r||∞</code>, save scenarios to SQLite, and export printable PDF reports.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 text-sm text-sky-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div>
          <strong>Educational Mathematical Simulation:</strong> AquaFlow demonstrates simplified linear flow-conservation
          relationships using illustrative model flow units per minute. Real-world hydraulic engineering also requires
          pressure/head, pipe diameter, elevation, friction losses, pumps, and nonlinear equations.
        </div>
      </div>
    </div>
  );
}
