import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Employee, EmployeeTraining, EmployeeDocument, JenisDokumen, TrainingInsert } from '@/types';
import {
  FIELD_LABELS, STATUS_KARYAWAN_LABELS, STATUS_KARYAWAN_STYLES,
  JENIS_KELAMIN_LABELS, STATUS_PERKAWINAN_LABELS, LEVEL_JABATAN_LABELS,
  JENIS_DOKUMEN_LABELS, displayName, initials, getMissingFields,
} from '@/lib/employees';
import {
  X, Edit2, GraduationCap, FileText, Plus, Trash2, Upload, AlertTriangle, Check, UserCog, TrendingUp,
} from 'lucide-react';

interface Props {
  employee: Employee;
  onClose: () => void;
  onEdit: (emp: Employee) => void;
  onDataChange: () => void;
}

type Tab = 'profile' | 'training' | 'documents';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

function formatDate(d: string | null): string {
  if (!d) return '-';
  return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function detailRow(label: string, value: string | number | null | undefined): React.ReactNode {
  const display = value === null || value === undefined || value === '' ? '-' : String(value);
  const isEmpty = value === null || value === undefined || value === '';
  return (
    <div className="flex flex-col py-2 border-b border-slate-50 last:border-0">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <span className={`text-sm mt-0.5 ${isEmpty ? 'text-slate-300' : 'text-slate-800'}`}>{display}</span>
    </div>
  );
}

export default function EmployeeDetailDrawer({ employee, onClose, onEdit, onDataChange }: Props) {
  const [tab, setTab] = useState<Tab>('profile');
  const [training, setTraining] = useState<EmployeeTraining[]>([]);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [showTrainingForm, setShowTrainingForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadType, setUploadType] = useState<JenisDokumen>('ktp');

  const fetchData = useCallback(async () => {
    const [tRes, dRes] = await Promise.all([
      supabase.from('employee_training').select('*').eq('employee_id', employee.id).order('tanggal_mulai', { ascending: false }),
      supabase.from('employee_documents').select('*').eq('employee_id', employee.id).order('created_at', { ascending: false }),
    ]);
    setTraining(tRes.data ?? []);
    setDocuments(dRes.data ?? []);
  }, [employee.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const missing = getMissingFields(employee);
  const stKar = employee.status_karyawan ? STATUS_KARYAWAN_STYLES[employee.status_karyawan] : null;
  const stKarLabel = employee.status_karyawan ? STATUS_KARYAWAN_LABELS[employee.status_karyawan] : '-';

  async function addTraining(data: TrainingInsert) {
    await supabase.from('employee_training').insert(data);
    setShowTrainingForm(false);
    fetchData();
  }

  async function removeTraining(id: string) {
    await supabase.from('employee_training').delete().eq('id', id);
    fetchData();
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const filePath = `${employee.id}/${uploadType}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('employee-documents')
      .upload(filePath, file, { upsert: true });
    if (upErr) {
      setUploading(false);
      return;
    }
    await supabase.from('employee_documents').insert({
      employee_id: employee.id,
      jenis_dokumen: uploadType,
      file_path: filePath,
      file_name: file.name,
      file_size: file.size,
    });
    setUploading(false);
    fetchData();
  }

  async function removeDocument(doc: EmployeeDocument) {
    await supabase.storage.from('employee-documents').remove([doc.file_path]);
    await supabase.from('employee_documents').delete().eq('id', doc.id);
    fetchData();
  }

  function docUrl(path: string): string {
    return `${SUPABASE_URL}/storage/v1/object/public/employee-documents/${path}`;
  }

  const tabBtn = (t: Tab, label: string, icon: React.ReactNode) => (
    <button
      onClick={() => setTab(t)}
      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
        tab === t ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
      <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center text-lg font-bold text-slate-700 flex-shrink-0">
                {initials(employee)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{displayName(employee)}</h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {employee.nik && <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">NIK: {employee.nik}</span>}
                  {stKar && <span className={`text-xs font-medium px-2 py-0.5 rounded ${stKar.bg} ${stKar.text}`}>{stKarLabel}</span>}
                  {employee.flag_acting && (
                    <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-flex items-center gap-1">
                      <UserCog className="w-3 h-3" /> Acting
                    </span>
                  )}
                  {employee.flag_mop && (
                    <span className="text-xs font-medium text-purple-700 bg-purple-50 px-2 py-0.5 rounded inline-flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> MOP{employee.tahap_mop ? ` · ${employee.tahap_mop}` : ''}
                    </span>
                  )}
                  {missing.length > 0 && (
                    <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />{missing.length} belum lengkap
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-1 mt-4 -mb-5">
            {tabBtn('profile', 'Profil', <Edit2 className="w-4 h-4" />)}
            {tabBtn('training', 'Training', <GraduationCap className="w-4 h-4" />)}
            {tabBtn('documents', 'Dokumen', <FileText className="w-4 h-4" />)}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-6 py-5">
          {tab === 'profile' && (
            <div>
              <div className="flex justify-end mb-3">
                <button onClick={() => onEdit(employee)} className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
              </div>
              <div className="grid grid-cols-2 gap-x-6">
                {detailRow(FIELD_LABELS.nik, employee.nik)}
                {detailRow(FIELD_LABELS.perusahaan, employee.perusahaan)}
                {detailRow(FIELD_LABELS.estate, employee.estate)}
                {detailRow(FIELD_LABELS.divisi, employee.divisi)}
                {detailRow(FIELD_LABELS.jabatan, employee.jabatan)}
                {detailRow(FIELD_LABELS.level_jabatan, employee.level_jabatan ? LEVEL_JABATAN_LABELS[employee.level_jabatan] : null)}
                {detailRow(FIELD_LABELS.status_karyawan, stKarLabel !== '-' ? stKarLabel : null)}
                {detailRow(FIELD_LABELS.atasan_langsung, employee.atasan_langsung)}
                {detailRow(FIELD_LABELS.nik_atasan_langsung, employee.nik_atasan_langsung)}
                {detailRow(FIELD_LABELS.hire_date, formatDate(employee.hire_date))}
                {detailRow(FIELD_LABELS.tanggal_lahir, formatDate(employee.tanggal_lahir))}
                {detailRow(FIELD_LABELS.jenis_kelamin, employee.jenis_kelamin ? JENIS_KELAMIN_LABELS[employee.jenis_kelamin] : null)}
                {detailRow(FIELD_LABELS.agama, employee.agama)}
                {detailRow(FIELD_LABELS.status_perkawinan, employee.status_perkawinan ? STATUS_PERKAWINAN_LABELS[employee.status_perkawinan] : null)}
                {detailRow(FIELD_LABELS.status_tanggungan, employee.status_tanggungan)}
                {detailRow(FIELD_LABELS.pendidikan_terakhir, employee.pendidikan_terakhir)}
                {detailRow(FIELD_LABELS.fakultas, employee.fakultas)}
                {detailRow(FIELD_LABELS.jurusan, employee.jurusan)}
                {detailRow(FIELD_LABELS.universitas, employee.universitas)}
                {detailRow(FIELD_LABELS.phone, employee.phone)}
                {detailRow(FIELD_LABELS.email, employee.email)}
                {detailRow(FIELD_LABELS.no_bpjs, employee.no_bpjs)}
                {detailRow(FIELD_LABELS.no_bpjs_tk, employee.no_bpjs_tk)}
                {detailRow(FIELD_LABELS.npwp, employee.npwp)}
                {detailRow(FIELD_LABELS.nik_ktp, employee.nik_ktp)}
                {detailRow('Acting', employee.flag_acting ? 'Ya' : 'Tidak')}
                {detailRow('MOP', employee.flag_mop ? 'Ya' : 'Tidak')}
                {detailRow(FIELD_LABELS.tahap_mop, employee.tahap_mop)}
                {detailRow(FIELD_LABELS.start_mop, formatDate(employee.start_mop))}
                <div className="col-span-2">{detailRow(FIELD_LABELS.alamat, employee.alamat)}</div>
              </div>

              {missing.length > 0 && (
                <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-amber-800 mb-2">Data Belum Lengkap</p>
                  <div className="flex flex-wrap gap-1.5">
                    {missing.map((f) => (
                      <span key={f} className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded">{f}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'training' && (
            <div>
              <div className="flex justify-end mb-3">
                <button onClick={() => setShowTrainingForm((s) => !s)} className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg transition-colors">
                  <Plus className="w-4 h-4" /> Tambah Training
                </button>
              </div>

              {showTrainingForm && (
                <TrainingForm employeeId={employee.id} onSubmit={addTraining} onCancel={() => setShowTrainingForm(false)} />
              )}

              {training.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">Belum ada riwayat training</div>
              ) : (
                <div className="space-y-3">
                  {training.map((t) => (
                    <div key={t.id} className="bg-slate-50 rounded-xl p-4 group">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">{t.nama_training}</p>
                            {t.sertifikat && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                <Check className="w-3 h-3" /> Sertifikat
                              </span>
                            )}
                          </div>
                          {t.penyelenggara && <p className="text-sm text-slate-500 mt-0.5">{t.penyelenggara}</p>}
                          <p className="text-xs text-slate-400 mt-1">
                            {formatDate(t.tanggal_mulai)} — {formatDate(t.tanggal_selesai)}
                          </p>
                          {t.catatan && <p className="text-sm text-slate-600 mt-2 italic">{t.catatan}</p>}
                        </div>
                        <button onClick={() => removeTraining(t.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'documents' && (
            <div>
              <div className="bg-slate-50 rounded-xl p-4 mb-4">
                <label className="block text-xs font-medium text-slate-500 mb-2">Unggah Dokumen</label>
                <div className="flex gap-2 mb-3">
                  {(['ktp', 'kk', 'npwp', 'bpjs', 'lainnya'] as JenisDokumen[]).map((jt) => (
                    <button
                      key={jt}
                      onClick={() => setUploadType(jt)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        uploadType === jt ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {JENIS_DOKUMEN_LABELS[jt]}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Mengunggah...' : 'Pilih File'}
                  <input type="file" className="hidden" onChange={handleUpload} accept="image/*,.pdf" disabled={uploading} />
                </label>
              </div>

              {documents.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">Belum ada dokumen</div>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-3 group">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{doc.file_name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {JENIS_DOKUMEN_LABELS[doc.jenis_dokumen as JenisDokumen] || doc.jenis_dokumen}
                          </span>
                          {doc.file_size && (
                            <span className="text-xs text-slate-400">{(doc.file_size / 1024).toFixed(0)} KB</span>
                          )}
                        </div>
                      </div>
                      <a href={docUrl(doc.file_path)} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex-shrink-0">
                        Lihat
                      </a>
                      <button onClick={() => removeDocument(doc)} className="text-slate-300 hover:text-red-500 flex-shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TrainingForm({ employeeId, onSubmit, onCancel }: {
  employeeId: string;
  onSubmit: (data: TrainingInsert) => void;
  onCancel: () => void;
}) {
  const [nama, setNama] = useState('');
  const [penyelenggara, setPenyelenggara] = useState('');
  const [mulai, setMulai] = useState('');
  const [selesai, setSelesai] = useState('');
  const [sertifikat, setSertifikat] = useState(false);
  const [catatan, setCatatan] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nama.trim()) return;
    onSubmit({
      employee_id: employeeId,
      nama_training: nama.trim(),
      penyelenggara: penyelenggara.trim() || null,
      tanggal_mulai: mulai || null,
      tanggal_selesai: selesai || null,
      sertifikat,
      catatan: catatan.trim() || null,
    });
  }

  const inputClass = 'w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400';
  const labelClass = 'block text-xs font-medium text-slate-500 mb-1';

  return (
    <form onSubmit={submit} className="bg-slate-50 rounded-xl p-4 mb-4 space-y-3">
      <div>
        <label className={labelClass}>Nama Training *</label>
        <input value={nama} onChange={(e) => setNama(e.target.value)} className={inputClass} required />
      </div>
      <div>
        <label className={labelClass}>Penyelenggara</label>
        <input value={penyelenggara} onChange={(e) => setPenyelenggara(e.target.value)} className={inputClass} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Tanggal Mulai</label>
          <input type="date" value={mulai} onChange={(e) => setMulai(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Tanggal Selesai</label>
          <input type="date" value={selesai} onChange={(e) => setSelesai(e.target.value)} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass}>Catatan</label>
        <input value={catatan} onChange={(e) => setCatatan(e.target.value)} className={inputClass} />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={sertifikat} onChange={(e) => setSertifikat(e.target.checked)} className="w-4 h-4 rounded border-slate-300" />
        Memiliki sertifikat
      </label>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800">Batal</button>
        <button type="submit" className="px-4 py-1.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg">Tambah</button>
      </div>
    </form>
  );
}
