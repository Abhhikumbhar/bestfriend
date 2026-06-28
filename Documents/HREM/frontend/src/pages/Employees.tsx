import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Employee, Department } from '../types';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  UserPlus,
  Edit,
  Trash2,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Filter,
  UserCheck
} from 'lucide-react';

const employeeSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  phone: z.string().optional().nullable(),
  personal_email: z.string().email('Invalid email').optional().nullable().or(z.literal('')),
  work_email: z.string().email('Invalid email').min(1, 'Work email is required'),
  job_title: z.string().min(1, 'Job title is required'),
  hire_date: z.string().min(1, 'Hire date is required'),
  status: z.enum(['ACTIVE', 'TERMINATED', 'ON_LEAVE']),
  salary: z.coerce.number().min(0, 'Salary must be positive'),
  department_id: z.coerce.number().optional().nullable()
});

type EmployeeFormFields = z.infer<typeof employeeSchema>;

export const Employees: React.FC = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Data State
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters from SearchParams
  const search = searchParams.get('search') || '';
  const departmentId = searchParams.get('department_id') || '';
  const status = searchParams.get('status') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const size = 10;

  // Drawer States
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editEmployeeId, setEditEmployeeId] = useState<number | null>(null);
  const [drawerSubmitting, setDrawerSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm<EmployeeFormFields>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      status: 'ACTIVE',
      salary: 0
    }
  });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        size,
        sort_by: 'last_name',
        sort_order: 'asc',
        include_deleted: true // Show all to support restore
      };
      if (search) params.search = search;
      if (departmentId) params.department_id = parseInt(departmentId);
      if (status) params.status = status;

      const res = await api.get('/employees', { params });
      setEmployees(res.data.items);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      showToast('Failed to fetch employee database directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (err) {
      // Fail silently
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, departmentId, status, page]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams((prev) => {
      prev.set('search', e.target.value);
      prev.set('page', '1');
      return prev;
    });
  };

  const handleFilterChange = (key: string, value: string) => {
    setSearchParams((prev) => {
      if (value) {
        prev.set(key, value);
      } else {
        prev.delete(key);
      }
      prev.set('page', '1');
      return prev;
    });
  };

  const openCreateDrawer = () => {
    reset({
      first_name: '',
      last_name: '',
      phone: '',
      personal_email: '',
      work_email: '',
      job_title: '',
      hire_date: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      salary: 0,
      department_id: undefined
    });
    setEditEmployeeId(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (emp: Employee) => {
    reset({
      first_name: emp.first_name,
      last_name: emp.last_name,
      phone: emp.phone || '',
      personal_email: emp.personal_email || '',
      work_email: emp.work_email || '',
      job_title: emp.job_title,
      hire_date: emp.hire_date,
      status: emp.status,
      salary: emp.salary,
      department_id: emp.department?.id || undefined
    });
    setEditEmployeeId(emp.id);
    setDrawerOpen(true);
  };

  const onFormSubmit = async (data: EmployeeFormFields) => {
    setDrawerSubmitting(true);
    // Cleanup emails if blank
    const payload = {
      ...data,
      personal_email: data.personal_email || null,
      phone: data.phone || null
    };

    try {
      if (editEmployeeId) {
        await api.put(`/employees/${editEmployeeId}`, payload);
        showToast('Employee information updated successfully', 'success');
      } else {
        await api.post('/employees', payload);
        showToast('New employee registered successfully', 'success');
      }
      setDrawerOpen(false);
      fetchEmployees();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to submit form', 'error');
    } finally {
      setDrawerSubmitting(false);
    }
  };

  const handleSoftDelete = async (id: number) => {
    if (confirm('Are you sure you want to soft-delete this employee? They will be set as Terminated, and their user account login will be suspended.')) {
      try {
        await api.delete(`/employees/${id}`);
        showToast('Employee soft-deleted successfully', 'success');
        fetchEmployees();
      } catch (err) {
        showToast('Failed to soft-delete employee profile', 'error');
      }
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await api.post(`/employees/${id}/restore`);
      showToast('Employee profile restored and login reactivated', 'success');
      fetchEmployees();
    } catch (err) {
      showToast('Failed to restore employee profile', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Directory Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Employee Directory
          </h1>
          <p className="text-xs text-slate-400">Manage organizational members, departments and permissions.</p>
        </div>
        <button
          onClick={openCreateDrawer}
          className="w-fit px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-blue-500/10"
        >
          <UserPlus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      {/* Directory Search & Filters Panel */}
      <div className="glass-card p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative flex items-center w-full md:w-80">
          <Search className="absolute left-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, job title, ID..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-slate-200"
          />
        </div>

        {/* Filters dropdowns */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
          
          {/* Department Filter */}
          <div className="flex items-center gap-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={departmentId}
              onChange={(e) => handleFilterChange('department_id', e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none text-slate-500"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none text-slate-500 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="TERMINATED">Terminated</option>
          </select>

        </div>
      </div>

      {/* Directory Table Grid */}
      <div className="glass-card rounded-xl overflow-hidden shadow-xl border border-slate-200/50 dark:border-slate-800/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 text-slate-400 font-bold">
                <th className="p-4">Employee</th>
                <th className="p-4">Employee ID</th>
                <th className="p-4">Work Email</th>
                <th className="p-4">Department</th>
                <th className="p-4">Job Title</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-24 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
                    <span className="text-xs text-slate-400 block mt-2">Loading Employee Records...</span>
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-24 text-center text-slate-400">
                    No employees matching the search filters were found.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr
                    key={emp.id}
                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 ${
                      emp.is_deleted ? 'bg-rose-500/5 dark:bg-rose-950/5 text-slate-400' : ''
                    }`}
                  >
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/60 font-bold flex items-center justify-center text-blue-600 dark:text-blue-400 uppercase">
                          {emp.first_name[0]}{emp.last_name[0]}
                        </div>
                        <div>
                          <p className={emp.is_deleted ? 'line-through text-slate-400' : ''}>
                            {emp.first_name} {emp.last_name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-normal">Hired: {emp.hire_date}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-bold">{emp.employee_id}</td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">{emp.work_email || 'No email'}</td>
                    <td className="p-4">{emp.department?.name || 'Unassigned'}</td>
                    <td className="p-4">{emp.job_title}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        emp.is_deleted
                          ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                          : emp.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border border-emerald-500/20'
                          : emp.status === 'ON_LEAVE'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500 border border-amber-500/20'
                          : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {emp.is_deleted ? 'Terminated (Soft-Del)' : emp.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 items-center">
                        <Link
                          to={`/employees/${emp.id}`}
                          className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        {!emp.is_deleted ? (
                          <>
                            <button
                              onClick={() => openEditDrawer(emp)}
                              className="p-1.5 rounded bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-900/30 text-blue-600"
                              title="Edit Info"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleSoftDelete(emp.id)}
                              className="p-1.5 rounded bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-500"
                              title="Terminate (Soft Delete)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleRestore(emp.id)}
                            className="p-1.5 rounded bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/30 text-emerald-600"
                            title="Restore Employee"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Console Footer */}
        {pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/20 text-slate-500">
            <span className="text-xs">
              Showing page {page} of {pages} ({total} employees matching)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setSearchParams((prev) => { prev.set('page', String(page - 1)); return prev; })}
                className="p-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= pages}
                onClick={() => setSearchParams((prev) => { prev.set('page', String(page + 1)); return prev; })}
                className="p-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Slide-over create/edit drawer form */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black z-45"
            />
            {/* Form Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 right-0 max-w-md w-full bg-white dark:bg-[#0c1220] border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
                    {editEmployeeId ? 'Edit Employee Details' : 'Onboard New Employee'}
                  </h3>
                  <button onClick={() => setDrawerOpen(false)} className="p-1 text-slate-500 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onFormSubmit)} id="drawer-form" className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
                  
                  {/* First Name */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">First Name</label>
                      <input
                        type="text"
                        {...register('first_name')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                      {errors.first_name && <span className="text-[10px] text-rose-500">{errors.first_name.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Last Name</label>
                      <input
                        type="text"
                        {...register('last_name')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                      {errors.last_name && <span className="text-[10px] text-rose-500">{errors.last_name.message}</span>}
                    </div>
                  </div>

                  {/* Work Email */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Work Email Address</label>
                    <input
                      type="email"
                      {...register('work_email')}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                    />
                    {errors.work_email && <span className="text-[10px] text-rose-500">{errors.work_email.message}</span>}
                  </div>

                  {/* Personal Email & Phone */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Personal Email</label>
                      <input
                        type="email"
                        {...register('personal_email')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Phone</label>
                      <input
                        type="text"
                        {...register('phone')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {/* Job Title & Department */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Job Title</label>
                      <input
                        type="text"
                        {...register('job_title')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                      {errors.job_title && <span className="text-[10px] text-rose-500">{errors.job_title.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Department</label>
                      <select
                        {...register('department_id')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none text-slate-600 dark:text-slate-200"
                      >
                        <option value="">Choose department</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Hire Date & Salary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Hire Date</label>
                      <input
                        type="date"
                        {...register('hire_date')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                      {errors.hire_date && <span className="text-[10px] text-rose-500">{errors.hire_date.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Basic Monthly Salary ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        {...register('salary')}
                        className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                      />
                      {errors.salary && <span className="text-[10px] text-rose-500">{errors.salary.message}</span>}
                    </div>
                  </div>

                  {/* Status selection */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Status</label>
                    <select
                      {...register('status')}
                      className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none text-slate-600 dark:text-slate-200"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="ON_LEAVE">On Leave</option>
                      <option value="TERMINATED">Terminated</option>
                    </select>
                  </div>

                </form>
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="drawer-form"
                  disabled={drawerSubmitting}
                  className="flex-1 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-70"
                >
                  {drawerSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                  Save Employee
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
