import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ShieldAlert, HeartCrack } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] flex flex-col justify-center items-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-600 mb-6">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">404 - Page Not Found</h1>
      <p className="text-sm text-slate-400 max-w-sm mt-3 leading-relaxed">
        The resource you are looking for has been relocated, deleted, or does not exist.
      </p>
      <Link
        to="/"
        className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors shadow-md shadow-blue-500/10"
      >
        Return to Home Portal
      </Link>
    </div>
  );
};

export const Forbidden: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] flex flex-col justify-center items-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20 text-rose-600 mb-6">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">403 - Access Forbidden</h1>
      <p className="text-sm text-slate-400 max-w-sm mt-3 leading-relaxed">
        You do not have the proper role authority to view this resource.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs transition-colors shadow-md shadow-blue-500/10"
      >
        Go to Dashboard
      </Link>
    </div>
  );
};

export const ServerError: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] flex flex-col justify-center items-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-600 mb-6">
        <HeartCrack className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">500 - Server Error</h1>
      <p className="text-sm text-slate-400 max-w-sm mt-3 leading-relaxed">
        Our gateway encountered an internal configuration anomaly.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="mt-6 px-5 py-2.5 bg-slate-800 dark:bg-slate-900 border border-slate-700 hover:bg-slate-700 text-white rounded-lg font-semibold text-xs transition-colors"
      >
        Reload Page
      </button>
    </div>
  );
};
