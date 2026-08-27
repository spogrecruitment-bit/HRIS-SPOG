import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Reminder, ReminderPriority } from '@/types';
import { Check, Trash2, Plus, Bell, Calendar, Flag, FileSpreadsheet } from 'lucide-react';
import { exportRemindersToExcel } from '@/lib/exportExcel';

interface Props {
  reminders: Reminder[];
  employeeNameById: (id: string | null) => string | null;
  onDataChange: () => void;
}

const PRIORITY_STYLES: Record<ReminderPriority, { bg: string; text: string; label: string }> = {
  high: { bg: 'bg-red-50', text: 'text-red-700', label: 'Tinggi' },
  medium: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'Sedang' },
  low: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Rendah' },
};

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + 'T00:00:00');
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDue(dateStr: string): { text: string; urgent: boolean } {
  const d = daysUntil(dateStr);
  if (d < 0) return { text: `Terlambat ${Math.abs(d)} hr`, urgent: true };
  if (d === 0) return { text: 'Hari ini', urgent: true };
  if (d === 1) return { text: 'Besok', urgent: false };
  if (d <= 7) return { text: `${d} hari lagi`, urgent: false };
  return { text: new Date(dateStr + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), urgent: false };
}

export default function RemindersPanel({ reminders, employeeNameById, onDataChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<ReminderPriority>('medium');
  const [submitting, setSubmitting] = useState(false);

  const sorted = [...reminders].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.due_date.localeCompare(b.due_date);
  });

  const active = sorted.filter((r) => !r.completed);
  const done = sorted.filter((r) => r.completed);

  async function toggleComplete(r: Reminder) {
    await supabase.from('reminders').update({ completed: !r.completed }).eq('id', r.id);
    onDataChange();
  }

  async function remove(id: string) {
    await supabase.from('reminders').delete().eq('id', id);
    onDataChange();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    setSubmitting(true);
    await supabase.from('reminders').insert({
      title: title.trim(),
      description: description.trim() || null,
      due_date: dueDate,
      priority,
      completed: false,
    });
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('medium');
    setShowForm(false);
    setSubmitting(false);
    onDataChange();
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <Bell className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Pengingat</h2>
            <p className="text-sm text-slate-500">{active.length} aktif</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportRemindersToExcel(reminders, employeeNameById)}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            title="Export ke Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Pengingat Baru
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="px-6 py-5 bg-slate-50 border-b border-slate-100 space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul pengingat"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Keterangan (opsional)"
            rows={2}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 resize-none"
          />
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1">Tanggal jatuh tempo</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                required
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1">Prioritas</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ReminderPriority)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">
              Batal
            </button>
            <button type="submit" disabled={submitting} className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 rounded-lg disabled:opacity-50 transition-colors">
              Tambah Pengingat
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-100">
        {sorted.length === 0 && (
          <div className="px-6 py-12 text-center text-slate-400 text-sm">Belum ada pengingat</div>
        )}
        {sorted.map((r) => {
          const due = formatDue(r.due_date);
          const prio = PRIORITY_STYLES[r.priority];
          const empName = r.employee_id ? employeeNameById(r.employee_id) : null;
          return (
            <div key={r.id} className={`flex items-start gap-4 px-6 py-4 group hover:bg-slate-50 transition-colors ${r.completed ? 'opacity-60' : ''}`}>
              <button
                onClick={() => toggleComplete(r)}
                className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  r.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 hover:border-emerald-400'
                }`}
              >
                {r.completed && <Check className="w-3 h-3 text-white" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium text-slate-900 ${r.completed ? 'line-through' : ''}`}>{r.title}</p>
                {r.description && <p className="text-sm text-slate-500 mt-0.5">{r.description}</p>}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${prio.bg} ${prio.text}`}>
                    <Flag className="w-3 h-3" />
                    {prio.label}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${due.urgent ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                    <Calendar className="w-3 h-3" />
                    {due.text}
                  </span>
                  {empName && (
                    <span className="text-xs text-slate-400">· {empName}</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => remove(r.id)}
                className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
        {done.length > 0 && active.length > 0 && (
          <div className="px-6 py-2 bg-slate-50 text-xs font-medium text-slate-400 uppercase tracking-wide">
            Selesai ({done.length})
          </div>
        )}
      </div>
    </div>
  );
}
