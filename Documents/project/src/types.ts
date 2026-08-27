export type EmployeeStatus = 'active' | 'on_leave' | 'inactive';
export type StatusKaryawan = 'tetap' | 'kontrak' | 'harian' | 'probation' | 'resign';
export type JenisKelamin = 'L' | 'P';
export type StatusPerkawinan = 'belum_menikah' | 'menikah' | 'cerai';
export type LevelJabatan = 'staff' | 'supervisor' | 'asisten_manajer' | 'manajer' | 'senior_manajer';

export interface Employee {
  id: string;
  // Legacy fields (still present in DB)
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  department: string | null;
  position: string | null;
  salary: number | null;
  hire_date: string | null;
  status: EmployeeStatus;
  created_at: string;
  // SPOG fields
  nik: string | null;
  nama_lengkap: string | null;
  perusahaan: string | null;
  estate: string | null;
  divisi: string | null;
  jabatan: string | null;
  level_jabatan: string | null;
  status_karyawan: string | null;
  jenis_kelamin: string | null;
  status_perkawinan: string | null;
  status_tanggungan: number | null;
  no_bpjs: string | null;
  npwp: string | null;
  atasan_langsung: string | null;
  alamat: string | null;
  tanggal_lahir: string | null;
  no_bpjs_tk: string | null;
  flag_acting: boolean;
  flag_mop: boolean;
  tahap_mop: string | null;
  start_mop: string | null;
  nik_atasan_langsung: string | null;
  agama: string | null;
  pendidikan_terakhir: string | null;
  fakultas: string | null;
  jurusan: string | null;
  universitas: string | null;
  nik_ktp: string | null;
}

export type ReminderPriority = 'low' | 'medium' | 'high';

export interface Reminder {
  id: string;
  employee_id: string | null;
  title: string;
  description: string | null;
  due_date: string;
  priority: ReminderPriority;
  completed: boolean;
  created_at: string;
}

export interface EmployeeTraining {
  id: string;
  employee_id: string;
  nama_training: string;
  penyelenggara: string | null;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  sertifikat: boolean;
  catatan: string | null;
  created_at: string;
}

export type JenisDokumen = 'ktp' | 'kk' | 'npwp' | 'bpjs' | 'lainnya';

export interface EmployeeDocument {
  id: string;
  employee_id: string;
  jenis_dokumen: string;
  file_path: string;
  file_name: string;
  file_size: number | null;
  created_at: string;
}

export type EmployeeInsert = Omit<Employee, 'id' | 'created_at'>;
export type ReminderInsert = Omit<Reminder, 'id' | 'created_at'>;
export type TrainingInsert = Omit<EmployeeTraining, 'id' | 'created_at'>;
