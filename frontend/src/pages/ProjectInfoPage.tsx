import { CheckCircle2, Globe, Rocket, Users, Award, ShieldAlert } from 'lucide-react';

const TEAM_SUMMARY = [
  ['Member 1 — Home & City Overview', 'Explains the smart-city water distribution problem and the interactive network map (Reservoir to Zones A–D).'],
  ['Member 2 — Input & Equation Builder', 'Enters reservoir/zone demands and converts flow-conservation rules into matrix form Ax = b.'],
  ['Member 3 — Numerical Solver & Steps', 'Runs Gaussian Elimination, Gauss-Seidel, and Jacobi, explaining rank, pivoting, and step-by-step math.'],
  ['Member 4 — Supply-Demand & What-If', 'Compares calculated supply vs. demand (% satisfied, surplus/shortage) and tests What-If scenarios.'],
  ['Member 5 — Analytics & PDF Report', 'Presents dashboard KPIs, Bar/Pie/Line charts, SQLite scenario history, and printable PDF reports.'],
  ['Member 6 — Conclusion & Future Scope', 'Summarizes Linear Algebra concepts used, real-world utility applications, limitations, and future scope.'],
];

const CONCEPTS = [
  ['System of Linear Equations (Ax = b)', 'Models flow conservation at each pipeline junction where inflow equals outflow.'],
  ['Augmented Matrix [A | b]', 'Combines coefficient matrix A and constants vector b for systematic row reduction.'],
  ['Gaussian Elimination & Partial Pivoting', 'Swaps rows to avoid division by small pivots, forms an upper-triangular matrix, and solves via back substitution.'],
  ['Gauss-Seidel & Jacobi Methods', 'Iterative solvers that approximate x⁽ᵏ⁺¹⁾ until ||x⁽ᵏ⁺¹⁾ - x⁽ᵏ⁾||∞ < ε (ideal for diagonally dominant systems).'],
  ['Matrix Rank & Consistency', 'Compares rank(A) vs. rank([A|b]) to classify unique, infinitely many, or no-solution systems.'],
  ['Residual Verification (r = Ax - b)', 'Computes infinity norm ||r||∞ = max |rᵢ| to prove the numerical solution satisfies the equations within tolerance.'],
];

const APPLICATIONS = [
  ['Municipal Water Utilities', 'Helps planners balance reservoir supply against residential zone demands and spot potential shortages early.'],
  ['Smart City Infrastructure', 'Provides a mathematical foundation for digital twins, scenario testing, and capacity planning.'],
  ['Other Flow Networks', 'The same Ax = b flow-conservation model applies to electrical circuits (Kirchhoff’s laws), traffic flow, and gas pipelines.'],
  ['Engineering Education', 'Serves as an interactive classroom tool for demonstrating direct vs. iterative numerical methods.'],
];

export default function ProjectInfoPage() {
  return (
    <div className="space-y-6">
      {/* 1. 6-Member 1-Line Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-[#0a192f] text-lg flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-teal-600" /> Overall 6-Member Contribution Summary (1-Line Each)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {TEAM_SUMMARY.map(([role, desc]) => (
            <div key={role} className="p-4 rounded-xl bg-teal-50/70 border border-teal-200">
              <div className="font-bold text-xs text-teal-900 mb-1">{role}</div>
              <div className="text-xs text-teal-800 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Concepts Used */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-[#0a192f] text-lg flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-5 h-5 text-sky-600" /> Linear Algebra Concepts Used in AquaFlow
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONCEPTS.map(([title, desc]) => (
            <div key={title} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-sm text-[#0a192f] mb-1">{title}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Real-World Applications */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-[#0a192f] text-lg flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-teal-600" /> Real-World Applications
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {APPLICATIONS.map(([title, desc]) => (
            <div key={title} className="p-4 rounded-xl bg-sky-50/50 border border-sky-200">
              <div className="font-bold text-sm text-[#0a192f] mb-1">{title}</div>
              <p className="text-xs text-slate-700 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Advantages, Limitations & Future Scope */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
          <h4 className="font-bold text-[#0a192f] flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" /> Key Advantages
          </h4>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li>Transparent step-by-step row operations and iteration logs.</li>
            <li>Automatic rank & consistency detection (no fabricated answers).</li>
            <li>SQLite persistence for saving and comparing scenarios.</li>
            <li>Instant printable PDF engineering reports.</li>
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
          <h4 className="font-bold text-[#0a192f] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600" /> Engineering Limitations
          </h4>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li>Educational linear flow-conservation model only.</li>
            <li>Does not model hydraulic pressure/head, pipe diameter, elevation, friction losses, or pumps.</li>
            <li>Uses illustrative model units/min, not live municipal sensors.</li>
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
          <h4 className="font-bold text-[#0a192f] flex items-center gap-2">
            <Rocket className="w-5 h-5 text-cyan-600" /> Future Scope
          </h4>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li>Integrate nonlinear Hardy-Cross and Newton-Raphson hydraulic solvers.</li>
            <li>Support larger sparse city networks (100+ nodes).</li>
            <li>Add GIS map overlays and real-time IoT flow-meter telemetry.</li>
          </ul>
        </div>
      </div>

      {/* 5. Conclusion */}
      <div className="bg-gradient-to-r from-[#0a192f] to-sky-800 text-white rounded-xl p-6 shadow-sm">
        <h4 className="font-bold text-lg mb-2">Conclusion</h4>
        <p className="text-sm text-slate-200 leading-relaxed">
          AquaFlow successfully bridges theoretical Linear Algebra and practical smart-city engineering. By formulating
          pipeline flow relationships as <code>Ax = b</code>, solving them with Gaussian Elimination, Gauss-Seidel, and
          Jacobi methods, and verifying accuracy with <code>||Ax - b||∞</code>, the platform provides an intuitive,
          verifiable, and presentation-ready tool for analyzing water distribution networks.
        </p>
      </div>
    </div>
  );
}
