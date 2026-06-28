import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { Attendance } from '../types';
import { CalendarRange, CalendarCheck, Clock, CheckCircle2, CalendarOff, Loader2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Admin stats state
  const [dailyLogs, setDailyLogs] = useState<Attendance[]>([]);
  const [trends, setTrends] = useState<any[]>([]);

  // Employee logs state
  const [employeeSummary, setEmployeeSummary] = useState<any>(null);
  const [clockedIn, setClockedIn] = useState(false);
  const [todayRecord, setTodayRecord] = useState<Attendance | null>(null);

  const isAdminOrHR = user?.role === 'ADMIN' || user?.role === 'HR_MANAGER';

  const fetchAdminAttendance = async () => {
    setLoading(true);
    try {
      const logRes = await api.get(`/attendance/daily?log_date=${selectedDate}`);
      setDailyLogs(logRes.data);

      const trendRes = await api.get('/attendance/trends/chart-data?limit=7');
      setTrends(trendRes.data);
    } catch (err) {
      showToast('Failed to load daily attendance sheets', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeAttendance = async () => {
    setLoading(true);
    try {
      const today = new Date();
      const res = await api.get(`/attendance/me/monthly?year=${today.getFullYear()}&month=${today.getMonth() + 1}`);
      setEmployeeSummary(res.data);

      // Extract today record
      const todayStr = today.toISOString().split('T')[0];
      const match = res.data.records.find((r: Attendance) => r.date === todayStr);
      if (match) {
        setTodayRecord(match);
        setClockedIn(!!match.check_in && !match.check_out);
      } else {
        setTodayRecord(null);
        setClockedIn(false);
      }
    } catch (err) {
      showToast('Failed to load monthly attendance sheet', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (isAdminOrHR) {
        fetchAdminAttendance();
      } else {
        fetchEmployeeAttendance();
      }
    }
  }, [user, selectedDate]);

  const handleClockIn = async () => {
    try {
      await api.post('/attendance/check-in');
      showToast('Clock in recorded successfully', 'success');
      fetchEmployeeAttendance();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to clock in', 'error');
    }
  };

  const handleClockOut = async () => {
    try {
      const res = await api.post('/attendance/check-out');
      showToast(`Clock out recorded. Hours worked: ${res.data.working_hours} hours.`, 'success');
      fetchEmployeeAttendance();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to clock out', 'error');
    }
  };

  if (loading && !employeeSummary && dailyLogs.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // --- 1. ADMIN & HR VIEW ---
  if (isAdminOrHR) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Timesheets Console
          </h1>
          <p className="text-xs text-slate-400">View and audit daily check-in sheets and weekly analytics.</p>
        </div>

        {/* Date Selector & Search Filters */}
        <div className="glass-card p-4 rounded-xl flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CalendarCheck className="w-4 h-4 text-blue-500" />
            Audit Date:
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none dark:text-slate-200"
            />
          </div>
          <div className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">
            Total Logs Checked: {dailyLogs.length}
          </div>
        </div>

        {/* Daily logs Table */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-card rounded-xl overflow-hidden lg:col-span-2 border border-slate-200/50 dark:border-slate-800/50 p-4 space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Daily Attendance Register</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="pb-3">Employee</th>
                    <th className="pb-3">Clock In</th>
                    <th className="pb-3">Clock Out</th>
                    <th className="pb-3">Hours Worked</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {dailyLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">No logs clocked for this date.</td>
                    </tr>
                  ) : (
                    dailyLogs.map((log) => {
                      const empName = log.employee ? `${log.employee.first_name} ${log.employee.last_name}` : 'Unknown';
                      const empCode = log.employee ? log.employee.employee_id : 'Unknown';
                      return (
                        <tr key={log.id}>
                          <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">
                            {empName} <span className="text-[9px] text-slate-400 block font-normal font-mono">{empCode}</span>
                          </td>
                          <td className="py-3 text-slate-500">{log.check_in ? new Date(log.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</td>
                          <td className="py-3 text-slate-500">{log.check_out ? new Date(log.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</td>
                          <td className="py-3">{log.working_hours} hrs</td>
                          <td className="py-3 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                              log.status === 'PRESENT'
                                ? 'bg-emerald-500/10 text-emerald-500'
                                : log.status === 'LATE'
                                ? 'bg-amber-500/10 text-amber-500'
                                : 'bg-rose-500/10 text-rose-500'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Weekly Trends bar */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Weekly Attendance Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trends}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="present" fill="#3b82f6" name="Checked In" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="late" fill="#f59e0b" name="Late" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. EMPLOYEE VIEW ---
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          My Attendance Timesheet
        </h1>
        <p className="text-xs text-slate-400">Clock daily hours and track your monthly calendars.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Clock widget */}
        <div className="glass-card p-6 rounded-xl flex flex-col justify-between gap-6 h-fit">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Clock Controls</h3>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
              clockedIn
                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
            }`}>
              {clockedIn ? 'Active clock' : 'Standby'}
            </span>
          </div>

          <div className="text-center py-6">
            <h2 className="text-4xl font-black text-slate-800 dark:text-white">
              {todayRecord?.working_hours ? `${todayRecord.working_hours} hrs` : '0.00 hrs'}
            </h2>
            <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold mt-1">Logged working hours today</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleClockIn}
              disabled={clockedIn || !!todayRecord?.check_out}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 font-semibold text-xs rounded-lg flex items-center justify-center gap-1"
            >
              <CheckCircle2 className="w-4 h-4" /> Clock In
            </button>
            <button
              onClick={handleClockOut}
              disabled={!clockedIn || !!todayRecord?.check_out}
              className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-50 font-semibold text-xs rounded-lg flex items-center justify-center gap-1"
            >
              <CalendarOff className="w-4 h-4" /> Clock Out
            </button>
          </div>
        </div>

        {/* Monthly Summary & calendar list */}
        <div className="lg:col-span-2 space-y-6">
          {employeeSummary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="glass-card p-4 rounded-lg">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Present Days</span>
                <h4 className="text-xl font-black text-slate-800 dark:text-white mt-1">{employeeSummary.present_count}</h4>
              </div>
              <div className="glass-card p-4 rounded-lg">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Late Entries</span>
                <h4 className="text-xl font-black text-amber-500 mt-1">{employeeSummary.late_count}</h4>
              </div>
              <div className="glass-card p-4 rounded-lg">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Half Days</span>
                <h4 className="text-xl font-black text-slate-500 mt-1">{employeeSummary.half_day_count}</h4>
              </div>
              <div className="glass-card p-4 rounded-lg">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Total Hours</span>
                <h4 className="text-xl font-black text-blue-500 mt-1">{employeeSummary.total_working_hours} hrs</h4>
              </div>
            </div>
          )}

          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Calendar Timesheet Ledger</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Clock In</th>
                    <th className="pb-3">Clock Out</th>
                    <th className="pb-3">Duration</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {employeeSummary?.records.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">No logs found this month</td>
                    </tr>
                  ) : (
                    employeeSummary?.records.map((r: Attendance) => (
                      <tr key={r.id}>
                        <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">{r.date}</td>
                        <td className="py-3 text-slate-500">{r.check_in ? new Date(r.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</td>
                        <td className="py-3 text-slate-500">{r.check_out ? new Date(r.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</td>
                        <td className="py-3">{r.working_hours} hours</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                            r.status === 'PRESENT'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : r.status === 'LATE'
                              ? 'bg-amber-500/10 text-amber-500'
                              : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {r.status}
                          </span>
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
    </div>
  );
};
