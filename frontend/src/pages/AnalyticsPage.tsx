import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { SolveResult, ZoneItem } from '../types';

interface Props {
  solveResult: SolveResult | null;
  variables: string[];
  zones: ZoneItem[];
}

const COLORS = ['#0284c7', '#06b6d4', '#0d9488', '#0369a1', '#0f766e', '#38bdf8'];

export default function AnalyticsPage({ solveResult, variables, zones }: Props) {
  const sol = solveResult?.solution || [55, 45, 35];
  const barData = sol.map((v, i) => ({ name: variables[i] || `x${i + 1}`, value: Number(v.toFixed(3)) }));
  const iterData = solveResult?.iterations?.map((it) => ({ iteration: it.iteration, residual: it.residual_norm })) || [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-sky-600" /> Interactive Results & Analytics
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64">
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Flow Variables (Bar Chart)</div>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="h-64">
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Zone Demand Share (Pie Chart)</div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={zones} dataKey="demand" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {zones.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="h-64">
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Supply vs Demand Comparison</div>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zones}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="supply" fill="#0284c7" />
                <Bar dataKey="demand" fill="#0d9488" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="h-64">
            <div className="text-xs font-bold uppercase text-slate-500 mb-2">Iterative Convergence (Line Chart)</div>
            {iterData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={iterData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="iteration" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="residual" stroke="#0284c7" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                Run Gauss-Seidel or Jacobi to view convergence curve.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
