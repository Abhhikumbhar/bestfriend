import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Employee } from '../types';
import { User, Shield, Briefcase, Eye, ChevronRight, Loader2 } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLinkedProfile = async () => {
      if (user && user.employee_id) {
        setLoading(true);
        try {
          const res = await api.get(`/employees/${user.employee_id}`);
          setEmployee(res.data);
        } catch (err) {
          showToast('Failed to fetch employee details', 'error');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchLinkedProfile();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          My Access Profile
        </h1>
        <p className="text-xs text-slate-400">View logged-in credentials and job linkages.</p>
      </div>

      {/* Account Info Card */}
      <div className="glass-card p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-600 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-blue-500/10 uppercase">
            {user?.email[0]}
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-800 dark:text-slate-100 tracking-tight">{user?.email}</h3>
            <p className="inline-flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 font-extrabold uppercase tracking-wide bg-blue-600/5 dark:bg-blue-950/20 px-2 py-0.5 rounded border border-blue-600/10">
              <Shield className="w-3.5 h-3.5" />
              Role: {user?.role.replace('_', ' ')}
            </p>
          </div>
        </div>

        {/* Association section */}
        <div className="border-t border-slate-100 dark:border-slate-800/40 pt-6 space-y-4">
          {employee ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="space-y-1.5 text-xs">
                <p className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 font-bold">
                  <Briefcase className="w-4 h-4 text-blue-500" />
                  Linked Employee Card
                </p>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{employee.first_name} {employee.last_name}</p>
                <p className="text-[10px] text-slate-400 font-bold font-mono">ID: {employee.employee_id} • Job: {employee.job_title}</p>
              </div>
              <Link
                to={`/employees/${employee.id}`}
                className="py-2 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-1 transition-colors shadow-md shadow-blue-500/10"
              >
                <Eye className="w-4 h-4" /> View Full Profile <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400">
              🚨 This user account is not linked to any active Employee Profile in the company registry directory.
              {user?.role === 'ADMIN' && <p className="text-[10px] text-slate-400 font-semibold mt-1">Unlinked system administrator record.</p>}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
