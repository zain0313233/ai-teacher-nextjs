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
  X,
  Layout,
  FileStack,
  MessageSquare
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

      // Get user profile
      const response = await api.getProfile();
      setUser(response.user || response);
      setLoading(false);
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      router.push('/login');
    }
  };

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/dashboard/documents', label: 'Documents', icon: FileText },
    { path: '/dashboard/past-papers', label: 'Past Papers', icon: FileStack },
    { path: '/dashboard/patterns', label: 'Paper Patterns', icon: Layout },
    { path: '/dashboard/ustaad',   label: 'Ustaad AI',    icon: MessageSquare },
    { path: '/dashboard/generate', label: 'Generate Exam', icon: Sparkles },
    { path: '/dashboard/history', label: 'Exam History', icon: History },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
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

  return (
    <div className="min-h-screen" style={{ background: '#0F1117' }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: '#1A1F2E', borderRight: '1px solid #2A2F3E' }}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid #2A2F3E' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#00C9A7' }}>
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm leading-tight">AI Teacher</p>
                <p className="text-[11px] leading-tight" style={{ color: '#00C9A7' }}>Student Portal</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden" style={{ color: '#8B92A5' }}>
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 p-3 overflow-y-auto">
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      href={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150"
                      style={isActive
                        ? { background: '#00C9A7', color: '#fff' }
                        : { color: '#8B92A5' }
                      }
                      onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = '#232938'; }}
                      onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="p-3" style={{ borderTop: '1px solid #2A2F3E' }}>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg transition-all duration-150"
              style={{ color: '#8B92A5' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'; (e.currentTarget as HTMLElement).style.color = '#f87171'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#8B92A5'; }}
            >
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Navigation */}
        <header className="sticky top-0 z-40" style={{ background: '#1A1F2E', borderBottom: '1px solid #2A2F3E' }}>
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
              style={{ color: '#8B92A5' }}
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 lg:flex-none"></div>

            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-lg transition-colors" style={{ color: '#8B92A5' }}>
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#00C9A7' }}></span>
              </button>
              <div className="flex items-center gap-3 pl-3" style={{ borderLeft: '1px solid #2A2F3E' }}>
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-white">{user?.name || 'Student'}</p>
                  <p className="text-xs" style={{ color: '#8B92A5' }}>{user?.email || ''}</p>
                </div>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white" style={{ background: '#00C9A7' }}>
                  {(user?.name || 'S').charAt(0).toUpperCase()}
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

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
