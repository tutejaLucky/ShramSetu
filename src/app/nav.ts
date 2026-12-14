import type { IconName } from '@/components/icons';
import type { Role } from '@/lib/types';

export interface NavItem { to: string; label: string; icon: IconName; badge?: 'pendingJobs' | 'pendingVerifications' | 'openComplaints' }
export interface NavGroup { title?: string; items: NavItem[] }

export const NAV: Record<'admin' | 'company', NavGroup[]> = {
  admin: [
    { items: [{ to: '/', label: 'Dashboard', icon: 'Dashboard' }] },
    {
      title: 'Jobs',
      items: [
        { to: '/jobs/review', label: 'Jobs to review', icon: 'FactCheck', badge: 'pendingJobs' },
        { to: '/jobs', label: 'All jobs', icon: 'Work' },
        { to: '/categories', label: 'Job categories', icon: 'Category' },
      ],
    },
    {
      title: 'People',
      items: [
        { to: '/workers', label: 'Workers', icon: 'Engineering' },
        { to: '/users', label: 'All users', icon: 'Groups' },
        { to: '/verifications', label: 'ID verification', icon: 'VerifiedUser', badge: 'pendingVerifications' },
      ],
    },
    {
      title: 'Employers',
      items: [
        { to: '/companies', label: 'Client companies', icon: 'Business' },
        { to: '/company-master', label: 'Company master', icon: 'Domain' },
      ],
    },
    {
      title: 'Support',
      items: [
        { to: '/complaints', label: 'Complaints', icon: 'ReportProblem', badge: 'openComplaints' },
        { to: '/broadcasts', label: 'Push messages', icon: 'Campaign' },
        { to: '/crash-reports', label: 'Crash reports', icon: 'BugReport' },
        { to: '/app-versions', label: 'App versions', icon: 'PhoneAndroid' },
      ],
    },
  ],
  company: [
    { items: [{ to: '/', label: 'Dashboard', icon: 'Dashboard' }] },
    {
      title: 'Hiring',
      items: [
        { to: '/jobs', label: 'My jobs', icon: 'Work' },
        { to: '/jobs/new', label: 'Post a job', icon: 'PostAdd' },
        { to: '/applicants', label: 'Applicants', icon: 'HowToReg' },
      ],
    },
    {
      title: 'Company',
      items: [
        { to: '/company', label: 'Company profile', icon: 'Business' },
        { to: '/branches', label: 'Branches', icon: 'Store' },
        { to: '/team', label: 'Team', icon: 'Groups' },
      ],
    },
  ],
};

export const roleLabel = (r: Role) => (r === 'admin' ? 'Admin' : r === 'company' ? 'Employer' : 'Worker');
