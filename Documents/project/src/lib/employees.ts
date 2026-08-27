import type { Employee, JenisDokumen } from '@/types';

const SPOG_REQUIRED_FIELDS: (keyof Employee)[] = [
  'nik',
  'nama_lengkap',
  'perusahaan',
  'estate',
  'divisi',
  'jabatan',
  'level_jabatan',
  'status_karyawan',
  'jenis_kelamin',
  'status_perkawinan',
  'status_tanggungan',
  'no_bpjs',
  'no_bpjs_tk',
  'npwp',
  'atasan_langsung',
  'hire_date',
  'tanggal_lahir',
  'agama',
  'pendidikan_terakhir',
  'nik_ktp',
  'email',
  'phone',
  'alamat',
];

export const FIELD_LABELS: Record<keyof Employee, string> = {
  id: 'ID',
  first_name: 'Nama Depan',
  last_name: 'Nama Belakang',
  email: 'Email',
  phone: 'No. HP',
  department: 'Departemen (lama)',
  position: 'Posisi (lama)',
  salary: 'Gaji',
  hire_date: 'Tanggal Masuk',
  status: 'Status',
  created_at: 'Dibuat',
  nik: 'NIK',
  nama_lengkap: 'Nama Lengkap',
  perusahaan: 'Perusahaan',
  estate: 'Estate',
  divisi: 'Divisi',
  jabatan: 'Jabatan',
  level_jabatan: 'Level Jabatan',
  status_karyawan: 'Status Karyawan',
  jenis_kelamin: 'Jenis Kelamin',
  status_perkawinan: 'Status Perkawinan',
  status_tanggungan: 'Jml. Tanggungan',
  no_bpjs: 'No. BPJS Kesehatan',
  npwp: 'NPWP',
  atasan_langsung: 'Atasan Langsung',
  alamat: 'Alamat',
  tanggal_lahir: 'Tanggal Lahir',
  no_bpjs_tk: 'No. BPJS Ketenagakerjaan',
  flag_acting: 'Acting',
  flag_mop: 'MOP',
  tahap_mop: 'Tahap MOP',
  start_mop: 'Start MOP',
  nik_atasan_langsung: 'NIK Atasan Langsung',
  agama: 'Agama',
  pendidikan_terakhir: 'Pendidikan Terakhir',
  fakultas: 'Fakultas',
  jurusan: 'Jurusan',
  universitas: 'Universitas',
  nik_ktp: 'NIK KTP',
};

export function getMissingFields(emp: Employee): string[] {
  return SPOG_REQUIRED_FIELDS.filter((f) => {
    const val = emp[f];
    return val === null || val === undefined || val === '';
  }).map((f) => FIELD_LABELS[f]);
}

export function isIncomplete(emp: Employee): boolean {
  return getMissingFields(emp).length > 0;
}

export function displayName(emp: Employee): string {
  return emp.nama_lengkap?.trim() || `${emp.first_name} ${emp.last_name}`.trim();
}

export function initials(emp: Employee): string {
  const name = displayName(emp);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return '?';
}

export const STATUS_KARYAWAN_LABELS: Record<string, string> = {
  tetap: 'Tetap',
  kontrak: 'Kontrak',
  harian: 'Harian',
  probation: 'Probation',
  resign: 'Resign',
};

export const STATUS_KARYAWAN_STYLES: Record<string, { bg: string; text: string }> = {
  tetap: { bg: 'bg-emerald-50', text: 'text-emerald-700' },
  kontrak: { bg: 'bg-blue-50', text: 'text-blue-700' },
  harian: { bg: 'bg-slate-100', text: 'text-slate-600' },
  probation: { bg: 'bg-amber-50', text: 'text-amber-700' },
  resign: { bg: 'bg-red-50', text: 'text-red-700' },
};

export const JENIS_KELAMIN_LABELS: Record<string, string> = {
  L: 'Laki-laki',
  P: 'Perempuan',
};

export const STATUS_PERKAWINAN_LABELS: Record<string, string> = {
  belum_menikah: 'Belum Menikah',
  menikah: 'Menikah',
  cerai: 'Cerai',
};

export const LEVEL_JABATAN_LABELS: Record<string, string> = {
  staff: 'Staff',
  supervisor: 'Supervisor',
  asisten_manajer: 'Asisten Manajer',
  manajer: 'Manajer',
  senior_manajer: 'Senior Manajer',
};

export const JENIS_DOKUMEN_LABELS: Record<JenisDokumen, string> = {
  ktp: 'KTP',
  kk: 'Kartu Keluarga',
  npwp: 'NPWP',
  bpjs: 'BPJS',
  lainnya: 'Lainnya',
};
