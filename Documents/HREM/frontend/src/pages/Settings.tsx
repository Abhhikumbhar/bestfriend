import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Lock, Loader2, Save } from 'lucide-react';
import { motion } from 'framer-motion';

const changePasswordSchema = z.object({
  old_password: z.string().min(1, 'Old password is required'),
  new_password: z.string().min(6, 'New password must be at least 6 characters'),
  confirm_password: z.string().min(6, 'Confirm password is required')
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password']
});

type PassFields = z.infer<typeof changePasswordSchema>;

export const Settings: React.FC = () => {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<PassFields>({
    resolver: zodResolver(changePasswordSchema)
  });

  const onSubmit = async (data: PassFields) => {
    setSubmitting(true);
    try {
      await api.post('/auth/change-password', {
        old_password: data.old_password,
        new_password: data.new_password
      });
      showToast('Password changed successfully! Active login sessions were rotated.', 'success');
      reset();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to modify password', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs text-slate-400">Configure security settings and reset user credentials.</p>
      </div>

      {/* Change Password Card */}
      <div className="glass-card p-6 rounded-xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Change Account Password</h3>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
          
          {/* Old password */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Current Password</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('old_password')}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
              />
            </div>
            {errors.old_password && <span className="text-[10px] text-rose-500 font-bold">{errors.old_password.message}</span>}
          </div>

          {/* New password */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">New Password</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('new_password')}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
              />
            </div>
            {errors.new_password && <span className="text-[10px] text-rose-500 font-bold">{errors.new_password.message}</span>}
          </div>

          {/* Confirm password */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Confirm New Password</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('confirm_password')}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none dark:text-slate-100"
              />
            </div>
            {errors.confirm_password && <span className="text-[10px] text-rose-500 font-bold">{errors.confirm_password.message}</span>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-75"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Changes & Update
          </button>
        </form>
      </div>

    </div>
  );
};
