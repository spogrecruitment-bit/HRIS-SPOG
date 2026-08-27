/*
# SPOG HR - Additional Employee Fields
# Adds: tanggal_lahir, no_bpjs_tk, flag_acting, flag_mop, tahap_mop, start_mop
# (History training already exists in employee_training table)
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='tanggal_lahir') THEN
    ALTER TABLE employees ADD COLUMN tanggal_lahir date;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='no_bpjs_tk') THEN
    ALTER TABLE employees ADD COLUMN no_bpjs_tk text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='flag_acting') THEN
    ALTER TABLE employees ADD COLUMN flag_acting boolean NOT NULL DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='flag_mop') THEN
    ALTER TABLE employees ADD COLUMN flag_mop boolean NOT NULL DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='tahap_mop') THEN
    ALTER TABLE employees ADD COLUMN tahap_mop text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='employees' AND column_name='start_mop') THEN
    ALTER TABLE employees ADD COLUMN start_mop date;
  END IF;
END $$;

-- Seed some values for existing employees
UPDATE employees SET tanggal_lahir = '1990-05-15', no_bpjs_tk = '3201234567890' WHERE nik = 'SPG-001';
UPDATE employees SET tanggal_lahir = '1988-11-20', no_bpjs_tk = '3202234567891', flag_mop = true, tahap_mop = 'Tahap 1', start_mop = '2024-06-01' WHERE nik = 'SPG-002';
UPDATE employees SET tanggal_lahir = '1995-03-10' WHERE nik = 'SPG-003';
UPDATE employees SET tanggal_lahir = '1996-07-25', flag_acting = true WHERE nik = 'SPG-004';
UPDATE employees SET tanggal_lahir = '1985-09-30', no_bpjs_tk = '3205234567894', flag_mop = true, tahap_mop = 'Tahap 2', start_mop = '2024-01-15' WHERE nik = 'SPG-005';
UPDATE employees SET tanggal_lahir = '1982-12-05', no_bpjs_tk = '3206234567895' WHERE nik = 'SPG-006';
