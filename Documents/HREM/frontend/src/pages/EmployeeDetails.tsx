import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Employee, Attendance, LeaveRequest, LeaveBalance, Payroll } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import {
  User,
  CalendarClock,
  CalendarOff,
  Receipt,
  FileText,
  Upload,
  ArrowLeft,
  Loader2,
  Calendar,
  Download,
  Mail,
  Phone,
  FileTextIcon
} from 'lucide-react';

type TabType = 'profile' | 'attendance' | 'leaves' | 'payroll' | 'documents';

export const EmployeeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('profile');

  // Sub-modules data state
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [leaveRecords, setLeaveRecords] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [payrollRecords, setPayrollRecords] = useState<Payroll[]>([]);

  // Form states for file upload
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [documentName, setDocumentName] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const fetchEmployeeDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/employees/${id}`);
      setEmployee(res.data);

      // Pre-fetch related logs
      const today = new Date();

      const attRes = await api.get(`/attendance/employee/${id}/monthly?year=${today.getFullYear()}&month=${today.getMonth() + 1}`);
      setAttendanceRecords(attRes.data.records);

      const leaveRes = await api.get(`/leaves?employee_id=${id}`);
      setLeaveRecords(leaveRes.data);

      const balRes = await api.get(`/leaves/employee/${id}/balances`);
      setLeaveBalances(balRes.data);

      const payRes = await api.get(`/payroll/history/employee/${id}`);
      setPayrollRecords(payRes.data);

    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to load employee details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchEmployeeDetails();
    }
  }, [id]);

  // Avatar Upload Handler
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingAvatar(true);
    try {
      await api.post(`/employees/${id}/upload-avatar`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      showToast('Profile photo updated', 'success');
      fetchEmployeeDetails();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to upload photo', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Document Upload Handler
  const handleDocUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    const fileInput = (e.currentTarget.elements.namedItem('docFile') as HTMLInputElement);
    const file = fileInput.files?.[0];

    if (!file || !documentName.trim()) {
      showToast('Please provide a document title and file', 'warning');
      return;
    }

    formData.append('file', file);
    setUploadingDoc(true);
    try {
      await api.post(`/employees/${id}/upload-doc?document_name=${encodeURIComponent(documentName)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      showToast('Document uploaded successfully', 'success');
      setDocumentName('');
      fileInput.value = '';
      fetchEmployeeDetails();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to upload document', 'error');
    } finally {
      setUploadingDoc(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-24 glass-card rounded-xl">
        <p className="text-sm text-slate-400">Employee profile not found</p>
        <Link to="/employees" className="text-xs text-blue-600 font-bold hover:underline mt-2 inline-block">
          Back to Employee directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Back navigation */}
      {(user?.role === 'ADMIN' || user?.role === 'HR_MANAGER') && (
        <Link
          to="/employees"
          className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </Link>
      )}

      {/* Header Info Panel */}
      <div className="glass-card p-6 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-6">

          {/* Avatar frame */}
          <div className="relative group">
            <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-600 dark:text-blue-400 font-black text-2xl flex items-center justify-center overflow-hidden">
              {employee.profile_picture_url ? (
                <img
                  src={`http://localhost:8000${employee.profile_picture_url}`}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                `${employee.first_name[0]}${employee.last_name[0]}`
              )}
            </div>
            {/* Upload trigger overlay */}
            <label className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity text-white text-[10px] font-bold">
              <Upload className="w-4 h-4 mr-1" /> Edit Photo
              <input type="file" onChange={handleAvatarUpload} className="hidden" accept="image/*" />
            </label>
          </div>

          <div className="text-center md:text-left space-y-1">
            <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              {employee.first_name} {employee.last_name}
            </h1>
            <p className="text-xs font-bold text-blue-600 dark:text-blue-400">{employee.job_title}</p>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider font-mono">
              Employee ID: {employee.employee_id} • Status: {employee.status}
            </p>
          </div>
        </div>

        {employee.department && (
          <div className="px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Department</p>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{employee.department.name}</span>
          </div>
        )}
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-4 scrollbar-none">
        {[
          { id: 'profile', label: 'Personal Profile', icon: <User className="w-4 h-4" /> },
          { id: 'attendance', label: 'Attendance logs', icon: <CalendarClock className="w-4 h-4" /> },
          { id: 'leaves', label: 'Vacation history', icon: <CalendarOff className="w-4 h-4" /> },
          { id: 'payroll', label: 'Salary payslips', icon: <Receipt className="w-4 h-4" /> },
          { id: 'documents', label: 'Attachments', icon: <FileText className="w-4 h-4" /> }
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-1.5 pb-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${active
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panel displays */}
      <div className="mt-4">

        {/* Tab 1: Personal Profile */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-xl space-y-4">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Contact Information</h3>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Work Email</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">{employee.work_email || 'Unassigned'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Personal Email</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">{employee.personal_email || 'Unspecified'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Phone Number</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">{employee.phone || 'Unspecified'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-xl space-y-4">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Employment Information</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-[10px] text-slate-400">Job Title</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{employee.job_title}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Date of Hire</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{employee.hire_date}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Monthly Compensation</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">${employee.salary.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Attendance History */}
        {activeTab === 'attendance' && (
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Attendance Log Timesheets</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Clock In</th>
                    <th className="pb-3">Clock Out</th>
                    <th className="pb-3">Hours Worked</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {attendanceRecords.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">No logs found this month</td>
                    </tr>
                  ) : (
                    attendanceRecords.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">{r.date}</td>
                        <td className="py-3 text-slate-500">{r.check_in ? new Date(r.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</td>
                        <td className="py-3 text-slate-500">{r.check_out ? new Date(r.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</td>
                        <td className="py-3">{r.working_hours} hours</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${r.status === 'PRESENT'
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
        )}

        {/* Tab 3: Leave Requests History */}
        {activeTab === 'leaves' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Balances list */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Leave Balance Meters</h3>
              <div className="grid grid-cols-1 gap-4">
                {leaveBalances.map((bal) => (
                  <div key={bal.leave_type} className="glass-card p-4 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{bal.leave_type}</p>
                      <h4 className="text-base font-black text-slate-800 dark:text-white mt-1">{bal.remaining} <span className="text-[10px] font-normal text-slate-400">days left</span></h4>
                    </div>
                    <div className="text-right text-[10px] text-slate-400">
                      Allocated: {bal.allocated}<br />Used: {bal.used}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Leave applications table */}
            <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Applied Leave Vacation Requests</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                      <th className="pb-3">Period</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Days</th>
                      <th className="pb-3">Reason</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                    {leaveRecords.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400">No leave requests found</td>
                      </tr>
                    ) : (
                      leaveRecords.map((l) => {
                        const duration = (new Date(l.end_date).getTime() - new Date(l.start_date).getTime()) / (1000 * 3600 * 24) + 1;
                        return (
                          <tr key={l.id}>
                            <td className="py-3 text-slate-700 dark:text-slate-300 font-semibold">{l.start_date} to {l.end_date}</td>
                            <td className="py-3 font-medium">{l.leave_type}</td>
                            <td className="py-3 font-bold">{duration} days</td>
                            <td className="py-3 text-slate-500 max-w-xs truncate" title={l.reason}>{l.reason}</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${l.status === 'APPROVED'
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
        )}

        {/* Tab 4: Payroll History */}
        {activeTab === 'payroll' && (
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Payroll Payslips History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="pb-3">Period</th>
                    <th className="pb-3">Basic Salary</th>
                    <th className="pb-3">Bonus</th>
                    <th className="pb-3">Deductions</th>
                    <th className="pb-3">Net pay</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {payrollRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">No payslips generated yet</td>
                    </tr>
                  ) : (
                    payrollRecords.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 text-slate-700 dark:text-slate-300 font-semibold">{String(p.month).padStart(2, '0')}/{p.year}</td>
                        <td className="py-3">${p.basic_salary.toLocaleString()}</td>
                        <td className="py-3 text-emerald-500">+${p.bonus.toLocaleString()}</td>
                        <td className="py-3 text-rose-500">-${p.deductions.toLocaleString()}</td>
                        <td className="py-3 font-bold">${p.net_salary.toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${p.status === 'PAID'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-amber-500/10 text-amber-500'
                            }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {p.payslip_path ? (
                            <a
                              href={`http://localhost:8000${p.payslip_path}`}
                              download
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-500 font-bold hover:underline"
                            >
                              <Download className="w-3.5 h-3.5" /> Download
                            </a>
                          ) : (
                            <span className="text-[10px] text-slate-400">Generating...</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Documents / Attachments */}
        {activeTab === 'documents' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Upload file card */}
            <div className="glass-card p-6 rounded-xl space-y-4 h-fit">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Attach Document</h3>
              <form onSubmit={handleDocUpload} className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-slate-400">Document Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Work Contract, ID card"
                    value={documentName}
                    onChange={(e) => setDocumentName(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-slate-400">Upload File (PDF/Docs)</label>
                  <input
                    type="file"
                    name="docFile"
                    className="w-full text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 p-4 rounded-lg cursor-pointer bg-slate-50/50 dark:bg-slate-900/10 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadingDoc}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-75"
                >
                  {uploadingDoc ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Attach File
                </button>
              </form>
            </div>

            {/* List attachments */}
            <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Attached Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {employee.documents && employee.documents.length === 0 ? (
                  <div className="col-span-2 py-12 text-center text-xs text-slate-400">No attached files found</div>
                ) : (
                  employee.documents?.map((doc, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/40 flex items-start gap-3">
                      <div className="w-10 h-10 rounded bg-blue-100 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                        <FileTextIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate" title={doc.name}>
                          {doc.name}
                        </h4>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}</span>
                        <a
                          href={`http://localhost:8000${doc.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-500 font-bold hover:underline mt-2"
                        >
                          <Download className="w-3 h-3" /> View/Download
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
