import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { Notification } from '../types';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  FolderTree,
  CalendarRange,
  Receipt,
  BarChart3,
  Settings,
  User,
  LogOut,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  Check,
  Search,
  ChevronDown
} from 'lucide-react';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  roles: string[];
}

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Close menus on path changes
  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications?include_read=false');
      setNotifications(res.data);
    } catch (err) {
      // Fail silently
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 20000); // Check every 20 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications([]);
      showToast('All notifications marked as read', 'success');
    } catch (err) {
      showToast('Failed to mark notifications read', 'error');
    }
  };

  const markSingleRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      // Fail silently
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Log out successful', 'success');
      navigate('/');
    } catch (err) {
      showToast('Logout failed', 'error');
    }
  };

  const sidebarItems: SidebarItem[] = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
    },
    {
      name: 'Employees',
      path: '/employees',
      icon: <Users className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER']
    },
    {
      name: 'Departments',
      path: '/departments',
      icon: <FolderTree className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER']
    },
    {
      name: 'Attendance',
      path: '/attendance',
      icon: <CalendarRange className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
    },
    {
      name: 'Leaves',
      path: '/leaves',
      icon: <CalendarRange className="w-5 h-5" />, // Re-using but visually consistent
      roles: ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
    },
    {
      name: 'Payroll',
      path: '/payroll',
      icon: <Receipt className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
    },
    {
      name: 'Reports',
      path: '/reports',
      icon: <BarChart3 className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER']
    },
    {
      name: 'Users',
      path: '/users',
      icon: <User className="w-5 h-5" />,
      roles: ['ADMIN']
    },
    {
      name: 'Profile',
      path: '/profile',
      icon: <User className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: <Settings className="w-5 h-5" />,
      roles: ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
    }
  ];

  const filteredSidebarItems = sidebarItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (user?.role === 'ADMIN' || user?.role === 'HR_MANAGER') {
        navigate(`/employees?search=${encodeURIComponent(searchQuery.trim())}`);
      } else {
        showToast("Search is only available to Admin and HR Managers", "info");
      }
      setSearchQuery('');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#070b13] transition-colors duration-200">
      
      {/* 1. Large Screen Sticky Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-[#0c1220] transition-colors duration-200">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-lg">
            H
          </div>
          <span className="font-bold text-lg text-slate-800 dark:text-slate-100 tracking-tight">
            Enterprise HRMS
          </span>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {filteredSidebarItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        {/* User Card on Bottom of Sidebar */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/20">
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-sm border border-blue-200/20">
              {user?.email[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                {user?.email}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-wider">
                {user?.role.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main content wrap */}
      <div className="flex flex-col flex-1 overflow-hidden">
        
        {/* Header bar */}
        <header className="flex items-center justify-between h-16 px-4 md:px-6 bg-white/70 dark:bg-[#0c1220]/70 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 z-20">
          
          <div className="flex items-center gap-4">
            {/* Hamburger trigger for mobile */}
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 rounded-lg lg:hidden hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Quick Search */}
            <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center relative w-64">
              <Search className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all dark:text-slate-100"
              />
            </form>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            
            {/* Light/Dark mode trigger */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </button>

            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse-slow" />
                )}
              </button>

              {/* Notification Drawer */}
              <AnimatePresence>
                {notifOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto glass-card rounded-lg shadow-2xl z-40 border border-slate-200 dark:border-slate-800 p-2"
                    >
                      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200/50 dark:border-slate-800/50">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Notifications ({notifications.length})
                        </span>
                        {notifications.length > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-bold"
                          >
                            <Check className="w-3 h-3" /> Mark all read
                          </button>
                        )}
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                            No unread notifications
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div key={notif.id} className="p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{notif.title}</h4>
                                <button
                                  onClick={() => markSingleRead(notif.id)}
                                  className="text-[9px] text-slate-400 hover:text-blue-500 transition-colors"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {notif.message}
                              </p>
                              <span className="text-[9px] text-slate-400 block mt-2">
                                {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  {user?.email[0].toUpperCase()}
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setProfileDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#0c1220] rounded-lg shadow-2xl z-45 border border-slate-200 dark:border-slate-800 p-1"
                    >
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-md"
                      >
                        <User className="w-4 h-4" /> My Profile
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-md"
                      >
                        <Settings className="w-4 h-4" /> Account Settings
                      </Link>
                      <hr className="my-1 border-slate-200 dark:border-slate-800" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-md"
                      >
                        <LogOut className="w-4 h-4" /> Log Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* 3. Main Outlet Container (Renders active subpage) */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
          <Outlet />
        </main>
      </div>

      {/* 4. Mobile Screen Hamburger Slide Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-45 lg:hidden"
            />
            
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-[#0c1220] border-r border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-5 mb-5 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-lg text-slate-800 dark:text-slate-100">Menu</span>
                  <button onClick={() => setMobileOpen(false)} className="p-1 text-slate-500 hover:text-slate-700">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <nav className="space-y-1">
                  {filteredSidebarItems.map((item) => {
                    const isActive = location.pathname.startsWith(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                        }`}
                      >
                        {item.icon}
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg"
              >
                <LogOut className="w-5 h-5" /> Log Out
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
