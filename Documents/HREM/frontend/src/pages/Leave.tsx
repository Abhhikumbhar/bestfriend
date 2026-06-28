import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { LeaveRequest, LeaveBalance } from '../types';
import { CalendarClock, Check, X, Loader2, Send, CalendarDays } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const leaveRequestSchema = z.object({
  leave_type: z.enum(['SICK', 'CASUAL', 'ANNUAL', 'MATERNITY', 'UNPAID']),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters')
}).refine((data) => new Date(data.start_date) <= new Date(data.end_date), {
  message: "Start date must be before or on end date",
  path: ['end_date']
});

type LeaveFields = z.infer<typeof leaveRequestSchema>;

export const Leave: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  
  // Dialog/Filter states
  const [filterStatus, setFilterStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  const isAdminOrHR = user?.role === 'ADMIN' || user?.role === 'HR_MANAGER';

  const fetchAdminLeaves = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/leaves${filterStatus ? `?status=${filterStatus}` : ''}`);
      setLeaves(res.data);
    } catch (err) {
      showToast('Failed to fetch leave requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeLeaves = async () => {
    setLoading(true);
    try {
      const balRes = await api.get('/leaves/me/balances');
      setBalances(balRes.data);

      const listRes = await api.get('/leaves/me');
      setLeaves(listRes.data);
    } catch (err) {
      showToast('Failed to fetch leave history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (isAdminOrHR) {
        fetchAdminLeaves();
      } else {
        fetchEmployeeLeaves();
      }
    }
  }, [user, filterStatus]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<LeaveFields>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      leave_type: 'ANNUAL',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date().toISOString().split('T')[0]
    }
  });

  // Apply Leave
  const onSubmit = async (data: LeaveFields) => {
    setSubmitting(true);
    try {
      await api.post('/leaves', data);
      showToast('Leave request submitted successfully', 'success');
      reset();
      fetchEmployeeLeaves();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to submit leave request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Approve or Reject Leave (Admin/HR)
  const handleProcessRequest = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    setApprovingId(id);
    try {
      await api.post(`/leaves/${id}/approve-reject`, { status });
      showToast(`Leave request ${status.toLowerCase()} successfully`, 'success');
      fetchAdminLeaves();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to process request', 'error');
    } finally {
      setApprovingId(null);
    }
  };

  if (loading && leaves.length === 0 && balances.length === 0) {
    return (
      <div className="flex items-center justify-center min-y-[50vh]">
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
            Leaves Approval Console
          </h1>
          <p className="text-xs text-slate-400">Review, approve, or reject employee leave applications.</p>
        </div>

        {/* Filter bar */}
        <div className="glass-card p-4 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            Filter Status:
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none text-slate-500 text-xs"
            >
              <option value="">All Applications</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Requests: {leaves.length}</span>
        </div>

        {/* Leaves Table */}
        <div className="glass-card rounded-xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                  <th className="pb-3">Employee</th>
                  <th className="pb-3">Period</th>
                  <th className="pb-3">Days</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Reason</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">No leave requests found.</td>
                  </tr>
                ) : (
                  leaves.map((l) => {
                    const empName = l.employee ? `${l.employee.first_name} ${l.employee.last_name}` : 'Unknown';
                    const empCode = l.employee ? l.employee.employee_id : 'Unknown';
                    const duration = (new Date(l.end_date).getTime() - new Date(l.start_date).getTime()) / (1000 * 3600 * 24) + 1;
                    return (
                      <tr key={l.id}>
                        <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">
                          {empName} <span className="text-[9px] text-slate-400 block font-normal font-mono">{empCode}</span>
                        </td>
                        <td className="py-3 text-slate-500">{l.start_date} to {l.end_date}</td>
                        <td className="py-3 font-bold">{duration} days</td>
                        <td className="py-3 font-medium">{l.leave_type}</td>
                        <td className="py-3 text-slate-500 max-w-xs truncate" title={l.reason}>{l.reason}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                            l.status === 'APPROVED'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : l.status === 'REJECTED'
                              ? 'bg-rose-500/10 text-rose-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {l.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {l.status === 'PENDING' ? (
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => handleProcessRequest(l.id, 'APPROVED')}
                                disabled={approvingId === l.id}
                                className="p-1 rounded bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 hover:text-emerald-500"
                                title="Approve Leave"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleProcessRequest(l.id, 'REJECTED')}
                                disabled={approvingId === l.id}
                                className="p-1 rounded bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 text-rose-500 hover:text-rose-400"
                                title="Reject Leave"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-semibold">Processed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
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
          Leave Planner & Request
        </h1>
        <p className="text-xs text-slate-400">File leave requests and check your remaining balance metrics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: balance meters & request form */}
        <div className="space-y-6">
          
          {/* Balance Summary */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Leave Balance Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              {balances.map((bal) => (
                <div key={bal.leave_type} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/40">
                  <span className="text-[9px] text-slate-400 font-bold uppercase">{bal.leave_type}</span>
                  <h4 className="text-lg font-black text-slate-700 dark:text-white mt-1">{bal.remaining} <span className="text-[9px] font-normal text-slate-400">days</span></h4>
                </div>
              ))}
            </div>
          </div>

          {/* Leave request form */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Apply for Leave</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Type */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-slate-500">Leave Type</label>
                <select
                  {...register('leave_type')}
                  className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-200"
                >
                  <option value="ANNUAL">Annual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="CASUAL">Casual Leave</option>
                  <option value="MATERNITY">Maternity Leave</option>
                  <option value="UNPAID">Unpaid Leave</option>
                </select>
              </div>

              {/* Start & End Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-slate-500">Start Date</label>
                  <input
                    type="date"
                    {...register('start_date')}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                  />
                  {errors.start_date && <span className="text-[9px] text-rose-500 font-bold">{errors.start_date.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-slate-500">End Date</label>
                  <input
                    type="date"
                    {...register('end_date')}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                  />
                  {errors.end_date && <span className="text-[9px] text-rose-500 font-bold">{errors.end_date.message}</span>}
                </div>
              </div>

              {/* Reason */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-slate-500">Reason / Details</label>
                <textarea
                  rows={3}
                  placeholder="Explain the reason for requesting leave..."
                  {...register('reason')}
                  className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                />
                {errors.reason && <span className="text-[9px] text-rose-500 font-bold">{errors.reason.message}</span>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Submit Leave Application
              </button>
            </form>
          </div>

        </div>

        {/* Right column: history list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Applied Leave Requests History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="pb-3">Requested Period</th>
                    <th className="pb-3">Leave Category</th>
                    <th className="pb-3">Duration</th>
                    <th className="pb-3">Reason</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {leaves.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">No leave requests found.</td>
                    </tr>
                  ) : (
                    leaves.map((l) => {
                      const duration = (new Date(l.end_date).getTime() - new Date(l.start_date).getTime()) / (1000 * 3600 * 24) + 1;
                      return (
                        <tr key={l.id}>
                          <td className="py-3 text-slate-700 dark:text-slate-300 font-semibold">{l.start_date} to {l.end_date}</td>
                          <td className="py-3 font-medium">{l.leave_type}</td>
                          <td className="py-3 font-bold">{duration} days</td>
                          <td className="py-3 text-slate-500 max-w-xs truncate" title={l.reason}>{l.reason}</td>
                          <td className="py-3 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                              l.status === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-500'
                                : l.status === 'REJECTED'
                                ? 'bg-rose-500/10 text-rose-500'
                                : 'bg-amber-500/10 text-amber-500'
                            }`}>
                              {l.status}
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
        </div>

      </div>

    </div>
  );
};
