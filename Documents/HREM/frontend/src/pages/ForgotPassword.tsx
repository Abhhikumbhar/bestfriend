import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const forgotSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email address' })
});

type ForgotFields = z.infer<typeof forgotSchema>;

export const ForgotPassword: React.FC = () => {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotFields>({
    resolver: zodResolver(forgotSchema)
  });

  const onSubmit = async (data: ForgotFields) => {
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', data);
      showToast('Reset email link processed', 'success');
      setSuccess(true);
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to request reset', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070b13] items-center justify-center p-6 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full glass-card p-8 rounded-2xl shadow-xl flex flex-col gap-6"
      >
        <Link
          to="/login"
          className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        {success ? (
          <div className="flex flex-col gap-4 text-center items-center py-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 text-emerald-500 mb-2">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-slate-800 dark:text-slate-100">Check System Logs</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              We've simulated sending a password recovery link to your email.
            </p>
            <div className="bg-slate-100 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/40 dark:border-slate-800/30 text-left text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 w-full mt-2">
              <strong>💡 Demo Evaluation Info:</strong> Because this is a self-contained application, SMTP emails are printed directly to the <strong>FastAPI server stdout console</strong> and written as HTML files in the backend folder <code>/uploads/emails/</code>. You can grab the token link directly from there.
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1 text-center md:text-left">
              <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Reset Password</h1>
              <p className="text-xs text-slate-400 dark:text-slate-500">Provide your account email to dispatch a recovery link.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              {/* Email Input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Account Email</label>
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

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 disabled:opacity-75"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Verifying Email...
                  </>
                ) : (
                  'Request Reset Link'
                )}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};
