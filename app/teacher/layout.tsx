import { TeacherDashboardLayout } from '@/components/TeacherDashboardLayout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <TeacherDashboardLayout>{children}</TeacherDashboardLayout>;
}
