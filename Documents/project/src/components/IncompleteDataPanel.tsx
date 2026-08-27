import type { Employee } from '@/types';
import { getMissingFields, displayName, initials } from '@/lib/employees';
import { AlertTriangle, ChevronRight } from 'lucide-react';

interface Props {
  employees: Employee[];
  onSelectEmployee: (id: string) => void;
}

export default function IncompleteDataPanel({ employees, onSelectEmployee }: Props) {
  const incomplete = employees
    .map((e) => ({ emp: e, missing: getMissingFields(e) }))
    .filter((x) => x.missing.length > 0)
    .sort((a, b) => b.missing.length - a.missing.length);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Data Belum Lengkap</h2>
            <p className="text-sm text-slate-500">{incomplete.length} karyawan perlu dilengkapi</p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
        {incomplete.length === 0 && (
          <div className="px-6 py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-2">
              <span className="text-emerald-600 text-xl">✓</span>
            </div>
            <p className="text-sm text-slate-500">Semua data karyawan sudah lengkap</p>
          </div>
        )}
        {incomplete.map(({ emp, missing }) => (
          <button
            key={emp.id}
            onClick={() => onSelectEmployee(emp.id)}
            className="w-full flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors text-left group"
          >
            <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-600 flex-shrink-0">
              {initials(emp)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{displayName(emp)}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {missing.slice(0, 4).map((f) => (
                  <span key={f} className="text-xs text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">{f}</span>
                ))}
                {missing.length > 4 && (
                  <span className="text-xs text-slate-400 px-1.5 py-0.5">+{missing.length - 4} lainnya</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">{missing.length}</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
