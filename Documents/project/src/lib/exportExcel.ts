import * as XLSX from 'xlsx';
import type { Employee, Reminder, EmployeeInsert, JenisKelamin, StatusPerkawinan, StatusKaryawan, LevelJabatan } from '@/types';
import {
  FIELD_LABELS, STATUS_KARYAWAN_LABELS, JENIS_KELAMIN_LABELS,
  STATUS_PERKAWINAN_LABELS, LEVEL_JABATAN_LABELS, displayName, getMissingFields,
} from '@/lib/employees';

type CellValue = string | number | boolean;

// Reverse lookup maps (label -> DB key) for import parsing
const JENIS_KELAMIN_REVERSE: Record<string, JenisKelamin> = {
  'Laki-laki': 'L', 'L': 'L', 'laki-laki': 'L',
  'Perempuan': 'P', 'P': 'P', 'perempuan': 'P',
};
const STATUS_PERKAWINAN_REVERSE: Record<string, StatusPerkawinan> = {
  'Belum Menikah': 'belum_menikah', 'belum menikah': 'belum_menikah',
  'Menikah': 'menikah', 'menikah': 'menikah',
  'Cerai': 'cerai', 'cerai': 'cerai',
};
const STATUS_KARYAWAN_REVERSE: Record<string, StatusKaryawan> = {
  'Tetap': 'tetap', 'tetap': 'tetap',
  'Kontrak': 'kontrak', 'kontrak': 'kontrak',
  'Harian': 'harian', 'harian': 'harian',
  'Probation': 'probation', 'probation': 'probation',
  'Resign': 'resign', 'resign': 'resign',
};
const LEVEL_JABATAN_REVERSE: Record<string, LevelJabatan> = {
  'Staff': 'staff', 'staff': 'staff',
  'Supervisor': 'supervisor', 'supervisor': 'supervisor',
  'Asisten Manajer': 'asisten_manajer', 'asisten manajer': 'asisten_manajer',
  'Manajer': 'manajer', 'manajer': 'manajer',
  'Senior Manajer': 'senior_manajer', 'senior manajer': 'senior_manajer',
};

export interface ImportRow {
  rowNumber: number;
  nik: string;
  nama_lengkap: string;
  data: EmployeeInsert | null;
  errors: string[];
}

export interface ImportResult {
  rows: ImportRow[];
  validCount: number;
  errorCount: number;
}

function labelOrDash<T extends Record<string, string>>(map: T, val: string | null): string {
  if (!val) return '';
  return map[val] ?? val;
}

function reverseLookup<T extends Record<string, string>>(map: T, val: string): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  return map[trimmed] ?? trimmed.toLowerCase() ?? null;
}

function rowForExport(emp: Employee): Record<string, CellValue> {
  const missing = getMissingFields(emp);
  return {
    [FIELD_LABELS.nik]: emp.nik ?? '',
    [FIELD_LABELS.nama_lengkap]: displayName(emp),
    [FIELD_LABELS.nik_atasan_langsung]: emp.nik_atasan_langsung ?? '',
    [FIELD_LABELS.atasan_langsung]: emp.atasan_langsung ?? '',
    [FIELD_LABELS.hire_date]: emp.hire_date ?? '',
    [FIELD_LABELS.jabatan]: emp.jabatan ?? '',
    [FIELD_LABELS.level_jabatan]: labelOrDash(LEVEL_JABATAN_LABELS, emp.level_jabatan),
    [FIELD_LABELS.status_karyawan]: labelOrDash(STATUS_KARYAWAN_LABELS, emp.status_karyawan),
    [FIELD_LABELS.perusahaan]: emp.perusahaan ?? '',
    [FIELD_LABELS.estate]: emp.estate ?? '',
    [FIELD_LABELS.divisi]: emp.divisi ?? '',
    [FIELD_LABELS.tanggal_lahir]: emp.tanggal_lahir ?? '',
    [FIELD_LABELS.jenis_kelamin]: labelOrDash(JENIS_KELAMIN_LABELS, emp.jenis_kelamin),
    [FIELD_LABELS.status_perkawinan]: labelOrDash(STATUS_PERKAWINAN_LABELS, emp.status_perkawinan),
    [FIELD_LABELS.status_tanggungan]: emp.status_tanggungan ?? '',
    [FIELD_LABELS.agama]: emp.agama ?? '',
    [FIELD_LABELS.pendidikan_terakhir]: emp.pendidikan_terakhir ?? '',
    [FIELD_LABELS.fakultas]: emp.fakultas ?? '',
    [FIELD_LABELS.jurusan]: emp.jurusan ?? '',
    [FIELD_LABELS.universitas]: emp.universitas ?? '',
    [FIELD_LABELS.flag_acting]: emp.flag_acting ? 'Ya' : 'Tidak',
    [FIELD_LABELS.flag_mop]: emp.flag_mop ? 'Ya' : 'Tidak',
    [FIELD_LABELS.tahap_mop]: emp.tahap_mop ?? '',
    [FIELD_LABELS.start_mop]: emp.start_mop ?? '',
    [FIELD_LABELS.no_bpjs]: emp.no_bpjs ?? '',
    [FIELD_LABELS.no_bpjs_tk]: emp.no_bpjs_tk ?? '',
    [FIELD_LABELS.npwp]: emp.npwp ?? '',
    [FIELD_LABELS.nik_ktp]: emp.nik_ktp ?? '',
    [FIELD_LABELS.phone]: emp.phone ?? '',
    [FIELD_LABELS.email]: emp.email ?? '',
    [FIELD_LABELS.alamat]: emp.alamat ?? '',
    'Status Kelengkapan': missing.length > 0 ? `Belum Lengkap (${missing.length})` : 'Lengkap',
    'Field Belum Lengkap': missing.join(', '),
  };
}

const TEMPLATE_COLUMNS = [
  FIELD_LABELS.nik,
  FIELD_LABELS.nama_lengkap,
  FIELD_LABELS.nik_atasan_langsung,
  FIELD_LABELS.atasan_langsung,
  FIELD_LABELS.hire_date,
  FIELD_LABELS.jabatan,
  FIELD_LABELS.level_jabatan,
  FIELD_LABELS.status_karyawan,
  FIELD_LABELS.perusahaan,
  FIELD_LABELS.estate,
  FIELD_LABELS.divisi,
  FIELD_LABELS.tanggal_lahir,
  FIELD_LABELS.jenis_kelamin,
  FIELD_LABELS.status_perkawinan,
  FIELD_LABELS.status_tanggungan,
  FIELD_LABELS.agama,
  FIELD_LABELS.pendidikan_terakhir,
  FIELD_LABELS.fakultas,
  FIELD_LABELS.jurusan,
  FIELD_LABELS.universitas,
  FIELD_LABELS.flag_acting,
  FIELD_LABELS.flag_mop,
  FIELD_LABELS.tahap_mop,
  FIELD_LABELS.start_mop,
  FIELD_LABELS.no_bpjs,
  FIELD_LABELS.no_bpjs_tk,
  FIELD_LABELS.npwp,
  FIELD_LABELS.nik_ktp,
  FIELD_LABELS.phone,
  FIELD_LABELS.email,
  FIELD_LABELS.alamat,
];

const TEMPLATE_EXAMPLE: Record<string, CellValue> = {
  [FIELD_LABELS.nik]: 'SPG-007',
  [FIELD_LABELS.nama_lengkap]: 'Budi Santoso',
  [FIELD_LABELS.nik_atasan_langsung]: 'SPG-001',
  [FIELD_LABELS.atasan_langsung]: 'Sarah Johnson',
  [FIELD_LABELS.hire_date]: '2024-01-15',
  [FIELD_LABELS.jabatan]: 'Field Operator',
  [FIELD_LABELS.level_jabatan]: 'Staff',
  [FIELD_LABELS.status_karyawan]: 'Tetap',
  [FIELD_LABELS.perusahaan]: 'PT SPOG',
  [FIELD_LABELS.estate]: 'Estate A',
  [FIELD_LABELS.divisi]: 'Engineering',
  [FIELD_LABELS.tanggal_lahir]: '1990-06-15',
  [FIELD_LABELS.jenis_kelamin]: 'Laki-laki',
  [FIELD_LABELS.status_perkawinan]: 'Menikah',
  [FIELD_LABELS.status_tanggungan]: 2,
  [FIELD_LABELS.agama]: 'Islam',
  [FIELD_LABELS.pendidikan_terakhir]: 'S1',
  [FIELD_LABELS.fakultas]: 'Fakultas Teknik',
  [FIELD_LABELS.jurusan]: 'Teknik Industri',
  [FIELD_LABELS.universitas]: 'Universitas Riau',
  [FIELD_LABELS.flag_acting]: 'Tidak',
  [FIELD_LABELS.flag_mop]: 'Ya',
  [FIELD_LABELS.tahap_mop]: 'Tahap 1',
  [FIELD_LABELS.start_mop]: '2024-06-01',
  [FIELD_LABELS.no_bpjs]: '0107234567896',
  [FIELD_LABELS.no_bpjs_tk]: '3207234567896',
  [FIELD_LABELS.npwp]: '07.890.123.4-567.000',
  [FIELD_LABELS.nik_ktp]: '1471091506900007',
  [FIELD_LABELS.phone]: '081234567890',
  [FIELD_LABELS.email]: 'budi.santoso@spog.co.id',
  [FIELD_LABELS.alamat]: 'Jl. Garuda No. 5, Pekanbaru',
};

export function downloadTemplate(): void {
  const ws = XLSX.utils.json_to_sheet([TEMPLATE_EXAMPLE], { header: TEMPLATE_COLUMNS });
  ws['!cols'] = TEMPLATE_COLUMNS.map((c) => ({ wch: Math.max(c.length + 2, 14) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Karyawan');
  XLSX.writeFile(wb, 'Template_Import_Karyawan_SPOG.xlsx');
}

function strVal(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

export function parseImportFile(file: File, existingNiks: string[]): Promise<ImportResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const jsonRows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const rows: ImportRow[] = [];
        let validCount = 0;
        let errorCount = 0;
        const seenNiks = new Set<string>();

        for (let i = 0; i < jsonRows.length; i++) {
          const raw = jsonRows[i];
          const rowNumber = i + 2; // +2: 1-based, skip header row
          const errors: string[] = [];

          const nik = strVal(raw[FIELD_LABELS.nik]);
          const namaLengkap = strVal(raw[FIELD_LABELS.nama_lengkap]);

          // Validasi NIK wajib
          if (!nik) {
            errors.push('NIK wajib diisi');
          } else {
            // Cek duplikat dalam file
            if (seenNiks.has(nik)) {
              errors.push(`NIK "${nik}" duplikat dalam file ini`);
            } else {
              seenNiks.add(nik);
            }
            // Cek duplikat dengan database
            if (existingNiks.includes(nik)) {
              errors.push(`NIK "${nik}" sudah ada di database`);
            }
          }

          // Validasi nama lengkap wajib
          if (!namaLengkap) {
            errors.push('Nama Lengkap wajib diisi');
          }

          // Parse optional fields
          const levelJabatan = reverseLookup(LEVEL_JABATAN_REVERSE, strVal(raw[FIELD_LABELS.level_jabatan]));
          const statusKaryawan = reverseLookup(STATUS_KARYAWAN_REVERSE, strVal(raw[FIELD_LABELS.status_karyawan])) as StatusKaryawan | null;
          const jenisKelamin = reverseLookup(JENIS_KELAMIN_REVERSE, strVal(raw[FIELD_LABELS.jenis_kelamin])) as JenisKelamin | null;
          const statusPerkawinan = reverseLookup(STATUS_PERKAWINAN_REVERSE, strVal(raw[FIELD_LABELS.status_perkawinan])) as StatusPerkawinan | null;

          // Validasi level jabatan
          if (strVal(raw[FIELD_LABELS.level_jabatan]) && !levelJabatan) {
            errors.push(`Level Jabatan tidak dikenal: ${strVal(raw[FIELD_LABELS.level_jabatan])}`);
          }
          if (strVal(raw[FIELD_LABELS.status_karyawan]) && !statusKaryawan) {
            errors.push(`Status Karyawan tidak dikenal: ${strVal(raw[FIELD_LABELS.status_karyawan])}`);
          }
          if (strVal(raw[FIELD_LABELS.jenis_kelamin]) && !jenisKelamin) {
            errors.push(`Jenis Kelamin tidak dikenal: ${strVal(raw[FIELD_LABELS.jenis_kelamin])}`);
          }
          if (strVal(raw[FIELD_LABELS.status_perkawinan]) && !statusPerkawinan) {
            errors.push(`Status Perkawinan tidak dikenal: ${strVal(raw[FIELD_LABELS.status_perkawinan])}`);
          }

          // Parse tanggungan
          const tanggunganRaw = raw[FIELD_LABELS.status_tanggungan];
          let tanggungan: number | null = null;
          if (tanggunganRaw !== '' && tanggunganRaw !== null && tanggunganRaw !== undefined) {
            const num = Number(tanggunganRaw);
            if (!isNaN(num) && num >= 0) {
              tanggungan = Math.floor(num);
            } else {
              errors.push('Jml. Tanggungan harus berupa angka');
            }
          }

          const hireDate = strVal(raw[FIELD_LABELS.hire_date]);

          let empData: EmployeeInsert | null = null;
          if (errors.length === 0) {
            const parts = namaLengkap.split(/\s+/).filter(Boolean);
            empData = {
              first_name: parts[0] ?? namaLengkap,
              last_name: parts.slice(1).join(' ') ?? '',
              email: strVal(raw[FIELD_LABELS.email]) || null,
              phone: strVal(raw[FIELD_LABELS.phone]) || null,
              department: null,
              position: null,
              salary: null,
              hire_date: hireDate || null,
              status: 'active' as const,
              nik,
              nama_lengkap: namaLengkap,
              perusahaan: strVal(raw[FIELD_LABELS.perusahaan]) || null,
              estate: strVal(raw[FIELD_LABELS.estate]) || null,
              divisi: strVal(raw[FIELD_LABELS.divisi]) || null,
              jabatan: strVal(raw[FIELD_LABELS.jabatan]) || null,
              level_jabatan: levelJabatan,
              status_karyawan: statusKaryawan ?? 'tetap',
              jenis_kelamin: jenisKelamin,
              status_perkawinan: statusPerkawinan,
              status_tanggungan: tanggungan,
              no_bpjs: strVal(raw[FIELD_LABELS.no_bpjs]) || null,
              no_bpjs_tk: strVal(raw[FIELD_LABELS.no_bpjs_tk]) || null,
              npwp: strVal(raw[FIELD_LABELS.npwp]) || null,
              atasan_langsung: strVal(raw[FIELD_LABELS.atasan_langsung]) || null,
              alamat: strVal(raw[FIELD_LABELS.alamat]) || null,
              tanggal_lahir: strVal(raw[FIELD_LABELS.tanggal_lahir]) || null,
              flag_acting: strVal(raw[FIELD_LABELS.flag_acting]).toLowerCase() === 'ya' || strVal(raw[FIELD_LABELS.flag_acting]) === 'true',
              flag_mop: strVal(raw[FIELD_LABELS.flag_mop]).toLowerCase() === 'ya' || strVal(raw[FIELD_LABELS.flag_mop]) === 'true',
              tahap_mop: strVal(raw[FIELD_LABELS.tahap_mop]) || null,
              start_mop: strVal(raw[FIELD_LABELS.start_mop]) || null,
              nik_atasan_langsung: strVal(raw[FIELD_LABELS.nik_atasan_langsung]) || null,
              agama: strVal(raw[FIELD_LABELS.agama]) || null,
              pendidikan_terakhir: strVal(raw[FIELD_LABELS.pendidikan_terakhir]) || null,
              fakultas: strVal(raw[FIELD_LABELS.fakultas]) || null,
              jurusan: strVal(raw[FIELD_LABELS.jurusan]) || null,
              universitas: strVal(raw[FIELD_LABELS.universitas]) || null,
              nik_ktp: strVal(raw[FIELD_LABELS.nik_ktp]) || null,
            };
            validCount++;
          } else {
            errorCount++;
          }

          rows.push({ rowNumber, nik, nama_lengkap: namaLengkap, data: empData, errors });
        }

        resolve({ rows, validCount, errorCount });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsArrayBuffer(file);
  });
}

export function exportEmployeesToExcel(employees: Employee[], filename?: string): void {
  const data = employees.map(rowForExport);
  const ws = XLSX.utils.json_to_sheet(data);

  const colWidths = Object.keys(data[0] ?? { A: '' }).map((key) => {
    const maxLen = Math.max(key.length, ...data.map((r) => String(r[key] ?? '').length));
    return { wch: Math.min(Math.max(maxLen + 2, 10), 40) };
  });
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Karyawan');
  const name = filename || `Data_Karyawan_SPOG_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, name);
}

export function exportRemindersToExcel(reminders: Reminder[], employeeNameById: (id: string | null) => string | null, filename?: string): void {
  const priorityLabels: Record<string, string> = { high: 'Tinggi', medium: 'Sedang', low: 'Rendah' };
  const data = reminders.map((r) => ({
    'Judul': r.title,
    'Karyawan': r.employee_id ? employeeNameById(r.employee_id) ?? '' : '',
    'Keterangan': r.description ?? '',
    'Tanggal Jatuh Tempo': r.due_date,
    'Prioritas': priorityLabels[r.priority] ?? r.priority,
    'Status': r.completed ? 'Selesai' : 'Aktif',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [
    { wch: 30 }, { wch: 22 }, { wch: 35 }, { wch: 18 }, { wch: 10 }, { wch: 10 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pengingat');
  const name = filename || `Pengingat_SPOG_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, name);
}
