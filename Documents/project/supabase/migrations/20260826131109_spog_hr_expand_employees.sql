/*
# SPOG HR Dashboard - Expand Employee Schema

## Purpose
Adapt the HR dashboard for SPOG (palm oil operations). Adds comprehensive
employee data fields, training history tracking, and document upload support
(KTP, KK, NPWP, BPJS).

## Changes to `employees` table (ADD COLUMN only — no data loss)
New columns:
- nik (text) — Nomor Induk Karyawan (employee ID)
- nama_lengkap (text) — Full name (Indonesian convention)
- perusahaan (text) — Company name
- estate (text) — Estate/plantation assignment
- divisi (text) — Division
- jabatan (text) — Job title
- level_jabatan (text) — Job level (staff/supervisor/manager/etc.)
- status_karyawan (text) — Employment type (tetap/kontrak/harian/probation/resign)
- jenis_kelamin (text) — Gender (L/P)
- status_perkawinan (text) — Marital status
- status_tanggungan (int) — Number of dependents
- no_bpjs (text) — BPJS number
- npwp (text) — NPWP (tax number)
- atasan_langsung (text) — Direct supervisor
- alamat (text) — Address

## New Tables
### employee_training
- id, employee_id (FK), nama_training, penyelenggara, tanggal_mulai,
  tanggal_selesai, sertifikat (bool), catatan, created_at

### employee_documents
- id, employee_id (FK), jenis_dokumen (ktp/kk/npwp/bpjs/lainnya),
  file_path (storage path), file_name, file_size, created_at

## Storage
- Create `employee-documents` bucket (public read, anon upload)

## Security
- RLS on new tables (anon + authenticated, single-tenant)
- Storage bucket policies for anon read/write
*/

-- ========== Add columns to employees ==========
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='nik') THEN
    ALTER TABLE employees ADD COLUMN nik text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='nama_lengkap') THEN
    ALTER TABLE employees ADD COLUMN nama_lengkap text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='perusahaan') THEN
    ALTER TABLE employees ADD COLUMN perusahaan text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='estate') THEN
    ALTER TABLE employees ADD COLUMN estate text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='divisi') THEN
    ALTER TABLE employees ADD COLUMN divisi text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='jabatan') THEN
    ALTER TABLE employees ADD COLUMN jabatan text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='level_jabatan') THEN
    ALTER TABLE employees ADD COLUMN level_jabatan text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='status_karyawan') THEN
    ALTER TABLE employees ADD COLUMN status_karyawan text DEFAULT 'tetap';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='jenis_kelamin') THEN
    ALTER TABLE employees ADD COLUMN jenis_kelamin text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='status_perkawinan') THEN
    ALTER TABLE employees ADD COLUMN status_perkawinan text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='status_tanggungan') THEN
    ALTER TABLE employees ADD COLUMN status_tanggungan integer;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='no_bpjs') THEN
    ALTER TABLE employees ADD COLUMN no_bpjs text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='npwp') THEN
    ALTER TABLE employees ADD COLUMN npwp text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='atasan_langsung') THEN
    ALTER TABLE employees ADD COLUMN atasan_langsung text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='alamat') THEN
    ALTER TABLE employees ADD COLUMN alamat text;
  END IF;
END $$;

-- Update existing rows: populate nama_lengkap from first/last name
UPDATE employees SET nama_lengkap = TRIM(COALESCE(first_name, '') || ' ' || COALESCE(last_name, '')) WHERE nama_lengkap IS NULL;

-- ========== Create employee_training table ==========
CREATE TABLE IF NOT EXISTS employee_training (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  nama_training text NOT NULL,
  penyelenggara text,
  tanggal_mulai date,
  tanggal_selesai date,
  sertifikat boolean NOT NULL DEFAULT false,
  catatan text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employee_training ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_training" ON employee_training;
CREATE POLICY "anon_select_training" ON employee_training FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_training" ON employee_training;
CREATE POLICY "anon_insert_training" ON employee_training FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_training" ON employee_training;
CREATE POLICY "anon_update_training" ON employee_training FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_training" ON employee_training;
CREATE POLICY "anon_delete_training" ON employee_training FOR DELETE
  TO anon, authenticated USING (true);

-- ========== Create employee_documents table ==========
CREATE TABLE IF NOT EXISTS employee_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  jenis_dokumen text NOT NULL,
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_size bigint,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employee_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_documents" ON employee_documents;
CREATE POLICY "anon_select_documents" ON employee_documents FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_documents" ON employee_documents;
CREATE POLICY "anon_insert_documents" ON employee_documents FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_documents" ON employee_documents;
CREATE POLICY "anon_delete_documents" ON employee_documents FOR DELETE
  TO anon, authenticated USING (true);

-- ========== Storage bucket for employee documents ==========
INSERT INTO storage.buckets (id, name, public)
VALUES ('employee-documents', 'employee-documents', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "anon_read_documents" ON storage.objects;
CREATE POLICY "anon_read_documents" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'employee-documents');

DROP POLICY IF EXISTS "anon_upload_documents" ON storage.objects;
CREATE POLICY "anon_upload_documents" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'employee-documents');

DROP POLICY IF EXISTS "anon_delete_documents_file" ON storage.objects;
CREATE POLICY "anon_delete_documents_file" ON storage.objects
  FOR DELETE TO anon, authenticated
  USING (bucket_id = 'employee-documents');

-- ========== Seed SPOG data ==========
-- Update existing employees with SPOG fields
UPDATE employees SET
  nik = 'SPG-001',
  nama_lengkap = 'Sarah Johnson',
  perusahaan = 'PT SPOG',
  estate = 'Estate A',
  divisi = 'Engineering',
  jabatan = 'Senior Developer',
  level_jabatan = 'staff',
  status_karyawan = 'tetap',
  jenis_kelamin = 'P',
  status_perkawinan = 'menikah',
  status_tanggungan = 2,
  no_bpjs = '0101234567890',
  npwp = '01.234.567.8-901.000',
  atasan_langsung = 'Priya Patel',
  alamat = 'Jl. Merdeka No. 10, Pekanbaru'
WHERE first_name = 'Sarah' AND last_name = 'Johnson';

UPDATE employees SET
  nik = 'SPG-002',
  nama_lengkap = 'Michael Chen',
  perusahaan = 'PT SPOG',
  estate = 'Estate B',
  divisi = 'Sales',
  jabatan = 'Account Executive',
  level_jabatan = 'staff',
  status_karyawan = 'tetap',
  jenis_kelamin = 'L',
  status_perkawinan = 'belum_menikah',
  status_tanggungan = 0,
  no_bpjs = '0102234567891',
  npwp = '02.345.678.9-012.000',
  atasan_langsung = 'Sarah Johnson',
  alamat = 'Jl. Sudirman No. 25, Pekanbaru'
WHERE first_name = 'Michael' AND last_name = 'Chen';

UPDATE employees SET
  nik = 'SPG-003',
  nama_lengkap = 'Emily Rodriguez',
  perusahaan = 'PT SPOG',
  estate = 'Estate A',
  divisi = 'Marketing',
  jabatan = NULL,
  level_jabatan = 'staff',
  status_karyawan = 'kontrak',
  jenis_kelamin = 'P',
  status_perkawinan = 'belum_menikah',
  status_tanggungan = 0,
  npwp = NULL,
  atasan_langsung = 'Sarah Johnson'
WHERE first_name = 'Emily' AND last_name = 'Rodriguez';

UPDATE employees SET
  nik = 'SPG-004',
  nama_lengkap = 'James Wilson',
  perusahaan = 'PT SPOG',
  estate = NULL,
  divisi = NULL,
  jabatan = 'Junior Analyst',
  level_jabatan = 'staff',
  status_karyawan = 'probation',
  jenis_kelamin = 'L',
  status_perkawinan = 'belum_menikah',
  status_tanggungan = 0,
  no_bpjs = NULL,
  npwp = NULL,
  atasan_langsung = NULL
WHERE first_name = 'James' AND last_name = 'Wilson';

UPDATE employees SET
  nik = 'SPG-005',
  nama_lengkap = 'Priya Patel',
  perusahaan = 'PT SPOG',
  estate = 'Estate C',
  divisi = 'Engineering',
  jabatan = 'Engineering Manager',
  level_jabatan = 'manager',
  status_karyawan = 'tetap',
  jenis_kelamin = 'P',
  status_perkawinan = 'menikah',
  status_tanggungan = 3,
  no_bpjs = '0105234567894',
  npwp = '05.678.901.2-345.000',
  atasan_langsung = 'David Kim',
  alamat = 'Jl. Diponegoro No. 7, Pekanbaru'
WHERE first_name = 'Priya' AND last_name = 'Patel';

UPDATE employees SET
  nik = 'SPG-006',
  nama_lengkap = 'David Kim',
  perusahaan = 'PT SPOG',
  estate = 'Estate B',
  divisi = 'Finance',
  jabatan = NULL,
  level_jabatan = 'manager',
  status_karyawan = 'tetap',
  jenis_kelamin = 'L',
  status_perkawinan = 'menikah',
  status_tanggungan = 1,
  no_bpjs = '0106234567895',
  atasan_langsung = NULL
WHERE first_name = 'David' AND last_name = 'Kim';

-- ========== Seed training data ==========
INSERT INTO employee_training (employee_id, nama_training, penyelenggara, tanggal_mulai, tanggal_selesai, sertifikat, catatan) VALUES
  ((SELECT id FROM employees WHERE nik='SPG-001'), 'Pelatihan Keselamatan Kerja (K3)', 'P2K3 SPOG', '2024-01-15', '2024-01-16', true, 'Sertifikat berlaku 2 tahun'),
  ((SELECT id FROM employees WHERE nik='SPG-001'), 'Training ISO 9001:2015', 'BSI Group', '2023-08-10', '2023-08-12', true, NULL),
  ((SELECT id FROM employees WHERE nik='SPG-005'), 'Leadership Development Program', 'SPOG Academy', '2024-03-01', '2024-03-05', true, 'Lulus dengan predikat baik'),
  ((SELECT id FROM employees WHERE nik='SPG-005'), 'Pelatihan Keselamatan Kerja (K3)', 'P2K3 SPOG', '2023-06-20', '2023-06-21', true, NULL),
  ((SELECT id FROM employees WHERE nik='SPG-002'), 'Sales Training: Palm Oil Market', 'SPOG Sales Dept', '2024-02-10', '2024-02-12', false, 'Pelatihan dasar')
ON CONFLICT DO NOTHING;
