import { Users, AlertTriangle, UserCheck, CalendarClock } from 'lucide-react';

interface Props {
  totalEmployees: number;
  incompleteCount: number;
  activeCount: number;
  onLeaveCount: number;
  activeReminderCount: number;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  sublabel?: string;
}

function StatCard({ label, value, icon, color, bgColor, sublabel }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
          {sublabel && <p className="text-xs text-slate-400 mt-1">{sublabel}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bgColor} ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function StatsCards({ totalEmployees, incompleteCount, activeCount, onLeaveCount, activeReminderCount }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Total Karyawan"
        value={totalEmployees}
        icon={<Users className="w-5 h-5" />}
        color="text-slate-700"
        bgColor="bg-slate-100"
        sublabel={`${activeCount} aktif, ${onLeaveCount} cuti`}
      />
      <StatCard
        label="Data Belum Lengkap"
        value={incompleteCount}
        icon={<AlertTriangle className="w-5 h-5" />}
        color="text-amber-600"
        bgColor="bg-amber-50"
        sublabel={incompleteCount > 0 ? 'Perlu dilengkapi' : 'Semua lengkap'}
      />
      <StatCard
        label="Pengingat Aktif"
        value={activeReminderCount}
        icon={<CalendarClock className="w-5 h-5" />}
        color="text-blue-600"
        bgColor="bg-blue-50"
        sublabel="Menunggu tindakan"
      />
      <StatCard
        label="Sedang Cuti"
        value={onLeaveCount}
        icon={<UserCheck className="w-5 h-5" />}
        color="text-emerald-600"
        bgColor="bg-emerald-50"
        sublabel="Tidak masuk kerja"
      />
    </div>
  );
}
