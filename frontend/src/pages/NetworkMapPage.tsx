import { useState } from 'react';
import { Network, ZoomIn, ZoomOut, RotateCcw, Info } from 'lucide-react';
import type { SolveResult, ZoneItem } from '../types';

interface Props {
  variables: string[];
  solveResult: SolveResult | null;
  zones: ZoneItem[];
}

export default function NetworkMapPage({ variables, solveResult, zones }: Props) {
  const [zoom, setZoom] = useState(1);
  const [selectedInfo, setSelectedInfo] = useState<string>('Click any node or pipeline to inspect its mathematical model details.');

  const sol = solveResult?.success && solveResult.solution ? solveResult.solution : [55, 45, 35, 30];

  const getZoneStatus = (idx: number) => {
    const z = zones[idx];
    if (!z) return 'normal';
    if (z.supply < z.demand) return 'insufficient';
    if (z.supply > z.demand * 1.25) return 'overloaded';
    return 'normal';
  };

  const statusColor = (status: string) =>
    status === 'insufficient' ? '#dc2626' : status === 'overloaded' ? '#d97706' : '#0284c7';

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-sm text-sky-900 flex items-center gap-2">
        <Info className="w-4 h-4 text-sky-600 shrink-0" />
        <span>
          <strong>Mathematical Network Simulation:</strong> This interactive SVG diagram represents simplified flow
          conservation, not a real-time municipal GIS or live sensor connection.
        </span>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2">
            <Network className="w-5 h-5 text-sky-600" /> Interactive City Water Network Map
          </h3>
          <div className="flex items-center gap-2">
            <button onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Zoom In">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Zoom Out">
              <ZoomOut className="w-4 h-4" />
            </button>
            <button onClick={() => setZoom(1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Reset Zoom">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-auto border border-slate-200 rounded-xl bg-slate-50 p-3">
          <svg
            viewBox="0 0 760 320"
            className="w-full h-80 transition-transform duration-200"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          >
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>
            </defs>

            {/* Pipelines */}
            <line x1="100" y1="160" x2="210" y2="160" stroke="#0284c7" strokeWidth="6" markerEnd="url(#arrow)" className="cursor-pointer" onClick={() => setSelectedInfo('Main Trunk: Reservoir -> Water Treatment Plant')} />
            <line x1="310" y1="160" x2="420" y2="160" stroke="#0284c7" strokeWidth="5" markerEnd="url(#arrow)" className="cursor-pointer" onClick={() => setSelectedInfo(`Primary Pipe (${variables[0] || 'x'}): ${Number(sol[0] ?? 55).toFixed(2)} u/min`)} />
            <line x1="440" y1="160" x2="580" y2="60" stroke={statusColor(getZoneStatus(0))} strokeWidth="4" markerEnd="url(#arrow)" className="cursor-pointer" onClick={() => setSelectedInfo(`Pipe to Zone A (${variables[0] || 'x'}): ${Number(sol[0] ?? 55).toFixed(2)} u/min`)} />
            <line x1="440" y1="160" x2="580" y2="130" stroke={statusColor(getZoneStatus(1))} strokeWidth="4" markerEnd="url(#arrow)" className="cursor-pointer" onClick={() => setSelectedInfo(`Pipe to Zone B (${variables[1] || 'y'}): ${Number(sol[1] ?? 45).toFixed(2)} u/min`)} />
            <line x1="440" y1="160" x2="580" y2="205" stroke={statusColor(getZoneStatus(2))} strokeWidth="3.5" strokeDasharray="6 4" markerEnd="url(#arrow)" className="cursor-pointer" onClick={() => setSelectedInfo(`Pipe to Zone C (${variables[2] || 'z'}): ${Number(sol[2] ?? 35).toFixed(2)} u/min`)} />
            <line x1="440" y1="160" x2="580" y2="275" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4" markerEnd="url(#arrow)" className="cursor-pointer" onClick={() => setSelectedInfo('Secondary Pipe to Zone D')} />

            {/* Nodes */}
            <g className="cursor-pointer" onClick={() => setSelectedInfo('Main Water Reservoir: Primary source node.')}>
              <rect x="20" y="132" width="85" height="56" rx="10" fill="#0a192f" stroke="#38bdf8" strokeWidth="2.5" />
              <text x="62" y="157" textAnchor="middle" fill="white" fontSize="11" fontWeight="700">Reservoir</text>
              <text x="62" y="173" textAnchor="middle" fill="#bae6fd" fontSize="9">Source</text>
            </g>

            <g className="cursor-pointer" onClick={() => setSelectedInfo('Water Treatment Plant: Processes raw reservoir water.')}>
              <rect x="215" y="132" width="95" height="56" rx="10" fill="#0369a1" stroke="#38bdf8" strokeWidth="2.5" />
              <text x="262" y="157" textAnchor="middle" fill="white" fontSize="11" fontWeight="700">Treatment</text>
              <text x="262" y="173" textAnchor="middle" fill="#bae6fd" fontSize="9">Plant</text>
            </g>

            <g className="cursor-pointer" onClick={() => setSelectedInfo('Junction J1: Flow-conservation split point.')}>
              <circle cx="430" cy="160" r="22" fill="#0284c7" stroke="#e0f2fe" strokeWidth="3" />
              <text x="430" y="164" textAnchor="middle" fill="white" fontSize="12" fontWeight="700">J1</text>
            </g>

            {[
              { name: 'Zone A', y: 40, idx: 0 },
              { name: 'Zone B', y: 110, idx: 1 },
              { name: 'Zone C', y: 185, idx: 2 },
              { name: 'Zone D', y: 255, idx: 3 },
            ].map((z) => (
              <g key={z.name} className="cursor-pointer" onClick={() => setSelectedInfo(`${z.name}: Flow = ${Number(sol[z.idx] ?? 30).toFixed(2)} u/min`)}>
                <rect x="585" y={z.y} width="145" height="42" rx="8" fill="#0d9488" stroke="#99f6e4" strokeWidth="2" />
                <text x="657" y={z.y + 18} textAnchor="middle" fill="white" fontSize="11" fontWeight="700">{z.name}</text>
                <text x="657" y={z.y + 32} textAnchor="middle" fill="#ccfbf1" fontSize="9.5">
                  {variables[z.idx] || `x${z.idx + 1}`} = {Number(sol[z.idx] ?? 30).toFixed(2)} u/min
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap gap-4">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-sky-600 inline-block" /> Normal Flow</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-600 inline-block" /> Overloaded / High Surplus</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Insufficient Supply</span>
          </div>
          <div className="font-medium text-[#0a192f] bg-slate-100 px-3 py-1.5 rounded-lg">{selectedInfo}</div>
        </div>
      </div>
    </div>
  );
}
