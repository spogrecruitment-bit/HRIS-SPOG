import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import type { Employee, Reminder } from '@/types';
import { getMissingFields, displayName } from '@/lib/employees';
import { Briefcase, LogOut } from 'lucide-react';
import StatsCards from '@/components/StatsCards';
import IncompleteDataPanel from '@/components/IncompleteDataPanel';
import RemindersPanel from '@/components/RemindersPanel';
import EmployeesTable from '@/components/EmployeesTable';
import EmployeeFormModal from '@/components/EmployeeFormModal';
import EmployeeDetailDrawer from '@/components/EmployeeDetailDrawer';
import ImportModal from '@/components/ImportModal';
import LoginPage from '@/components/LoginPage';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => { listener.subscription.unsubscribe(); };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setEmployees([]);
    setReminders([]);
    setLoading(true);
  }

  const fetchData = useCallback(async () => {
    const [empRes, remRes] = await Promise.all([
      supabase.from('employees').select('*').order('nama_lengkap', { ascending: true }),
      supabase.from('reminders').select('*').order('due_date'),
    ]);
    if (empRes.error) setError(empRes.error.message);
    if (remRes.error) setError(remRes.error.message);
    setEmployees(empRes.data ?? []);
    setReminders(remRes.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  const employeeNameById = useCallback(
    (id: string | null) => {
      if (!id) return null;
      const emp = employees.find((e) => e.id === id);
      return emp ? displayName(emp) : null;
    },
    [employees]
  );

  const incompleteCount = employees.filter((e) => getMissingFields(e).length > 0).length;
  const activeCount = employees.filter((e) => e.status === 'active').length;
  const onLeaveCount = employees.filter((e) => e.status === 'on_leave').length;
  const activeReminderCount = reminders.filter((r) => !r.completed).length;

  function handleView(emp: Employee) {
    setViewingEmployee(emp);
  }

  function handleEdit(emp: Employee) {
    setViewingEmployee(null);
    setEditingEmployee(emp);
    setFormOpen(true);
  }

  function handleAdd() {
    setEditingEmployee(null);
    setFormOpen(true);
  }

  async function handleDelete(id: string) {
    await supabase.from('employees').delete().eq('id', id);
    fetchData();
  }

  function handleSelectFromIncomplete(id: string) {
    const emp = employees.find((e) => e.id === id);
    if (emp) handleView(emp);
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-700 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onAuthSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">SPOG HR Dashboard</h1>
                <p className="text-xs text-slate-500 -mt-0.5">Manajemen Karyawan & Pengingat</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-slate-700">{user.email}</span>
                <span className="text-xs text-slate-400">
                  {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-700 rounded-full animate-spin"></div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && (
          <div className="space-y-6">
            <StatsCards
              totalEmployees={employees.length}
              incompleteCount={incompleteCount}
              activeCount={activeCount}
              onLeaveCount={onLeaveCount}
              activeReminderCount={activeReminderCount}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <IncompleteDataPanel employees={employees} onSelectEmployee={handleSelectFromIncomplete} />
              <RemindersPanel reminders={reminders} employeeNameById={employeeNameById} onDataChange={fetchData} />
            </div>

            <EmployeesTable
              employees={employees}
              onViewEmployee={handleView}
              onAddEmployee={handleAdd}
              onDeleteEmployee={handleDelete}
              onImport={() => setImportOpen(true)}
            />
          </div>
        )}
      </main>

      {formOpen && (
        <EmployeeFormModal
          employee={editingEmployee}
          onClose={() => { setFormOpen(false); setEditingEmployee(null); }}
          onSaved={() => { setFormOpen(false); setEditingEmployee(null); fetchData(); }}
        />
      )}

      {viewingEmployee && (
        <EmployeeDetailDrawer
          employee={viewingEmployee}
          onClose={() => setViewingEmployee(null)}
          onEdit={handleEdit}
          onDataChange={fetchData}
        />
      )}

      {importOpen && (
        <ImportModal
          existingNiks={employees.map((e) => e.nik).filter((n): n is string => !!n)}
          onClose={() => setImportOpen(false)}
          onImported={fetchData}
        />
      )}
    </div>
  );
}
