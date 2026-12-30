import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Droplets } from 'lucide-react';
import { analyzeSupplyDemand } from '../api';
import type { ZoneItem } from '../types';

interface Props {
  zones: ZoneItem[];
}

export default function SupplyDemandPage({ zones }: Props) {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await analyzeSupplyDemand(zones);
      setResult(res);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2">
            <Droplets className="w-5 h-5 text-sky-600" /> Water Supply & Demand Analysis
          </h3>
          <button onClick={handleRun} disabled={loading} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer">
            {loading ? 'Analyzing...' : 'Run Supply-Demand Analysis'}
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          Uses <code>Water Difference = Supply - Demand</code> and <code>Percentage Satisfied = (Supply / Demand) × 100</code>.
          Mathematically solved flows are illustrative model values, not automatically physically feasible hydraulic designs.
        </p>

        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm mb-4">{error}</div>}

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-2.5">Zone</th>
                    <th className="p-2.5">Supply</th>
                    <th className="p-2.5">Demand</th>
                    <th className="p-2.5">Difference</th>
                    <th className="p-2.5">% Satisfied</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.zones.map((z: any, i: number) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="p-2.5 font-semibold">{z.name}</td>
                      <td className="p-2.5 font-mono">{z.supply.toFixed(1)}</td>
                      <td className="p-2.5 font-mono">{z.demand.toFixed(1)}</td>
                      <td className="p-2.5 font-mono">{z.surplus >= 0 ? `+${z.surplus.toFixed(1)}` : z.surplus.toFixed(1)}</td>
                      <td className="p-2.5 font-mono">{z.percentage_satisfied !== null ? `${z.percentage_satisfied.toFixed(1)}%` : 'N/A'}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${z.status === 'Surplus' ? 'bg-emerald-100 text-emerald-800' : z.status === 'Shortage' ? 'bg-red-100 text-red-800' : 'bg-sky-100 text-sky-800'}`}>
                          {z.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.zones}>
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
        )}
      </div>
    </div>
  );
}
