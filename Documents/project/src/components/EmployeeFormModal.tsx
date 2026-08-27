import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Employee, EmployeeInsert, StatusKaryawan, JenisKelamin, StatusPerkawinan, LevelJabatan } from '@/types';
import { X } from 'lucide-react';

interface Props {
  employee: Employee | null;
  onClose: () => void;
  onSaved: () => void;
}

const EMPTY_FORM: EmployeeInsert = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  department: null,
  position: null,
  salary: null,
  hire_date: '',
  status: 'active',
  nik: '',
  nama_lengkap: '',
  perusahaan: 'PT SPOG',
  estate: '',
  divisi: '',
  jabatan: '',
  level_jabatan: '',
  status_karyawan: 'tetap',
  jenis_kelamin: '',
  status_perkawinan: '',
  status_tanggungan: null,
  no_bpjs: '',
  npwp: '',
  atasan_langsung: '',
  alamat: '',
  tanggal_lahir: '',
  no_bpjs_tk: '',
  flag_acting: false,
  flag_mop: false,
  tahap_mop: '',
  start_mop: '',
  nik_atasan_langsung: '',
  agama: '',
  pendidikan_terakhir: '',
  fakultas: '',
  jurusan: '',
  universitas: '',
  nik_ktp: '',
};

function field(v: string | null | undefined): string {
  return v ?? '';
}

export default function EmployeeFormModal({ employee, onClose, onSaved }: Props) {
  const [form, setForm] = useState<EmployeeInsert>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEdit = !!employee;

  useEffect(() => {
    if (employee) {
      setForm({
        first_name: field(employee.first_name),
        last_name: field(employee.last_name),
        email: field(employee.email),
        phone: field(employee.phone),
        department: employee.department,
        position: employee.position,
        salary: employee.salary,
        hire_date: field(employee.hire_date),
        status: employee.status,
        nik: field(employee.nik),
        nama_lengkap: field(employee.nama_lengkap),
        perusahaan: field(employee.perusahaan),
        estate: field(employee.estate),
        divisi: field(employee.divisi),
        jabatan: field(employee.jabatan),
        level_jabatan: field(employee.level_jabatan),
        status_karyawan: field(employee.status_karyawan) || 'tetap',
        jenis_kelamin: field(employee.jenis_kelamin),
        status_perkawinan: field(employee.status_perkawinan),
        status_tanggungan: employee.status_tanggungan,
        no_bpjs: field(employee.no_bpjs),
        npwp: field(employee.npwp),
        atasan_langsung: field(employee.atasan_langsung),
        alamat: field(employee.alamat),
        tanggal_lahir: field(employee.tanggal_lahir),
        no_bpjs_tk: field(employee.no_bpjs_tk),
        flag_acting: employee.flag_acting,
        flag_mop: employee.flag_mop,
        tahap_mop: field(employee.tahap_mop),
        start_mop: field(employee.start_mop),
        nik_atasan_langsung: field(employee.nik_atasan_langsung),
        agama: field(employee.agama),
        pendidikan_terakhir: field(employee.pendidikan_terakhir),
        fakultas: field(employee.fakultas),
        jurusan: field(employee.jurusan),
        universitas: field(employee.universitas),
        nik_ktp: field(employee.nik_ktp),
      });
    }
  }, [employee]);

  function update<K extends keyof EmployeeInsert>(key: K, value: EmployeeInsert[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toNull(v: string | null | undefined): string | null {
    const trimmed = (v ?? '').trim();
    return trimmed === '' ? null : trimmed;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const namaLengkap = (form.nama_lengkap ?? '').trim() || `${form.first_name.trim()} ${form.last_name.trim()}`.trim();
    if (!namaLengkap) return;

    setSubmitting(true);
    setError(null);

    const payload: EmployeeInsert = {
      ...form,
      first_name: form.first_name.trim() || namaLengkap.split(' ')[0] || '',
      last_name: form.last_name.trim() || namaLengkap.split(' ').slice(1).join(' ') || '',
      nama_lengkap: namaLengkap,
      email: toNull(form.email),
      phone: toNull(form.phone),
      department: toNull(form.department),
      position: toNull(form.position),
      salary: form.salary === null || form.salary === undefined || isNaN(Number(form.salary)) ? null : Number(form.salary),
      hire_date: form.hire_date || null,
      nik: toNull(form.nik),
      perusahaan: toNull(form.perusahaan),
      estate: toNull(form.estate),
      divisi: toNull(form.divisi),
      jabatan: toNull(form.jabatan),
      level_jabatan: toNull(form.level_jabatan),
      status_karyawan: toNull(form.status_karyawan),
      jenis_kelamin: toNull(form.jenis_kelamin),
      status_perkawinan: toNull(form.status_perkawinan),
      status_tanggungan: form.status_tanggungan === null || form.status_tanggungan === undefined ? null : Number(form.status_tanggungan),
      no_bpjs: toNull(form.no_bpjs),
      npwp: toNull(form.npwp),
      atasan_langsung: toNull(form.atasan_langsung),
      alamat: toNull(form.alamat),
      tanggal_lahir: form.tanggal_lahir || null,
      no_bpjs_tk: toNull(form.no_bpjs_tk),
      flag_acting: form.flag_acting,
      flag_mop: form.flag_mop,
      tahap_mop: toNull(form.tahap_mop),
      start_mop: form.start_mop || null,
      nik_atasan_langsung: toNull(form.nik_atasan_langsung),
      agama: toNull(form.agama),
      pendidikan_terakhir: toNull(form.pendidikan_terakhir),
      fakultas: toNull(form.fakultas),
      jurusan: toNull(form.jurusan),
      universitas: toNull(form.universitas),
      nik_ktp: toNull(form.nik_ktp),
    };

    let result;
    if (isEdit && employee) {
      result = await supabase.from('employees').update(payload).eq('id', employee.id);
    } else {
      result = await supabase.from('employees').insert(payload);
    }

    if (result.error) {
      setError(result.error.message);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onSaved();
  }

  const inputClass = 'w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400';
  const labelClass = 'block text-xs font-medium text-slate-500 mb-1';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? 'Edit Karyawan' : 'Tambah Karyawan'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Section: Data Pribadi */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Data Pribadi</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>NIK</label>
                <input value={form.nik ?? ''} onChange={(e) => update('nik', e.target.value)} className={inputClass} placeholder="SPG-001" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Nama Lengkap *</label>
                <input value={form.nama_lengkap ?? ''} onChange={(e) => update('nama_lengkap', e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Jenis Kelamin</label>
                <select value={form.jenis_kelamin ?? ''} onChange={(e) => update('jenis_kelamin', e.target.value as JenisKelamin | '')} className={`${inputClass} bg-white`}>
                  <option value="">Pilih...</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Status Perkawinan</label>
                <select value={form.status_perkawinan ?? ''} onChange={(e) => update('status_perkawinan', e.target.value as StatusPerkawinan | '')} className={`${inputClass} bg-white`}>
                  <option value="">Pilih...</option>
                  <option value="belum_menikah">Belum Menikah</option>
                  <option value="menikah">Menikah</option>
                  <option value="cerai">Cerai</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Jml. Tanggungan</label>
                <input type="number" min="0" value={form.status_tanggungan ?? ''} onChange={(e) => update('status_tanggungan', e.target.value === '' ? null : Number(e.target.value))} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Agama</label>
                <select value={form.agama ?? ''} onChange={(e) => update('agama', e.target.value)} className={`${inputClass} bg-white`}>
                  <option value="">Pilih...</option>
                  <option value="Islam">Islam</option>
                  <option value="Kristen">Kristen</option>
                  <option value="Katolik">Katolik</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Buddha">Buddha</option>
                  <option value="Konghucu">Konghucu</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Tanggal Lahir</label>
                <input type="date" value={form.tanggal_lahir ?? ''} onChange={(e) => update('tanggal_lahir', e.target.value)} className={inputClass} />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelClass}>Alamat</label>
                <input value={form.alamat ?? ''} onChange={(e) => update('alamat', e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Section: Pekerjaan */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Data Pekerjaan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Perusahaan</label>
                <input value={form.perusahaan ?? ''} onChange={(e) => update('perusahaan', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Estate</label>
                <input value={form.estate ?? ''} onChange={(e) => update('estate', e.target.value)} className={inputClass} placeholder="Estate A" />
              </div>
              <div>
                <label className={labelClass}>Divisi</label>
                <input value={form.divisi ?? ''} onChange={(e) => update('divisi', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Jabatan</label>
                <input value={form.jabatan ?? ''} onChange={(e) => update('jabatan', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Level Jabatan</label>
                <select value={form.level_jabatan ?? ''} onChange={(e) => update('level_jabatan', e.target.value as LevelJabatan | '')} className={`${inputClass} bg-white`}>
                  <option value="">Pilih...</option>
                  <option value="staff">Staff</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="asisten_manajer">Asisten Manajer</option>
                  <option value="manajer">Manajer</option>
                  <option value="senior_manajer">Senior Manajer</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Status Karyawan</label>
                <select value={form.status_karyawan ?? ''} onChange={(e) => update('status_karyawan', e.target.value as StatusKaryawan | '')} className={`${inputClass} bg-white`}>
                  <option value="tetap">Tetap</option>
                  <option value="kontrak">Kontrak</option>
                  <option value="harian">Harian</option>
                  <option value="probation">Probation</option>
                  <option value="resign">Resign</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Atasan Langsung</label>
                <input value={form.atasan_langsung ?? ''} onChange={(e) => update('atasan_langsung', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>NIK Atasan Langsung</label>
                <input value={form.nik_atasan_langsung ?? ''} onChange={(e) => update('nik_atasan_langsung', e.target.value)} className={inputClass} placeholder="SPG-001" />
              </div>
              <div>
                <label className={labelClass}>Tanggal Masuk</label>
                <input type="date" value={form.hire_date ?? ''} onChange={(e) => update('hire_date', e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Section: Kontak & Dokumen Identitas */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Kontak & Dokumen Identitas</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>No. HP</label>
                <input value={form.phone ?? ''} onChange={(e) => update('phone', e.target.value)} className={inputClass} placeholder="08xx..." />
              </div>
              <div>
                <label className={labelClass}>Alamat Email</label>
                <input type="email" value={form.email ?? ''} onChange={(e) => update('email', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>No. BPJS</label>
                <input value={form.no_bpjs ?? ''} onChange={(e) => update('no_bpjs', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>No. BPJS Tenaga Kerja</label>
                <input value={form.no_bpjs_tk ?? ''} onChange={(e) => update('no_bpjs_tk', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>NPWP</label>
                <input value={form.npwp ?? ''} onChange={(e) => update('npwp', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>NIK KTP</label>
                <input value={form.nik_ktp ?? ''} onChange={(e) => update('nik_ktp', e.target.value)} className={inputClass} placeholder="16 digit" />
              </div>
            </div>
          </div>

          {/* Section: Pendidikan */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Pendidikan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Pendidikan Terakhir</label>
                <select value={form.pendidikan_terakhir ?? ''} onChange={(e) => update('pendidikan_terakhir', e.target.value)} className={`${inputClass} bg-white`}>
                  <option value="">Pilih...</option>
                  <option value="SMA">SMA/SMK</option>
                  <option value="D3">D3</option>
                  <option value="D4">D4</option>
                  <option value="S1">S1</option>
                  <option value="S2">S2</option>
                  <option value="S3">S3</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Fakultas</label>
                <input value={form.fakultas ?? ''} onChange={(e) => update('fakultas', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Jurusan</label>
                <input value={form.jurusan ?? ''} onChange={(e) => update('jurusan', e.target.value)} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Universitas</label>
                <input value={form.universitas ?? ''} onChange={(e) => update('universitas', e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Section: Acting & MOP */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Acting & MOP</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 pt-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.flag_acting} onChange={(e) => update('flag_acting', e.target.checked)} className="w-4 h-4 rounded border-slate-300" />
                  <span className="text-sm text-slate-700">Acting</span>
                </label>
              </div>
              <div className="flex items-center gap-3 pt-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.flag_mop} onChange={(e) => update('flag_mop', e.target.checked)} className="w-4 h-4 rounded border-slate-300" />
                  <span className="text-sm text-slate-700">MOP</span>
                </label>
              </div>
              <div></div>
              <div>
                <label className={labelClass}>Tahap MOP</label>
                <input value={form.tahap_mop ?? ''} onChange={(e) => update('tahap_mop', e.target.value)} className={inputClass} placeholder="Tahap 1" disabled={!form.flag_mop} />
              </div>
              <div>
                <label className={labelClass}>Start MOP</label>
                <input type="date" value={form.start_mop ?? ''} onChange={(e) => update('start_mop', e.target.value)} className={inputClass} disabled={!form.flag_mop} />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>
          )}

          <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">Batal</button>
            <button type="submit" disabled={submitting} className="px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg disabled:opacity-50 transition-colors">
              {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Karyawan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
