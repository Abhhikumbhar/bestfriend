import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { DashboardData, Attendance, LeaveBalance, Payroll } from '../types';
import { motion } from 'framer-motion';
import {
  Users,
  FolderTree,
  CalendarCheck,
  CalendarDays,
  FileSpreadsheet,
  Clock,
  Briefcase,
  AlertCircle,
  TrendingUp,
  Download,
  Calendar,
  CheckCircle2,
  CalendarOff
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);

  // Admin Data State
  const [adminData, setAdminData] = useState<DashboardData | null>(null);

  // Employee Data State
  const [clockedIn, setClockedIn] = useState(false);
  const [todayRecord, setTodayRecord] = useState<Attendance | null>(null);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [history, setHistory] = useState<Payroll[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);

  const isAdminOrHR = user?.role === 'ADMIN' || user?.role === 'HR_MANAGER';

  const fetchAdminData = async () => {
    try {
      const res = await api.get('/dashboard/metrics');
      setAdminData(res.data);
    } catch (err) {
      showToast('Failed to fetch dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeData = async () => {
    try {
      const today = new Date();
      // Fetch leaves
      const balRes = await api.get('/leaves/me/balances');
      setBalances(balRes.data);

      // Fetch payroll history
      const payRes = await api.get('/payroll/history/me');
      setHistory(payRes.data);

      // Fetch attendance
      const attRes = await api.get(`/attendance/me/monthly?year=${today.getFullYear()}&month=${today.getMonth() + 1}`);
      setAttendanceRecords(attRes.data.records);

      // Check check-in status
      const todayStr = today.toISOString().split('T')[0];
      const match = attRes.data.records.find((r: Attendance) => r.date === todayStr);
      if (match) {
        setTodayRecord(match);
        setClockedIn(!!match.check_in && !match.check_out);
      } else {
        setTodayRecord(null);
        setClockedIn(false);
      }
    } catch (err) {
      showToast('Failed to load employee dashboard details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setLoading(true);
      if (isAdminOrHR) {
        fetchAdminData();
      } else {
        fetchEmployeeData();
      }
    }
  }, [user]);

  // Employee clock actions
  const handleClockIn = async () => {
    try {
      const res = await api.post('/attendance/check-in');
      setTodayRecord(res.data);
      setClockedIn(true);
      showToast('Clock in recorded successfully', 'success');
      fetchEmployeeData(); // Refresh details
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to clock in', 'error');
    }
  };

  const handleClockOut = async () => {
    try {
      const res = await api.post('/attendance/check-out');
      setTodayRecord(res.data);
      setClockedIn(false);
      showToast(`Clock out recorded. Total hours worked: ${res.data.working_hours} hours.`, 'success');
      fetchEmployeeData(); // Refresh details
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to clock out', 'error');
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 lg:col-span-2 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  // --- 1. ADMIN & HR DASHBOARD VIEW ---
  if (isAdminOrHR && adminData) {
    const { kpis, charts, activity_feed } = adminData;
    return (
      <div className="space-y-6">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
              Dashboard Overview
            </h1>
            <p className="text-xs text-slate-400">Real-time SaaS analytics overview.</p>
          </div>
          <div className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-slate-500">
            📊 Calendar Date: {new Date().toLocaleDateString([], { dateStyle: 'long' })}
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 border border-blue-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">Total Employees</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{kpis.total_employees}</h3>
              <p className="text-[10px] text-slate-400 mt-1">{kpis.active_employees} active • {kpis.on_leave_employees} on leave</p>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-500/20">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">Departments</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{kpis.departments_count}</h3>
              <p className="text-[10px] text-slate-400 mt-1">Structured organizational units</p>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 border border-amber-500/20">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">Today's Attendance</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{kpis.today_attendance_rate}%</h3>
              <p className="text-[10px] text-slate-400 mt-1">{kpis.today_attendance_count} checked-in workers</p>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 border border-indigo-500/20">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">Pending Leaves</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{kpis.pending_leaves_count}</h3>
              <p className="text-[10px] text-rose-500 dark:text-rose-400 font-bold mt-1">Requires review actions</p>
            </div>
          </div>

        </div>

        {/* Charts & Graphs Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Stacked Attendance & Payroll Trends */}
          <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Daily Attendance Rate Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.attendance_trends}>
                  <defs>
                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="present" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPresent)" name="Checked In" />
                  <Area type="monotone" dataKey="late" stroke="#f59e0b" fillOpacity={0} name="Late Entry" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Distribution Pie */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Department Share Splits</h3>
            <div className="h-64 flex flex-col justify-between">
              {charts.department_distribution.length === 0 ? (
                <div className="flex items-center justify-center h-full text-xs text-slate-400">No department data</div>
              ) : (
                <>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={charts.department_distribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {charts.department_distribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {charts.department_distribution.map((dept, idx) => (
                      <div key={dept.code} className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                        {dept.name} ({dept.value})
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Monthly Payroll Expenses Chart */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Monthly Payroll Expenditures</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.payroll_trends}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, 'Expense']} />
                  <Bar dataKey="expense" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Payout Amount" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Audit Activities Feed */}
          <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Recent Audit logs Activity Feed</h3>
            <div className="flow-root overflow-y-auto max-h-64 pr-2">
              <ul className="-mb-8">
                {activity_feed.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No logs logged yet</div>
                ) : (
                  activity_feed.map((feed, feedIdx) => (
                    <li key={feed.id}>
                      <div className="relative pb-8">
                        {feedIdx !== activity_feed.length - 1 ? (
                          <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
                        ) : null}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className="h-8 w-8 rounded-full bg-blue-100 dark:bg-slate-800 flex items-center justify-center ring-4 ring-white dark:ring-[#0c1220] text-blue-600 dark:text-blue-400">
                              <Clock className="w-4 h-4" />
                            </span>
                          </div>
                          <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-bold text-slate-800 dark:text-slate-200">{feed.user}</span>{' '}
                                {feed.action.toLowerCase().replace('_', ' ')}: <span className="font-medium text-slate-700 dark:text-slate-300">{feed.details}</span>
                              </p>
                            </div>
                            <div className="text-right text-[10px] font-medium whitespace-nowrap text-slate-400">
                              {new Date(feed.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

        </div>

      </div>
    );
  }

  // --- 2. EMPLOYEE DASHBOARD VIEW ---
  const todayStr = new Date().toLocaleDateString([], { dateStyle: 'long' });
  const checkInTime = todayRecord?.check_in
    ? new Date(todayRecord.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;
  const checkOutTime = todayRecord?.check_out
    ? new Date(todayRecord.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="space-y-6">

      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Personal Dashboard
          </h1>
          <p className="text-xs text-slate-400">Welcome to your workstation panel.</p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-slate-500">
          📅 Today: {todayStr}
        </div>
      </div>

      {/* Clocking Quick Action & Balance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Clock In Out Card */}
        <div className="glass-card p-6 rounded-xl flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Daily Attendance Clock</h3>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${clockedIn
                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                : todayRecord?.check_out
                  ? 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                  : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
              }`}>
              {clockedIn ? 'Active' : todayRecord?.check_out ? 'Logged Out' : 'Not Started'}
            </span>
          </div>

          <div className="text-center py-4 space-y-1">
            <h4 className="text-3xl font-black tracking-tight text-slate-700 dark:text-slate-300">
              {todayRecord?.working_hours ? `${todayRecord.working_hours} hrs` : '0.00 hrs'}
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Hours Worked Today</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleClockIn}
              disabled={clockedIn || !!todayRecord?.check_out}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Clock In
            </button>
            <button
              onClick={handleClockOut}
              disabled={!clockedIn || !!todayRecord?.check_out}
              className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <CalendarOff className="w-4 h-4" /> Clock Out
            </button>
          </div>

          {/* Clock stamp logs */}
          <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800 text-center text-xs mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/40">
            <div>
              <p className="text-[10px] text-slate-400">Clock In</p>
              <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{checkInTime || '--:--'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">Clock Out</p>
              <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{checkOutTime || '--:--'}</p>
            </div>
          </div>
        </div>

        {/* Leave Balances meters */}
        <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Leave Balance Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {balances.map((bal) => (
              <div key={bal.leave_type} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/40 flex flex-col justify-between">
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wide">{bal.leave_type}</span>
                <div className="mt-3">
                  <h4 className="text-xl font-black text-slate-800 dark:text-white">{bal.remaining} <span className="text-[10px] font-normal text-slate-400">days</span></h4>
                  <p className="text-[9px] text-slate-400 mt-1">Used: {bal.used} / {bal.allocated}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Attendance Calendar & Payslips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Attendance Calendar Log Widget */}
        <div className="glass-card p-6 rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">This Month's Timesheet Logs</h3>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {attendanceRecords.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">No attendance logged this month</div>
            ) : (
              attendanceRecords.map((rec) => (
                <div key={rec.id} className="flex justify-between items-center p-2 rounded bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/20 text-xs">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{rec.date}</span>
                    <p className="text-[9px] text-slate-400 mt-0.5">
                      {rec.check_in ? new Date(rec.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'} -{' '}
                      {rec.check_out ? new Date(rec.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${rec.status === 'PRESENT'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-500'
                      : rec.status === 'LATE'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-500'
                    }`}>
                    {rec.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Payslips Download Box */}
        <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Recent Payslip History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold">
                  <th className="pb-3">Period</th>
                  <th className="pb-3">Basic Salary</th>
                  <th className="pb-3">Bonus</th>
                  <th className="pb-3">Deductions</th>
                  <th className="pb-3">Net Pay</th>
                  <th className="pb-3 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">No payslips generated yet</td>
                  </tr>
                ) : (
                  history.slice(0, 5).map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">{String(pay.month).padStart(2, '0')}/{pay.year}</td>
                      <td className="py-3 text-slate-600 dark:text-slate-400">${pay.basic_salary.toLocaleString()}</td>
                      <td className="py-3 text-emerald-500">+${pay.bonus.toLocaleString()}</td>
                      <td className="py-3 text-rose-500">-${pay.deductions.toLocaleString()}</td>
                      <td className="py-3 font-bold text-slate-800 dark:text-slate-200">${pay.net_salary.toLocaleString()}</td>
                      <td className="py-3 text-right">
                        {pay.payslip_path ? (
                          <a
                            href={`http://localhost:8000${pay.payslip_path}`}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-500 font-bold hover:underline"
                          >
                            <Download className="w-3.5 h-3.5" /> Download
                          </a>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold">Generating...</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
