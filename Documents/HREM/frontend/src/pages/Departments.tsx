import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Department, Employee } from '../types';
import { FolderTree, Plus, Edit, Trash2, X, Loader2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const deptSchema = z.object({
  name: z.string().min(1, 'Department name is required'),
  code: z.string().min(2, 'Department code is required (e.g. DEPT-ENG)'),
  description: z.string().optional().nullable(),
  manager_id: z.coerce.number().optional().nullable()
});

type DeptFormFields = z.infer<typeof deptSchema>;

export const Departments: React.FC = () => {
  const { showToast } = useToast();
  
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDeptId, setEditDeptId] = useState<number | null>(null);
  const [dialogSubmitting, setDialogSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm<DeptFormFields>({
    resolver: zodResolver(deptSchema)
  });

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (err) {
      showToast('Failed to fetch departments list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees?size=100');
      setEmployees(res.data.items);
    } catch (err) {
      // Fail silently
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, []);

  const openCreateDialog = () => {
    reset({
      name: '',
      code: '',
      description: '',
      manager_id: undefined
    });
    setEditDeptId(null);
    setDialogOpen(true);
  };

  const openEditDialog = (dept: Department) => {
    reset({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
      manager_id: dept.manager_id || undefined
    });
    setEditDeptId(dept.id);
    setDialogOpen(true);
  };

  const onFormSubmit = async (data: DeptFormFields) => {
    setDialogSubmitting(true);
    const payload = {
      ...data,
      manager_id: data.manager_id || null
    };

    try {
      if (editDeptId) {
        await api.put(`/departments/${editDeptId}`, payload);
        showToast('Department details updated', 'success');
      } else {
        await api.post('/departments', payload);
        showToast('Department created successfully', 'success');
      }
      setDialogOpen(false);
      fetchDepartments();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to submit form', 'error');
    } finally {
      setDialogSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Are you sure you want to delete the '${name}' department? Active employee mapping links will be set to unassigned.`)) {
      try {
        await api.delete(`/departments/${id}`);
        showToast('Department deleted successfully', 'success');
        fetchDepartments();
      } catch (err) {
        showToast('Failed to delete department', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Departments Manager
          </h1>
          <p className="text-xs text-slate-400">Define work departments, assign leaders, and overview headcount budgets.</p>
        </div>
        <button
          onClick={openCreateDialog}
          className="w-fit px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-blue-500/10"
        >
          <Plus className="w-4 h-4" /> Create Department
        </button>
      </div>

      {/* Grid of Department Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : departments.length === 0 ? (
        <div className="text-center py-24 glass-card rounded-xl">
          <p className="text-sm text-slate-400">No departments configured yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => (
            <div key={dept.id} className="glass-card p-6 rounded-xl flex flex-col justify-between gap-6 relative overflow-hidden">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 tracking-tight">{dept.name}</h3>
                    <span className="font-mono text-[9px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">{dept.code}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openEditDialog(dept)}
                      className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 transition-colors"
                      title="Edit Dept"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(dept.id, dept.name)}
                      className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Delete Dept"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed min-h-[40px]">
                  {dept.description || 'No description provided.'}
                </p>
              </div>

              {/* Headcount and Manager block */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-2 text-xs">
                <div>
                  <p className="text-[9px] text-slate-400 uppercase tracking-wide">Manager</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 mt-1 truncate" title={dept.manager ? `${dept.manager.first_name} ${dept.manager.last_name}` : 'Unassigned'}>
                    {dept.manager ? `${dept.manager.first_name} ${dept.manager.last_name}` : 'Unassigned'}
                  </p>
                  {dept.manager && <p className="text-[9px] text-slate-400 mt-0.5">{dept.manager.job_title}</p>}
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-slate-400 uppercase tracking-wide">Headcount</p>
                  <div className="flex items-center justify-end gap-1 font-bold text-slate-800 dark:text-slate-200 mt-1">
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                    {dept.employee_count} members
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog box form */}
      <AnimatePresence>
        {dialogOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setDialogOpen(false)}
              className="fixed inset-0 bg-black z-45"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed inset-0 m-auto max-w-sm h-fit bg-white dark:bg-[#0c1220] border border-slate-200 dark:border-slate-800 shadow-2xl rounded-xl p-6 z-50 flex flex-col gap-6"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                  {editDeptId ? 'Edit Department' : 'Create Department'}
                </h3>
                <button onClick={() => setDialogOpen(false)} className="p-1 text-slate-500">
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onFormSubmit)} id="dept-form" className="space-y-4">
                
                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Department Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Quality Assurance"
                    {...register('name')}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                  />
                  {errors.name && <span className="text-[10px] text-rose-500 font-bold">{errors.name.message}</span>}
                </div>

                {/* Code */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Unique Code</label>
                  <input
                    type="text"
                    placeholder="e.g. DEPT-QA"
                    {...register('code')}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100 font-mono uppercase"
                  />
                  {errors.code && <span className="text-[10px] text-rose-500 font-bold">{errors.code.message}</span>}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Provide department details..."
                    {...register('description')}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
                  />
                </div>

                {/* Manager */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Assign Manager</label>
                  <select
                    {...register('manager_id')}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none text-slate-600 dark:text-slate-200"
                  >
                    <option value="">Unassigned</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} ({emp.employee_id})</option>
                    ))}
                  </select>
                </div>

              </form>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="flex-1 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="dept-form"
                  disabled={dialogSubmitting}
                  className="flex-1 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  {dialogSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Save Department
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
