import { Plus, Trash2, RotateCcw, Database } from 'lucide-react';
import type { ZoneItem } from '../types';

interface Props {
  reservoirCapacity: number;
  setReservoirCapacity: (v: number) => void;
  zones: ZoneItem[];
  setZones: (z: ZoneItem[]) => void;
  onLoadSample: () => void;
  onReset: () => void;
}

export default function WaterInputPage({
  reservoirCapacity,
  setReservoirCapacity,
  zones,
  setZones,
  onLoadSample,
  onReset,
}: Props) {
  const updateZone = (idx: number, field: keyof ZoneItem, value: string) => {
    setZones(
      zones.map((z, i) =>
        i === idx ? { ...z, [field]: field === 'name' ? value : Math.max(0, Number(value)) } : z
      )
    );
  };

  const addZone = () => {
    const letter = String.fromCharCode(65 + zones.length);
    setZones([...zones, { name: `Zone ${letter}`, supply: 40, demand: 40 }]);
  };

  const deleteZone = (idx: number) => {
    if (zones.length <= 1) return;
    setZones(zones.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-[#0a192f] flex items-center gap-2">
            <Database className="w-5 h-5 text-sky-600" /> Water Availability & Residential Demand Input
          </h3>
          <div className="flex gap-2">
            <button onClick={onLoadSample} className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-sm font-semibold hover:bg-sky-100 cursor-pointer">
              Load Sample Scenario
            </button>
            <button onClick={onReset} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold hover:bg-slate-50 cursor-pointer">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>

        <div className="mb-6 max-w-sm">
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Reservoir Water Availability (units/min)
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={reservoirCapacity}
            onChange={(e) => setReservoirCapacity(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-[#0a192f]">Residential Zones</h4>
          <button onClick={addZone} className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 cursor-pointer">
            <Plus className="w-4 h-4" /> Add Residential Zone
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-2.5">Area Name</th>
                <th className="p-2.5">Calculated / Expected Supply (u/min)</th>
                <th className="p-2.5">Water Requirement / Demand (u/min)</th>
                <th className="p-2.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {zones.map((z, idx) => (
                <tr key={idx} className="border-t border-slate-100">
                  <td className="p-2.5">
                    <input
                      value={z.name}
                      onChange={(e) => updateZone(idx, 'name', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 w-full"
                    />
                  </td>
                  <td className="p-2.5">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={z.supply}
                      onChange={(e) => updateZone(idx, 'supply', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 w-32"
                    />
                  </td>
                  <td className="p-2.5">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={z.demand}
                      onChange={(e) => updateZone(idx, 'demand', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 w-32"
                    />
                  </td>
                  <td className="p-2.5">
                    <button
                      onClick={() => deleteZone(idx)}
                      disabled={zones.length <= 1}
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
