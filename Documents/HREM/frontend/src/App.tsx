import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Import layouts & pages
import { DashboardLayout } from './layouts/DashboardLayout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { Employees } from './pages/Employees';
import { EmployeeDetails } from './pages/EmployeeDetails';
import { Departments } from './pages/Departments';
import { AttendancePage } from './pages/Attendance';
import { Leave } from './pages/Leave';
import { PayrollPage } from './pages/Payroll';
import { Reports } from './pages/Reports';
import { UsersPage } from './pages/Users';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { NotFound, Forbidden } from './pages/Errors';

const queryClient = new QueryClient();

// Route Guard to verify Session Status and Access Permissions
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#070b13]">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Access Points */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                
                {/* Authenticated Dashboard Sub-routes */}
                <Route path="/" element={<DashboardLayout />}>
                  <Route path="dashboard" element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="employees" element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER']}>
                      <Employees />
                    </ProtectedRoute>
                  } />
                  <Route path="employees/:id" element={
                    <ProtectedRoute>
                      <EmployeeDetails />
                    </ProtectedRoute>
                  } />
                  <Route path="departments" element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER']}>
                      <Departments />
                    </ProtectedRoute>
                  } />
                  <Route path="attendance" element={
                    <ProtectedRoute>
                      <AttendancePage />
                    </ProtectedRoute>
                  } />
                  <Route path="leaves" element={
                    <ProtectedRoute>
                      <Leave />
                    </ProtectedRoute>
                  } />
                  <Route path="payroll" element={
                    <ProtectedRoute>
                      <PayrollPage />
                    </ProtectedRoute>
                  } />
                  <Route path="reports" element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER']}>
                      <Reports />
                    </ProtectedRoute>
                  } />
                  <Route path="users" element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <UsersPage />
                    </ProtectedRoute>
                  } />
                  <Route path="profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  <Route path="settings" element={
                    <ProtectedRoute>
                      <Settings />
                    </ProtectedRoute>
                  } />
                </Route>

                {/* Exception Handling Fallbacks */}
                <Route path="/403" element={<Forbidden />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
