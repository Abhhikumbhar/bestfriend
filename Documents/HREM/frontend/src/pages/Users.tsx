import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { User, UserRole } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Shield, ToggleLeft, ToggleRight, Loader2, UserCog } from 'lucide-react';

export const UsersPage: React.FC = () => {
  const { user: currentLoggedUser } = useAuth();
  const { showToast } = useToast();
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      showToast('Failed to load system user accounts', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id: number, newRole: UserRole) => {
    setUpdatingId(id);
    try {
      await api.put(`/users/${id}/role?role=${newRole}`);
      showToast('User role updated successfully', 'success');
      fetchUsers();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to update user role', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (id: number) => {
    if (id === currentLoggedUser?.id) {
      showToast('Cannot suspend your own logged-in administrator account', 'warning');
      return;
    }

    setUpdatingId(id);
    try {
      await api.put(`/users/${id}/toggle-active`);
      showToast('User account status changed successfully', 'success');
      fetchUsers();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to alter user status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          Users Management Console
        </h1>
        <p className="text-xs text-slate-400">Admin dashboard to manage access keys, role elevations, and account suspensions.</p>
      </div>

      {/* Users Register Table */}
      <div className="glass-card rounded-xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 p-4 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                <th className="pb-3">User Email</th>
                <th className="pb-3">Role Authority</th>
                <th className="pb-3">Login Status</th>
                <th className="pb-3">Associated Employee</th>
                <th className="pb-3 text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {users.map((u) => (
                <tr key={u.id} className={!u.is_active ? 'opacity-60 bg-slate-100/10' : ''}>
                  <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-slate-800 flex items-center justify-center font-extrabold text-[10px] text-blue-600">
                        {u.email[0].toUpperCase()}
                      </div>
                      {u.email}
                      {u.id === currentLoggedUser?.id && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold text-[8px] uppercase tracking-wide">You</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <UserCog className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        disabled={updatingId === u.id || u.id === currentLoggedUser?.id}
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none text-slate-600 dark:text-slate-200 font-bold"
                      >
                        <option value="EMPLOYEE">Employee</option>
                        <option value="HR_MANAGER">HR Manager</option>
                        <option value="ADMIN">Administrator</option>
                      </select>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                      u.is_active
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {u.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 font-mono font-bold">{u.employee_code || 'Unlinked Profile'}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleToggleActive(u.id)}
                      disabled={updatingId === u.id || u.id === currentLoggedUser?.id}
                      className={`inline-flex items-center gap-1 font-bold text-[10px] py-1.5 px-3 rounded transition-colors ${
                        u.is_active
                          ? 'bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 text-rose-500'
                          : 'bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 text-emerald-500'
                      }`}
                    >
                      {u.is_active ? (
                        <>
                          <ToggleRight className="w-4 h-4 mr-0.5" /> Suspend
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-4 h-4 mr-0.5" /> Reactivate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
