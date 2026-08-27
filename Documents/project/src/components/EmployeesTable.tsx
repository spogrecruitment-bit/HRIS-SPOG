import { Fragment, useState } from 'react';
import type { Employee, EmployeeStatus } from '@/types';
import {
  getMissingFields, displayName, initials,
  STATUS_KARYAWAN_LABELS, STATUS_KARYAWAN_STYLES,
} from '@/lib/employees';
import { AlertTriangle, ChevronRight, ChevronDown, Eye, Trash2, FileSpreadsheet, Download, Upload } from 'lucide-react';
import { exportEmployeesToExcel } from '@/lib/exportExcel';

interface Props {
  employees: Employee[];
  onViewEmployee: (emp: Employee) => void;
  onAddEmployee: () => void;
  onDeleteEmployee: (id: string) => void;
  onImport: () => void;
}

const STATUS_STYLES: Record<EmployeeStatus, { bg: string; text: string; label: string }> = {
  active: { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Aktif' },
  on_leave: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'Cuti' },
  inactive: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Nonaktif' },
};

export default function EmployeesTable({ employees, onViewEmployee, onAddEmployee, onDeleteEmployee, onImport }: Props) {
  const [filter, setFilter] = useState<'all' | 'incomplete'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const incompleteCount = employees.filter((e) => getMissingFields(e).length > 0).length;
  const filtered = filter === 'incomplete' ? employees.filter((e) => getMissingFields(e).length > 0) : employees;
  const sorted = [...filtered].sort((a, b) => displayName(a).localeCompare(displayName(b)));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Daftar Karyawan</h2>
          <p className="text-sm text-slate-500">{employees.length} total · {incompleteCount} data belum lengkap</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${filter === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilter('incomplete')}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${filter === 'incomplete' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              Belum Lengkap
            </button>
          </div>
          <button
            onClick={() => exportEmployeesToExcel(sorted)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            title="Export ke Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
          <button
            onClick={onImport}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            title="Import dari Excel"
          >
            <Upload className="w-4 h-4" />
            Import Excel
          </button>
          <button
            onClick={onAddEmployee}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg transition-colors"
          >
            + Tambah Karyawan
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Karyawan</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Estate</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Divisi</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Jabatan</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Data</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-sm">Tidak ada karyawan</td>
              </tr>
            )}
            {sorted.map((emp) => {
              const missing = getMissingFields(emp);
              const stKar = emp.status_karyawan ? STATUS_KARYAWAN_STYLES[emp.status_karyawan] : null;
              const stKarLabel = emp.status_karyawan ? STATUS_KARYAWAN_LABELS[emp.status_karyawan] : null;
              const expanded = expandedId === emp.id;
              return (
                <Fragment key={emp.id}>
                  <tr className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onViewEmployee(emp)}>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-600 flex-shrink-0">
                          {initials(emp)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{displayName(emp)}</p>
                          <p className="text-xs text-slate-400 truncate">{emp.nik || 'Tanpa NIK'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{emp.estate || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{emp.divisi || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{emp.jabatan || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3">
                      {stKar && stKarLabel ? (
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${stKar.bg} ${stKar.text}`}>{stKarLabel}</span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {missing.length > 0 ? (
                        <button onClick={() => setExpandedId(expanded ? null : emp.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full hover:bg-amber-100 transition-colors">
                          <AlertTriangle className="w-3 h-3" />
                          {missing.length} belum lengkap
                          {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Lengkap</span>
                      )}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => onViewEmployee(emp)} className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors" title="Lihat detail">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDeleteEmployee(emp.id)} className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-100 transition-colors" title="Hapus">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expanded && missing.length > 0 && (
                    <tr className="bg-amber-50/40">
                      <td colSpan={7} className="px-6 py-3">
                        <div className="flex flex-wrap gap-2">
                          <span className="text-xs font-medium text-slate-500 py-1">Field belum diisi:</span>
                          {missing.map((f) => (
                            <span key={f} className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded">{f}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
