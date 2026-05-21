'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  History,
  Settings,
  GraduationCap,
  Bell,
  User,
  LogOut,
  Menu,
  Layout,
  FileStack,
  TrendingUp,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export function TeacherDashboardLayout({ children }: { children: React.ReactNode }) {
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

      if (userData.role !== 'TEACHER') {
        if (userData.role === 'ADMIN') {
          router.push('/admin/dashboard');
        } else {
          router.push('/dashboard');
        }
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
    { path: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/teacher/documents', label: 'Documents', icon: FileText },
    { path: '/teacher/past-papers', label: 'Past Papers', icon: FileStack },
    { path: '/teacher/paper-patterns', label: 'Pattern Analysis', icon: TrendingUp },
    { path: '/teacher/patterns', label: 'Exam Patterns', icon: Layout },
    { path: '/teacher/generate', label: 'Generate Exam', icon: Sparkles },
    { path: '/teacher/history', label: 'Exam History', icon: History },
    { path: '/teacher/settings', label: 'Settings', icon: Settings },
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
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0F1117' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#00C9A7', borderTopColor: 'transparent' }}></div>
          <p style={{ color: '#8B92A5' }}>Loading...</p>
        </div>
      </div>
    );
  }

  const sidebarWidth = collapsed ? 'w-[72px]' : 'w-64';
  const mainPadding = collapsed ? 'lg:pl-[72px]' : 'lg:pl-64';

  return (
    <div className="min-h-screen" style={{ background: '#0F1117' }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 ${sidebarWidth} transition-all duration-300 ease-in-out lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: '#1A1F2E', borderRight: '1px solid #2A2F3E' }}
      >
        <div className="flex flex-col h-full">
          {/* Logo area */}
          <div className="flex items-center h-16 px-4" style={{ borderBottom: '1px solid #2A2F3E' }}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#00C9A7' }}>
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <p className="font-semibold text-white text-sm leading-tight truncate">AI Teacher</p>
                  <p className="text-[11px] leading-tight" style={{ color: '#00C9A7' }}>Teacher Portal</p>
                </div>
              )}
            </div>
          </div>

          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex absolute -right-3 top-[70px] w-6 h-6 rounded-full items-center justify-center shadow-sm z-10"
            style={{ background: '#1A1F2E', border: '1px solid #2A2F3E' }}
          >
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5" style={{ color: '#8B92A5' }} />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" style={{ color: '#8B92A5' }} />
            )}
          </button>

          {/* Nav items */}
          <nav className="flex-1 py-4 px-3 overflow-y-auto">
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
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative"
                      style={isActive
                        ? { background: '#00C9A7', color: '#fff' }
                        : { color: '#8B92A5' }
                      }
                      onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = '#232938'; }}
                      onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && (
                        <span className="text-sm font-medium truncate">{item.label}</span>
                      )}
                      {collapsed && (
                        <span className="absolute left-full ml-3 px-2 py-1 text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-50" style={{ background: '#0F1117', color: '#fff', border: '1px solid #2A2F3E' }}>
                          {item.label}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="px-3 py-4" style={{ borderTop: '1px solid #2A2F3E' }}>
            <button
              onClick={handleLogout}
              title={collapsed ? 'Logout' : undefined}
              className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg transition-all duration-150 group relative"
              style={{ color: '#8B92A5' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'; (e.currentTarget as HTMLElement).style.color = '#f87171'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#8B92A5'; }}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium">Logout</span>}
              {collapsed && (
                <span className="absolute left-full ml-3 px-2 py-1 text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-50" style={{ background: '#0F1117', color: '#fff', border: '1px solid #2A2F3E' }}>
                  Logout
                </span>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`${mainPadding} transition-all duration-300`}>
        {/* Top Navigation */}
        <header className="sticky top-0 z-40" style={{ background: '#1A1F2E', borderBottom: '1px solid #2A2F3E' }}>
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            {/* Left: Mobile menu + Search */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden"
                style={{ color: '#8B92A5' }}
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="hidden sm:flex items-center rounded-lg px-3 py-2 w-64" style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}>
                <Search className="w-4 h-4 mr-2 flex-shrink-0" style={{ color: '#8B92A5' }} />
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent text-sm outline-none w-full placeholder-gray-600"
                  style={{ color: '#CBD5E1' }}
                />
              </div>
            </div>

            {/* Right: Notifications + User */}
            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-lg transition-colors" style={{ color: '#8B92A5' }}>
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 text-white text-[10px] font-bold rounded-full flex items-center justify-center" style={{ background: '#ef4444' }}>
                  3
                </span>
              </button>
              <div className="flex items-center gap-3 pl-3" style={{ borderLeft: '1px solid #2A2F3E' }}>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-white">{user?.name || 'Teacher'}</p>
                  <p className="text-xs" style={{ color: '#8B92A5' }}>{user?.email || ''}</p>
                </div>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white" style={{ background: '#00C9A7' }}>
                  {(user?.name || 'T').charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="dark-portal p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </div>
  );
}
