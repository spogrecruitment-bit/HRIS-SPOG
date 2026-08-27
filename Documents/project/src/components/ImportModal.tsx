import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { ImportResult } from '@/lib/exportExcel';
import { X, CheckCircle2, AlertCircle, FileSpreadsheet, Download, Upload, Loader2 } from 'lucide-react';
import { downloadTemplate, parseImportFile } from '@/lib/exportExcel';

interface Props {
  existingNiks: string[];
  onClose: () => void;
  onImported: () => void;
}

type Phase = 'select' | 'review' | 'importing' | 'done';

export default function ImportModal({ existingNiks, onClose, onImported }: Props) {
  const [phase, setPhase] = useState<Phase>('select');
  const [result, setResult] = useState<ImportResult | null>(null);
  const [fileName, setFileName] = useState('');
  const [importedCount, setImportedCount] = useState(0);
  const [importError, setImportError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setPhase('select');
    try {
      const res = await parseImportFile(file, existingNiks);
      setResult(res);
      setPhase('review');
    } catch {
      setImportError('Gagal membaca file. Pastikan format file Excel valid.');
      setPhase('select');
    }
  }

  async function handleImport() {
    if (!result) return;
    setPhase('importing');
    setImportError(null);
    const validRows = result.rows.filter((r) => r.data !== null);
    let successCount = 0;
    for (const row of validRows) {
      const { error } = await supabase.from('employees').insert(row.data);
      if (!error) successCount++;
    }
    setImportedCount(successCount);
    setPhase('done');
  }

  function handleReset() {
    setPhase('select');
    setResult(null);
    setFileName('');
    setImportedCount(0);
    setImportError(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">Import Data Karyawan</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          {/* Phase: Select */}
          {phase === 'select' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-800">
                  Unduh template Excel, isi data karyawan sesuai kolom, lalu unggah kembali. NIK wajib diisi dan harus unik.
                </p>
              </div>
              <button
                onClick={downloadTemplate}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Template Excel
              </button>
              {importError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{importError}</div>
              )}
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-slate-400 transition-colors">
                <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm text-slate-600 mb-3">Pilih file Excel untuk diimpor</p>
                <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  Pilih File
                  <input type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={handleFileSelect} />
                </label>
                {fileName && <p className="text-xs text-slate-400 mt-2">{fileName}</p>}
              </div>
            </div>
          )}

          {/* Phase: Review */}
          {phase === 'review' && result && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-slate-900">{result.rows.length}</p>
                  <p className="text-xs text-slate-500">Total Baris</p>
                </div>
                <div className="bg-emerald-50 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-700">{result.validCount}</p>
                  <p className="text-xs text-emerald-600">Valid</p>
                </div>
                <div className="bg-red-50 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-red-700">{result.errorCount}</p>
                  <p className="text-xs text-red-600">Error</p>
                </div>
              </div>

              {result.errorCount > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                  Baris dengan error tidak akan diimpor. Perbaikan data pada file lalu unggah ulang untuk mengimpor baris yang gagal.
                </div>
              )}

              <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl">
                <table className="w-full">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Baris</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">NIK</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Nama</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.rows.map((r) => (
                      <tr key={r.rowNumber} className={r.errors.length > 0 ? 'bg-red-50/30' : ''}>
                        <td className="px-3 py-2 text-xs text-slate-400">{r.rowNumber}</td>
                        <td className="px-3 py-2 text-sm text-slate-700 font-mono">{r.nik || '-'}</td>
                        <td className="px-3 py-2 text-sm text-slate-700">{r.nama_lengkap || '-'}</td>
                        <td className="px-3 py-2">
                          {r.errors.length > 0 ? (
                            <div className="flex items-start gap-1">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                              <span className="text-xs text-red-600">{r.errors.join('; ')}</span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Siap import
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center">
                <button onClick={handleReset} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">
                  Ganti File
                </button>
                <div className="flex gap-2">
                  <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">Batal</button>
                  <button
                    onClick={handleImport}
                    disabled={result.validCount === 0}
                    className="px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg disabled:opacity-50 transition-colors"
                  >
                    Import {result.validCount} Karyawan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Phase: Importing */}
          {phase === 'importing' && (
            <div className="flex flex-col items-center py-12">
              <Loader2 className="w-8 h-8 text-slate-400 animate-spin mb-3" />
              <p className="text-sm text-slate-600">Mengimpor data karyawan...</p>
            </div>
          )}

          {/* Phase: Done */}
          {phase === 'done' && (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <p className="text-lg font-semibold text-slate-900">Import Selesai</p>
              <p className="text-sm text-slate-500 mt-1">{importedCount} karyawan berhasil diimpor</p>
              <button
                onClick={() => { onImported(); onClose(); }}
                className="mt-5 px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg transition-colors"
              >
                Selesai
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
