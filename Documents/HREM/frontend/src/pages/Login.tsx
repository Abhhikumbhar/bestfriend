import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const loginSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' })
});

type LoginFields = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFields) => {
    setSubmitting(true);
    try {
      await login(data);
      showToast('Login successful! Welcome to HRMS.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Login failed. Verify credentials.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070b13] transition-colors duration-200">
      
      {/* Visual Left Panel (Hidden on mobile) */}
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
            Secure Session Gateway
          </span>
          <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight">
            Manage your digital workspace.
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Configure HR files, clock hours, coordinate leaves, generate pay slips, and export audit trails securely under SaaS grade encryption protocols.
          </p>
        </div>

        <div className="relative z-10 text-[10px] text-slate-400 font-semibold">
          © 2026 Enterprise HRMS. All Rights Reserved.
        </div>
      </div>

      {/* Form Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-md w-full glass-card p-8 rounded-2xl shadow-xl flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 text-center lg:text-left">
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Sign In</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500">Access the company directory console.</p>
          </div>

          {/* Quick Demo Logins Helper */}
          <div className="bg-slate-100 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/40 dark:border-slate-800/30 text-[11px] space-y-1">
            <p className="font-bold text-slate-600 dark:text-slate-400">💡 Demo Logins (Password: admin123 / hr1234 / employee123):</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
              <span className="text-[10px] bg-white dark:bg-slate-800 px-1 py-0.5 rounded border dark:border-slate-700 select-all font-mono">admin@example.com</span>
              <span className="text-[10px] bg-white dark:bg-slate-800 px-1 py-0.5 rounded border dark:border-slate-700 select-all font-mono">hr@example.com</span>
              <span className="text-[10px] bg-white dark:bg-slate-800 px-1 py-0.5 rounded border dark:border-slate-700 select-all font-mono">employee@example.com</span>
            </div>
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

            {/* Password Field */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying Access...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400 mt-2">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">
              Create an account
            </Link>
          </div>

        </motion.div>
      </div>

    </div>
  );
};
