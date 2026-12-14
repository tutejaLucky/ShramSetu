import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/app/auth';
import { Shell } from '@/app/Shell';
import { Splash } from '@/app/Splash';
import { EmptyState } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

// Every page is loaded only when it is opened, so the first load stays small.
const Login = lazy(() => import('@/pages/Login'));
const Profile = lazy(() => import('@/pages/Profile'));
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'));
const JobReview = lazy(() => import('@/pages/admin/JobReview'));
const AllJobs = lazy(() => import('@/pages/admin/AllJobs'));
const Workers = lazy(() => import('@/pages/admin/Workers'));
const UploadWorkers = lazy(() => import('@/pages/admin/UploadWorkers'));
const Users = lazy(() => import('@/pages/admin/Users'));
const Verifications = lazy(() => import('@/pages/admin/Verifications'));
const Complaints = lazy(() => import('@/pages/admin/Complaints'));
const Companies = lazy(() => import('@/pages/admin/Companies'));
const CompanyDetail = lazy(() => import('@/pages/admin/CompanyDetail'));
const CompanyMaster = lazy(() => import('@/pages/admin/CompanyMaster'));
const Categories = lazy(() => import('@/pages/admin/Categories'));
const Broadcasts = lazy(() => import('@/pages/admin/Broadcasts'));
const CrashReports = lazy(() => import('@/pages/admin/CrashReports'));
const AppVersions = lazy(() => import('@/pages/admin/AppVersions'));

const EmployerDashboard = lazy(() => import('@/pages/employer/Dashboard'));
const MyJobs = lazy(() => import('@/pages/employer/MyJobs'));
const JobForm = lazy(() => import('@/pages/employer/JobForm'));
const Applicants = lazy(() => import('@/pages/employer/Applicants'));
const CompanyProfile = lazy(() => import('@/pages/employer/CompanyProfile'));
const Branches = lazy(() => import('@/pages/employer/Branches'));
const TeamPage = lazy(() => import('@/pages/employer/Team'));

const NotFound = () => (
  <EmptyState icon="HelpOutline" title="Page not found" text="This page does not exist or you do not have access to it."
    action={<Button asChild variant="outline"><Link to="/">Go to dashboard</Link></Button>} />
);

function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="jobs/review" element={<JobReview />} />
      <Route path="jobs" element={<AllJobs />} />
      <Route path="categories" element={<Categories />} />
      <Route path="workers" element={<Workers />} />
      <Route path="workers/upload" element={<UploadWorkers />} />
      <Route path="users" element={<Users />} />
      <Route path="verifications" element={<Verifications />} />
      <Route path="companies" element={<Companies />} />
      <Route path="companies/:id" element={<CompanyDetail />} />
      <Route path="company-master" element={<CompanyMaster />} />
      <Route path="complaints" element={<Complaints />} />
      <Route path="broadcasts" element={<Broadcasts />} />
      <Route path="crash-reports" element={<CrashReports />} />
      <Route path="app-versions" element={<AppVersions />} />
      <Route path="profile" element={<Profile />} />
      <Route path="login" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function EmployerRoutes() {
  return (
    <Routes>
      <Route index element={<EmployerDashboard />} />
      <Route path="jobs" element={<MyJobs />} />
      <Route path="jobs/new" element={<JobForm />} />
      <Route path="jobs/:id/edit" element={<JobForm />} />
      <Route path="applicants" element={<Applicants />} />
      <Route path="company" element={<CompanyProfile />} />
      <Route path="branches" element={<Branches />} />
      <Route path="team" element={<TeamPage />} />
      <Route path="profile" element={<Profile />} />
      <Route path="login" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function Gate() {
  const { status, user } = useAuth();
  if (status === 'loading') {
    return <Splash />;
  }
  if (status === 'signedOut' || !user) {
    return (
      <Suspense fallback={<Splash />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    );
  }
  return <Shell>{user.role === 'admin' ? <AdminRoutes /> : <EmployerRoutes />}</Shell>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Splash />}>
        <Gate />
      </Suspense>
    </BrowserRouter>
  );
}
