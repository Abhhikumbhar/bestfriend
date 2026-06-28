import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Users, Receipt, CalendarRange, Shield, BarChart3 } from 'lucide-react';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-200">
      
      {/* Header Navigation */}
      <header className="max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-lg">
            H
          </div>
          <span className="font-bold text-lg tracking-tight">Enterprise HRMS</span>
        </div>
        
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors shadow-md shadow-blue-500/10"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Main Hero & Features */}
      <main className="max-w-7xl mx-auto w-full px-6 py-16 flex-1 flex flex-col gap-24">
        
        {/* Hero Section */}
        <section className="text-center flex flex-col items-center gap-6 max-w-3xl mx-auto mt-6">
          <div className="px-3 py-1 rounded-full text-xs font-bold tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 uppercase">
            🚀 The Next-Gen SaaS HR Platform
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-blue-600 to-slate-900 dark:from-slate-100 dark:via-blue-400 dark:to-slate-100">
            Streamline Your Company's People & Payroll
          </h1>
          
          <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
            A production-ready Enterprise Human Resource Management platform built with FastAPI and React 19. Manage employees, track attendance, approve leaves, and generate payslips in seconds.
          </p>

          <div className="flex gap-4 mt-4">
            <Link
              to="/register"
              className="px-6 py-3 font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20"
            >
              Start Free Trial
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            >
              Sign In Demo
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-2xl flex flex-col gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Employee Directory</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Complete employee lifecycle registry. Supports soft delete, documents storage, profile photo management, and filtered searches.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <CalendarRange className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Attendance & Leaves</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              One-click clock-in and out tracker with late alerts. Multi-category vacation requesting, overlaps protection, and balance logs.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <Receipt className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Payroll Processing</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Run automated payroll cycles, add bonuses/deductions, and dynamically render professional PDF payslips using ReportLab.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Unified KPI Metrics</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Beautiful widgets mapping employee growth, department shares, attendance trends, and payroll expenditure cycles.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">RBAC Security</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Secure role configuration (Admin, HR, Employee) preloading views. Multi-tier token verification and login logging logs.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">SaaS Data Exports</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Compile corporate reports and download detailed CSV spreadsheet exports for auditing registries, timesheets, or leave charts.
            </p>
          </div>
        </section>

        {/* Dynamic Pricing Plans */}
        <section className="flex flex-col gap-12 text-center max-w-4xl mx-auto w-full">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-extrabold tracking-tight">Flexible SaaS Pricing Plans</h2>
            <p className="text-xs text-slate-400">Scale seamlessly from tiny startup registries to major enterprise setups.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-card p-8 rounded-2xl flex flex-col gap-6 text-left relative overflow-hidden">
              <div className="flex flex-col gap-2">
                <span className="font-bold text-slate-400 text-xs tracking-wider uppercase">Startup Plan</span>
                <span className="text-3xl font-black text-slate-800 dark:text-white">$49<span className="text-xs font-normal">/month</span></span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">Perfect for startups managing core employee registries and clocking sheets.</p>
              <ul className="text-xs space-y-2 text-slate-500 dark:text-slate-400">
                <li>✓ Up to 50 active employee profiles</li>
                <li>✓ Basic attendance check-in/out logs</li>
                <li>✓ Standard leave calendars</li>
                <li>✓ Secure JWT log-ins</li>
              </ul>
              <Link to="/register" className="w-full text-center py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/60 font-semibold text-xs rounded-lg transition-colors mt-auto">
                Get Started
              </Link>
            </div>

            <div className="glass-card p-8 rounded-2xl flex flex-col gap-6 text-left border-blue-500/40 relative overflow-hidden ring-1 ring-blue-500/20">
              <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-blue-600 text-[9px] text-white font-extrabold uppercase tracking-wide">Popular</div>
              <div className="flex flex-col gap-2">
                <span className="font-bold text-blue-600 dark:text-blue-400 text-xs tracking-wider uppercase">Enterprise Plan</span>
                <span className="text-3xl font-black text-slate-800 dark:text-white">$149<span className="text-xs font-normal">/month</span></span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">Full access for scale SaaS companies needing automated payroll processing and exports.</p>
              <ul className="text-xs space-y-2 text-slate-500 dark:text-slate-400">
                <li>✓ Unlimited employee profiles & departments</li>
                <li>✓ Custom PDF payslips & automatic payroll</li>
                <li>✓ CSV reports spreadsheets & audits logs</li>
                <li>✓ Full RBAC roles access</li>
              </ul>
              <Link to="/register" className="w-full text-center py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-blue-500/10 transition-colors mt-auto">
                Start Trial
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* Footer Block */}
      <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-8 bg-white dark:bg-[#0c1220] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-slate-400">
          <p>© 2026 Enterprise HRMS SaaS. Built under modern clean architecture standards.</p>
        </div>
      </footer>

    </div>
  );
};
