import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Lock, Mail, Eye, EyeOff, Loader2, UserCog } from 'lucide-react';
import { motion } from 'framer-motion';

const registerSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  confirmPassword: z.string().min(6, { message: 'Confirm password must be at least 6 characters' }),
  role: z.enum(['ADMIN', 'HR_MANAGER', 'EMPLOYEE'], { errorMap: () => ({ message: 'Please select a role' }) })
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

type RegisterFields = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const { register: signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'EMPLOYEE'
    }
  });

  const onSubmit = async (data: RegisterFields) => {
    setSubmitting(true);
    try {
      await signup(data.email, data.password, data.role);
      showToast('Registration successful! You can now sign in.', 'success');
      navigate('/login');
    } catch (err: any) {
      showToast(err.message || 'Registration failed. Try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070b13] transition-colors duration-200">
      
      {/* Left Panel Visual */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-tr from-slate-900 via-blue-900 to-slate-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400 via-slate-900 to-slate-900" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 font-bold text-lg text-white">
            H
          </div>
          <span className="font-bold text-lg tracking-tight">Enterprise HRMS</span>
        </div>

        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <span className="text-xs font-bold bg-blue-500/20 px-3 py-1 rounded-full uppercase tracking-wider text-blue-300 border border-blue-500/20">
            Account Provisioning Gateway
          </span>
          <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight">
            Provision roles and onboard today.
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Create an administrator panel, HR manager desk, or employee profile immediately to inspect modular dashboard interfaces.
          </p>
        </div>

        <div className="relative z-10 text-[10px] text-slate-400 font-semibold">
          © 2026 Enterprise HRMS. All Rights Reserved.
        </div>
      </div>

      {/* Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-md w-full glass-card p-8 rounded-2xl shadow-xl flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 text-center lg:text-left">
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Create Account</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500">Register a new access profile.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            
            {/* Email Field */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  {...register('email')}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-slate-200"
                />
              </div>
              {errors.email && (
                <span className="text-[10px] text-rose-500 font-bold">{errors.email.message}</span>
              )}
            </div>

            {/* Role Field */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Account Access Role</label>
              <div className="relative flex items-center">
                <UserCog className="absolute left-3 w-4 h-4 text-slate-400" />
                <select
                  {...register('role')}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-slate-200"
                >
                  <option value="EMPLOYEE">Employee (Standard View)</option>
                  <option value="HR_MANAGER">HR Manager (Moderate View)</option>
                  <option value="ADMIN">Administrator (Full Access)</option>
                </select>
              </div>
              {errors.role && (
                <span className="text-[10px] text-rose-500 font-bold">{errors.role.message}</span>
              )}
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full pl-9 pr-10 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <span className="text-[10px] text-rose-500 font-bold">{errors.password.message}</span>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Confirm Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-slate-200"
                />
              </div>
              {errors.confirmPassword && (
                <span className="text-[10px] text-rose-500 font-bold">{errors.confirmPassword.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Provisioning Account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400 mt-2">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">
              Sign In
            </Link>
          </div>

        </motion.div>
      </div>

    </div>
  );
};
