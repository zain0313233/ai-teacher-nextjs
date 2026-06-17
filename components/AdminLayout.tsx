'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Upload,
  Users,
  CheckCircle,
  Settings,
  GraduationCap,
  Bell,
  LogOut,
  Menu,
  X,
  Shield,
  Library,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await api.getProfile();
      const userData = response.user || response;

      if (userData.role !== 'ADMIN') {
        router.push('/dashboard');
        return;
      }

      setUser(userData);
      setLoading(false);
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      router.push('/login');
    }
  };

  const menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/content', label: 'Upload Content', icon: Upload },
    { path: '/admin/uploaded-content', label: 'Uploaded Content', icon: Library },
    { path: '/admin/scraping', label: 'Content Scraping', icon: GraduationCap },
    { path: '/admin/users', label: 'Manage Users', icon: Users },
    { path: '/admin/verification', label: 'Verification', icon: CheckCircle },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-admin-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  const sidebarWidth = collapsed ? 'w-[72px]' : 'w-64';
  const mainPadding = collapsed ? 'lg:pl-[72px]' : 'lg:pl-64';

  return (
    <div className="min-h-screen bg-gray-50">
      <aside
        className={`fixed inset-y-0 left-0 z-50 ${sidebarWidth} bg-gradient-to-b from-admin-900 to-admin-800 transition-all duration-300 ease-in-out lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-[70px] w-6 h-6 rounded-full items-center justify-center shadow-sm z-10 bg-admin-800 border border-admin-700"
        >
          {collapsed ? (
            <ChevronRight className="w-3.5 h-3.5 text-admin-300" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5 text-admin-300" />
          )}
        </button>

        <div className="flex flex-col h-full min-w-0 overflow-x-hidden">
          <div className="flex items-center justify-between h-16 px-4 border-b border-admin-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <Shield className="w-8 h-8 text-admin-300 flex-shrink-0" />
              {!collapsed && (
                <div className="overflow-hidden">
                  <span className="font-semibold text-white block text-sm leading-tight truncate">Admin Panel</span>
                  <span className="text-xs text-admin-300">AI Teacher</span>
                </div>
              )}
            </div>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-admin-300 flex-shrink-0">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 py-4 px-3 overflow-y-auto overflow-x-hidden min-w-0">
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      href={item.path}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors min-w-0 ${
                        isActive
                          ? 'bg-admin-800 text-white'
                          : 'text-admin-200 hover:bg-admin-800/50'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && (
                        <span className="text-sm font-medium truncate">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="px-3 py-4 border-t border-admin-800">
            <button
              onClick={handleLogout}
              title={collapsed ? 'Logout' : undefined}
              className="flex items-center gap-3 px-3 py-2.5 w-full text-admin-200 hover:bg-admin-800/50 rounded-lg transition-colors min-w-0"
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      <div className={`${mainPadding} transition-all duration-300`}>
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 lg:flex-none"></div>

            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-admin-600 rounded-full"></span>
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className="w-8 h-8 bg-admin-600 text-white rounded-full flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user?.name || 'Admin'}</p>
                  <p className="text-xs text-admin-600 font-medium">Administrator</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </div>
  );
}
