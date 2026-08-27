/*
# SPOG HR - Additional employee fields for template
# NIK Atasan Langsung, Agama, Pendidikan, Fakultas, Jurusan, Universitas, NIK KTP
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='nik_atasan_langsung') THEN
    ALTER TABLE employees ADD COLUMN nik_atasan_langsung text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='agama') THEN
    ALTER TABLE employees ADD COLUMN agama text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='pendidikan_terakhir') THEN
    ALTER TABLE employees ADD COLUMN pendidikan_terakhir text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='fakultas') THEN
    ALTER TABLE employees ADD COLUMN fakultas text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='jurusan') THEN
    ALTER TABLE employees ADD COLUMN jurusan text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='universitas') THEN
    ALTER TABLE employees ADD COLUMN universitas text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='nik_ktp') THEN
    ALTER TABLE employees ADD COLUMN nik_ktp text;
  END IF;
END $$;

-- Seed values for existing employees
UPDATE employees SET agama = 'Islam', pendidikan_terakhir = 'S1', jurusan = 'Teknik Industri', universitas = 'Universitas Riau', nik_ktp = '1471091505900001' WHERE nik = 'SPG-001';
UPDATE employees SET agama = 'Islam', pendidikan_terakhir = 'S1', jurusan = 'Akuntansi', universitas = 'Universitas Indonesia', nik_ktp = '1471022011880002', nik_atasan_langsung = 'SPG-001' WHERE nik = 'SPG-002';
UPDATE employees SET agama = 'Kristen', pendidikan_terakhir = 'D3', jurusan = 'Teknik Mesin', universitas = 'Politeknik Negeri Padang', nik_ktp = '1471102503950003' WHERE nik = 'SPG-003';
UPDATE employees SET agama = 'Islam', pendidikan_terakhir = 'S1', jurusan = 'Teknik Sipil', universitas = 'Universitas Bung Hatta', nik_ktp = '1471072507960004', nik_atasan_langsung = 'SPG-002' WHERE nik = 'SPG-004';
UPDATE employees SET agama = 'Islam', pendidikan_terakhir = 'S2', jurusan = 'Manajemen', fakultas = 'Fakultas Ekonomi', universitas = 'Universitas Gadjah Mada', nik_ktp = '1471093009850005' WHERE nik = 'SPG-005';
UPDATE employees SET agama = 'Katolik', pendidikan_terakhir = 'SMA', universitas = '', nik_ktp = '1471031205820006' WHERE nik = 'SPG-006';
