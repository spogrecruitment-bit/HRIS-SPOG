/*
# HR Dashboard - Employees and Reminders

## Purpose
A simple HR dashboard for tracking employees, identifying who has incomplete
profile data, and managing reminders (e.g. follow up on missing documents,
contract renewals, review dates).

## Tables

### employees
- id (uuid, PK)
- first_name (text, not null)
- last_name (text, not null)
- email (text, may be null -> incomplete data)
- phone (text, may be null -> incomplete data)
- department (text, may be null -> incomplete data)
- position (text, may be null -> incomplete data)
- salary (numeric, may be null -> incomplete data)
- hire_date (date, may be null -> incomplete data)
- status (text, not null, default 'active') -- active | on_leave | inactive
- created_at (timestamptz)

### reminders
- id (uuid, PK)
- employee_id (uuid, FK -> employees, may be null for general reminders)
- title (text, not null)
- description (text)
- due_date (date, not null)
- priority (text, not null, default 'medium') -- low | medium | high
- completed (boolean, not null, default false)
- created_at (timestamptz)

## Security
Single-tenant app (no sign-in screen). RLS enabled on both tables with
anon + authenticated CRUD since the data is intentionally shared/public.
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  department text,
  position text,
  salary numeric(10, 2),
  hire_date date,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_employees" ON employees;
CREATE POLICY "anon_select_employees" ON employees FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_employees" ON employees;
CREATE POLICY "anon_insert_employees" ON employees FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_employees" ON employees;
CREATE POLICY "anon_update_employees" ON employees FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_employees" ON employees;
CREATE POLICY "anon_delete_employees" ON employees FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  due_date date NOT NULL,
  priority text NOT NULL DEFAULT 'medium',
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_reminders" ON reminders;
CREATE POLICY "anon_select_reminders" ON reminders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_reminders" ON reminders;
CREATE POLICY "anon_insert_reminders" ON reminders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_reminders" ON reminders;
CREATE POLICY "anon_update_reminders" ON reminders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_reminders" ON reminders;
CREATE POLICY "anon_delete_reminders" ON reminders FOR DELETE
  TO anon, authenticated USING (true);

-- Seed a few example employees (some with incomplete data) and reminders
INSERT INTO employees (first_name, last_name, email, phone, department, position, salary, hire_date, status) VALUES
  ('Sarah', 'Johnson', 'sarah.johnson@company.com', '555-0101', 'Engineering', 'Senior Developer', 95000, '2022-03-15', 'active'),
  ('Michael', 'Chen', 'michael.chen@company.com', '555-0102', 'Sales', 'Account Executive', 68000, '2023-01-10', 'active'),
  ('Emily', 'Rodriguez', 'emily.r@company.com', NULL, 'Marketing', NULL, NULL, '2023-06-01', 'active'),
  ('James', 'Wilson', NULL, NULL, NULL, 'Junior Analyst', NULL, NULL, 'active'),
  ('Priya', 'Patel', 'priya.patel@company.com', '555-0105', 'Engineering', 'Engineering Manager', 120000, '2021-09-20', 'on_leave'),
  ('David', 'Kim', NULL, '555-0106', 'Finance', NULL, 72000, NULL, 'active')
ON CONFLICT DO NOTHING;

INSERT INTO reminders (employee_id, title, description, due_date, priority, completed) VALUES
  ((SELECT id FROM employees WHERE first_name='Emily' AND last_name='Rodriguez'), 'Collect phone number', 'Emily is missing her phone number on file.', CURRENT_DATE + 3, 'medium', false),
  ((SELECT id FROM employees WHERE first_name='James' AND last_name='Wilson'), 'Complete onboarding profile', 'James has several missing fields: email, phone, department, salary, hire date.', CURRENT_DATE + 1, 'high', false),
  ((SELECT id FROM employees WHERE first_name='David' AND last_name='Kim'), 'Request personal email', 'David has no email address on record.', CURRENT_DATE + 5, 'low', false),
  (NULL, 'Monthly payroll review', 'Review and approve payroll for all departments.', CURRENT_DATE + 7, 'medium', false),
  ((SELECT id FROM employees WHERE first_name='Priya' AND last_name='Patel'), 'Return-to-work check-in', 'Priya is on leave — schedule a check-in before her return.', CURRENT_DATE + 14, 'medium', false)
ON CONFLICT DO NOTHING;
