/*
# Switch RLS policies to authenticated-only

Since the app now has a login screen, all CRUD must require authentication.
Previously policies used TO anon, authenticated with USING(true) — now we
restrict to TO authenticated only so unauthenticated users see no data.

## Changes per table (employees, reminders, employee_training, employee_documents):
- DROP old anon_* policies
- CREATE new authenticated-only SELECT/INSERT/UPDATE/DELETE policies
*/

-- employees
DROP POLICY IF EXISTS "anon_select_employees" ON employees;
DROP POLICY IF EXISTS "anon_insert_employees" ON employees;
DROP POLICY IF EXISTS "anon_update_employees" ON employees;
DROP POLICY IF EXISTS "anon_delete_employees" ON employees;

CREATE POLICY "select_employees" ON employees FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_employees" ON employees FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_employees" ON employees FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_employees" ON employees FOR DELETE TO authenticated USING (true);

-- reminders
DROP POLICY IF EXISTS "anon_select_reminders" ON reminders;
DROP POLICY IF EXISTS "anon_insert_reminders" ON reminders;
DROP POLICY IF EXISTS "anon_update_reminders" ON reminders;
DROP POLICY IF EXISTS "anon_delete_reminders" ON reminders;

CREATE POLICY "select_reminders" ON reminders FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_reminders" ON reminders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_reminders" ON reminders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_reminders" ON reminders FOR DELETE TO authenticated USING (true);

-- employee_training
DROP POLICY IF EXISTS "anon_select_training" ON employee_training;
DROP POLICY IF EXISTS "anon_insert_training" ON employee_training;
DROP POLICY IF EXISTS "anon_update_training" ON employee_training;
DROP POLICY IF EXISTS "anon_delete_training" ON employee_training;

CREATE POLICY "select_training" ON employee_training FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_training" ON employee_training FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_training" ON employee_training FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_training" ON employee_training FOR DELETE TO authenticated USING (true);

-- employee_documents
DROP POLICY IF EXISTS "anon_select_documents" ON employee_documents;
DROP POLICY IF EXISTS "anon_insert_documents" ON employee_documents;
DROP POLICY IF EXISTS "anon_delete_documents" ON employee_documents;

CREATE POLICY "select_documents" ON employee_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_documents" ON employee_documents FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "delete_documents" ON employee_documents FOR DELETE TO authenticated USING (true);
