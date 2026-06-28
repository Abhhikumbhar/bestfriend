import React, { useState } from 'react';
import { FileSpreadsheet, Download, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';

export const Reports: React.FC = () => {
  const { showToast } = useToast();

  // State configurations for filters
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [leaveStatus, setLeaveStatus] = useState('');
  const [payMonth, setPayMonth] = useState(new Date().getMonth() + 1);
  const [payYear, setPayYear] = useState(new Date().getFullYear());

  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);

  const downloadReport = async (endpoint: string, filename: string, idx: number) => {
    setDownloadingIdx(idx);
    try {
      const response = await api.get(endpoint, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast(`${filename} downloaded successfully`, 'success');
    } catch (err) {
      showToast('Failed to download report', 'error');
    } finally {
      setDownloadingIdx(null);
    }
  };

  const reportsList = [
    {
      title: 'Employees Directory Master Roll',
      desc: 'Complete list of active and terminated workers with personal profiles, salary details, and department allocations.',
      endpoint: '/reports/employees/export',
      filename: 'employees_report.csv',
      controls: null
    },
    {
      title: 'Daily Attendance timesheets Log',
      desc: 'Timesheet records listing employee check-in and check-out logs and status categories for a chosen date.',
      endpoint: `/reports/attendance/export?log_date=${attDate}`,
      filename: `attendance_report_${attDate}.csv`,
      controls: (
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-500 font-semibold">
          Date:
          <input
            type="date"
            value={attDate}
            onChange={(e) => setAttDate(e.target.value)}
            className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none dark:text-slate-200"
          />
        </div>
      )
    },
    {
      title: 'Leaves Applications Archive',
      desc: 'Historical list of all submitted, approved, or rejected leave requests with reasons and total durations.',
      endpoint: `/reports/leaves/export${leaveStatus ? `?status=${leaveStatus}` : ''}`,
      filename: `leaves_report${leaveStatus ? `_${leaveStatus.toLowerCase()}` : ''}.csv`,
      controls: (
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-500 font-semibold">
          Status:
          <select
            value={leaveStatus}
            onChange={(e) => setLeaveStatus(e.target.value)}
            className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none dark:text-slate-200"
          >
            <option value="">All Applications</option>
            <option value="PENDING">Pending Only</option>
            <option value="APPROVED">Approved Only</option>
            <option value="REJECTED">Rejected Only</option>
          </select>
        </div>
      )
    },
    {
      title: 'Monthly Payroll statements Ledger',
      desc: 'Billing statements detailing basic salary, bonuses, deductions and paid net pay totals for a cycle.',
      endpoint: `/reports/payroll/export?month=${payMonth}&year=${payYear}`,
      filename: `payroll_report_${payMonth}_${payYear}.csv`,
      controls: (
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-500 font-semibold">
          Cycle:
          <select
            value={payMonth}
            onChange={(e) => setPayMonth(parseInt(e.target.value))}
            className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none dark:text-slate-200"
          >
            {[...Array(12)].map((_, i) => (
              <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString([], { month: 'short' })}</option>
            ))}
          </select>
          <select
            value={payYear}
            onChange={(e) => setPayYear(parseInt(e.target.value))}
            className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none dark:text-slate-200"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      )
    },
    {
      title: 'Department Headcounts and Manager list',
      desc: 'List of corporate departments, current heads of staff, and total active headcounts.',
      endpoint: '/reports/departments/export',
      filename: 'departments_report.csv',
      controls: null
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          SaaS Export Console
        </h1>
        <p className="text-xs text-slate-400">Download formatted CSV reports spreadsheets for auditing and archiving.</p>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportsList.map((rep, idx) => (
          <div key={idx} className="glass-card p-6 rounded-xl flex flex-col justify-between gap-6 border border-slate-200/50 dark:border-slate-800/50">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-600 dark:text-blue-400">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 tracking-tight">{rep.title}</h3>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed min-h-[40px]">
                {rep.desc}
              </p>
              {rep.controls}
            </div>

            <button
              onClick={() => downloadReport(rep.endpoint, rep.filename, idx)}
              disabled={downloadingIdx === idx}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors mt-2 shadow-md shadow-blue-500/10"
            >
              {downloadingIdx === idx ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              {downloadingIdx === idx ? 'Downloading...' : 'Download CSV Spreadsheet'}
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};
